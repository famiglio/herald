---
name: spellbook-configure-typescript
description: Sets up tsconfig.json, tsconfig.build.json, and tests/tsconfig.json using @famiglio/typescript-config presets and fixes strict TypeScript errors across Node.js, React, Next.js, Astro, SvelteKit, Express, and Cloudflare Workers. Use when the user creates or edits tsconfig*.json, chooses a preset, sets up type checks for the tests, or fixes strict TypeScript errors.
license: MIT
compatibility: Needs Node.js, pnpm, and TypeScript 5.8 or later.
metadata:
  author: famiglio
  package: '@famiglio/typescript-config'
---

# Configure TypeScript

1. See what the project already has:

   ```sh
   git ls-files | grep -E 'tsconfig|package\.json'
   cat package.json
   ```

   Presets use `NodeNext` modules, so root and workspace `package.json` files need `"type": "module"`.

2. Install `@famiglio/typescript-config`, `typescript`, and `@types/node` as dev dependencies:

   ```sh
   pnpm add -D @famiglio/typescript-config typescript @types/node
   ```

   If the project lints with `typescript-eslint` or `@famiglio/eslint-plugin`, install `typescript@6` instead: they do not support TypeScript 7 yet.

3. Choose the presets matching the project type (extend only `check/`, `build/`, and `test/` exports; never extend internal `presets/layers/`):
   - **Check presets (`check/`):** `node-library`, `node-app`, `node-native`, `express`, `react-library`, `react-app`, `nextjs`, `astro`, `sveltekit`, `vite-node`, `cloudflare-workers`.
   - **Build presets (`build/`):** `node-library`, `node-library-bundled`, `node-app`, `node-native`, `express`, `react-library`.
   - **Test presets (`test/`):** `vitest`, `vitest-globals`, `jest`, `node-test`, `playwright`.

4. Copy `tsconfig.json`, `tsconfig.build.json` (only when `tsc` compiles output), and `tests/tsconfig.json` (only when the project has tests) from the package. If a file already exists, compare the two with `diff` and merge by hand. The files use the `node-library` and `vitest` presets: change `extends` to the presets that you chose. Never use a `test/` preset alone: extend the project's `check/` preset first, then the `test/` preset. Paths in `include`/`exclude` resolve from the project `tsconfig.json` directory.

   ```sh
   mkdir -p tests
   cp -n node_modules/@famiglio/typescript-config/assets/tsconfig.json tsconfig.json
   cp -n node_modules/@famiglio/typescript-config/assets/tsconfig.build.json tsconfig.build.json
   cp -n node_modules/@famiglio/typescript-config/assets/tests/tsconfig.json tests/tsconfig.json
   ```

5. Add `build` (if compiling) and `lint:types` scripts to `package.json` and run them:

   ```json
   {
     "scripts": {
       ".cmd:tsc": "pnpm exec tsc",
       "build": "pnpm run .cmd:tsc -p tsconfig.build.json",
       "lint:types": "pnpm run .cmd:tsc -p tsconfig.json && pnpm run .cmd:tsc -p tests"
     }
   }
   ```

   ```sh
   pnpm run lint:types
   ```

6. Fix strict-mode errors at their source rather than loosening options: end relative imports with `.js` (or `.ts` with `node-native`), use `import type`, give public exports explicit types (`isolatedDeclarations`), omit optional properties instead of assigning `undefined` (`exactOptionalPropertyTypes`), and avoid `enum`, `namespace`, and `any`.
