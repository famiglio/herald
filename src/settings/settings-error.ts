/**
 * @file The error for wrong settings.
 */

/**
A setting that is missing or wrong. The message names it, never its value.
*/
export class SettingsError extends Error {
  /**
   * Creates the error, with every problem on its own line.
   * @param problems - One sentence for each setting that is missing or wrong.
   */
  constructor(problems: readonly string[]) {
    super(`Herald cannot start:\n- ${problems.join('\n- ')}`);
    this.name = 'SettingsError';
  }
}
