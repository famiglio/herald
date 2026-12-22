/**
 * @file The token step of Herald: it finds the installation of the app for
 * the repository of a run, checks the default branch, and creates an
 * installation token for that one repository.
 */

import { checkDefaultBranch, type WorkflowIdentity } from './identity.ts';

/**
The address of the GitHub REST API.
*/
export const GITHUB_API_URL = 'https://api.github.com';

/**
The time limit of each call to GitHub, in milliseconds.
*/
export const GITHUB_TIMEOUT_MS = 10_000;

/**
The only permissions of the tokens that Herald gives.
*/
export const TOKEN_PERMISSIONS = {
  contents: 'write',
  pull_requests: 'write',
} as const;

/**
The permission of the short token that reads the default branch.
*/
const READ_PERMISSIONS = { metadata: 'read' } as const;

/**
 * The form of a repository name, such as `famiglio/rites`: an account name,
 * then a repository name that is not `.` or `..`, so that it stays one path.
 */
const REPOSITORY_NAME = /^[A-Za-z\d-]{1,39}\/(?!\.{1,2}$)[\w.-]{1,100}$/u;

/**
What the token step needs.
*/
export interface TokenOptions {
  /**
  Signs the JWT of the GitHub App, such as with Vercel KMS. The code never holds the key.
  */
  readonly signAppJwt: () => Promise<string>;
  /**
  The function that calls GitHub. The default is the global `fetch`.
  */
  readonly fetch?: typeof fetch;
  /**
  The address of the GitHub API. The default is {@link GITHUB_API_URL}.
  */
  readonly apiUrl?: string;
  /**
  The time limit of each call, in milliseconds. The default is {@link GITHUB_TIMEOUT_MS}.
  */
  readonly timeoutMs?: number;
}

/**
The token that Herald gives to a workflow run.
*/
export interface RepositoryToken {
  /**
  The installation token.
  */
  readonly token: string;
  /**
  When GitHub ends the token, as an ISO 8601 date.
  */
  readonly expiresAt: string;
}

/**
A repository where the app is not installed: the answer is 404.
*/
export class NotInstalledError extends Error {
  /**
  The HTTP status of the answer.
  */
  readonly status = 404;
  /**
  A short reason for the logs.
  */
  readonly reason = 'not-installed';

  /**
   * Creates the error, with a message that says what to fix.
   * @param options - The original error, as `cause`.
   */
  constructor(options?: ErrorOptions) {
    super(
      'The famiglio-herald app is not installed on this repository. Install it, then run the job again.',
      options,
    );
    this.name = 'NotInstalledError';
  }
}

/**
A call to GitHub that failed, or gave an answer that Herald cannot read.
*/
export class GitHubError extends Error {
  /**
   * Creates the error.
   * @param message - What failed, without a token or a header.
   * @param options - The original error, as `cause`.
   */
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'GitHubError';
  }
}

/**
 * Creates a token for the repository of a run, after the check of its default branch.
 * @param identity - The run that the OIDC token proves.
 * @param options - The signer of the app JWT, and how to call GitHub.
 * @returns The token, for that one repository, with only contents and pull requests write.
 * @throws {NotInstalledError} When the app is not installed on the repository.
 * @throws {IdentityError} When the run is not on the default branch.
 * @throws {GitHubError} When GitHub fails or gives an answer that Herald cannot read.
 */
export async function createRepositoryToken(
  identity: WorkflowIdentity,
  options: TokenOptions,
): Promise<RepositoryToken> {
  if (!REPOSITORY_NAME.test(identity.repository)) {
    throw new GitHubError(
      'The repository name of the OIDC token is not valid.',
    );
  }
  const repositoryId = Number(identity.repositoryId);
  if (!Number.isSafeInteger(repositoryId) || repositoryId <= 0) {
    throw new GitHubError('The repository ID of the OIDC token is not valid.');
  }

  const github = createClient(options);
  const appJwt = await options.signAppJwt();
  const installationId = await findInstallation(
    github,
    appJwt,
    identity.repository,
  );

  const readToken = await createInstallationToken(
    github,
    appJwt,
    installationId,
    repositoryId,
    READ_PERMISSIONS,
  );
  let defaultBranch: string;
  try {
    defaultBranch = await readDefaultBranch(
      github,
      readToken.token,
      identity.repository,
    );
  } finally {
    await revokeToken(github, readToken.token);
  }

  checkDefaultBranch(identity, defaultBranch);

  return createInstallationToken(
    github,
    appJwt,
    installationId,
    repositoryId,
    TOKEN_PERMISSIONS,
  );
}

/**
One call to the GitHub API, with its answer.
*/
type GitHubCall = (
  method: string,
  path: string,
  bearer: string,
  body?: unknown,
) => Promise<{ readonly status: number; readonly data: unknown }>;

/**
 * Creates the function that calls GitHub, with the headers of the API and a time limit.
 * @param options - How to call GitHub.
 * @returns The function.
 */
function createClient(options: TokenOptions): GitHubCall {
  const send = options.fetch ?? fetch;
  const apiUrl = options.apiUrl ?? GITHUB_API_URL;
  const timeoutMs = options.timeoutMs ?? GITHUB_TIMEOUT_MS;

  return async (method, path, bearer, body) => {
    let response: Response;
    try {
      response = await send(`${apiUrl}${path}`, {
        method,
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: `Bearer ${bearer}`,
          'X-GitHub-Api-Version': '2022-11-28',
          ...(body !== undefined && { 'Content-Type': 'application/json' }),
        },
        ...(body !== undefined && { body: JSON.stringify(body) }),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      throw new GitHubError(`The call ${method} ${path} to GitHub failed.`, {
        cause: error,
      });
    }
    const text = await response.text();
    return { status: response.status, data: parseJson(text) };
  };
}

/**
 * Reads a JSON answer, or nothing when the answer is empty or not JSON.
 * @param text - The body of the answer.
 * @returns The parsed value, or `undefined`.
 */
function parseJson(text: string): unknown {
  if (text.length === 0) {
    return undefined;
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    // An answer that is not JSON has no field to read: the checks refuse it.
    return undefined;
  }
}

/**
 * Finds the installation of the app for a repository.
 * @param github - The function that calls GitHub.
 * @param appJwt - A JWT that the app signed, valid for a few minutes.
 * @param repository - The repository, such as `famiglio/rites`.
 * @returns The ID of the installation.
 * @throws {NotInstalledError} When the app is not installed there.
 */
async function findInstallation(
  github: GitHubCall,
  appJwt: string,
  repository: string,
): Promise<number> {
  const { status, data } = await github(
    'GET',
    `/repos/${repository}/installation`,
    appJwt,
  );
  if (status === 404) {
    throw new NotInstalledError();
  }
  expectStatus(status, 200, 'find the installation');
  const id = readField(data, 'id');
  if (typeof id !== 'number' || !Number.isSafeInteger(id) || id <= 0) {
    throw new GitHubError('GitHub gave an installation without a valid ID.');
  }
  return id;
}

/**
 * Creates an installation token for one repository, with the permissions given.
 * @param github - The function that calls GitHub.
 * @param appJwt - A JWT that the app signed, valid for a few minutes.
 * @param installationId - Which installation of the app gives the token.
 * @param repositoryId - The only repository of the token.
 * @param permissions - The only permissions of the token.
 * @returns The token and its expiry.
 */
async function createInstallationToken(
  github: GitHubCall,
  appJwt: string,
  installationId: number,
  repositoryId: number,
  permissions: Readonly<Record<string, string>>,
): Promise<RepositoryToken> {
  const { status, data } = await github(
    'POST',
    `/app/installations/${String(installationId)}/access_tokens`,
    appJwt,
    { repository_ids: [repositoryId], permissions },
  );
  expectStatus(status, 201, 'create the installation token');
  const token = readField(data, 'token');
  if (typeof token !== 'string' || token.length === 0) {
    throw new GitHubError('GitHub gave an installation token that is empty.');
  }
  const expiresAt = readField(data, 'expires_at');
  if (typeof expiresAt !== 'string' || Number.isNaN(Date.parse(expiresAt))) {
    throw new GitHubError(
      'GitHub gave an installation token without an expiry.',
    );
  }
  return { token, expiresAt };
}

/**
 * Reads the default branch of a repository from the GitHub API.
 * @param github - The function that calls GitHub.
 * @param token - An installation token that can read the repository.
 * @param repository - The repository, such as `famiglio/rites`.
 * @returns The default branch, such as `main`.
 */
async function readDefaultBranch(
  github: GitHubCall,
  token: string,
  repository: string,
): Promise<string> {
  const { status, data } = await github('GET', `/repos/${repository}`, token);
  expectStatus(status, 200, 'read the repository');
  const branch = readField(data, 'default_branch');
  if (typeof branch !== 'string' || branch.length === 0) {
    throw new GitHubError('GitHub gave a repository without a default branch.');
  }
  return branch;
}

/**
 * Ends an installation token at once. A failure is ignored: GitHub ends the
 * token within one hour, and this token never leaves the service.
 * @param github - The function that calls GitHub.
 * @param token - The token to end.
 */
async function revokeToken(github: GitHubCall, token: string): Promise<void> {
  try {
    await github('DELETE', '/installation/token', token);
  } catch {
    // The token can only read metadata, and expires by itself.
  }
}

/**
 * Checks the status of an answer of GitHub.
 * @param status - The status of the answer.
 * @param expected - The status of a success.
 * @param action - What Herald tried to do, for the message.
 * @throws {GitHubError} When the status is another one.
 */
function expectStatus(status: number, expected: number, action: string): void {
  if (status !== expected) {
    throw new GitHubError(
      `GitHub answered ${String(status)} when Herald tried to ${action}.`,
    );
  }
}

/**
 * Reads one field of a JSON object.
 * @param data - The parsed answer.
 * @param field - The field to read, such as `token`.
 * @returns Its value, or `undefined` when the answer is not an object.
 */
function readField(data: unknown, field: string): unknown {
  // Any object can be read by key.
  return typeof data === 'object' && data !== null
    ? (data as Record<string, unknown>)[field]
    : undefined;
}
