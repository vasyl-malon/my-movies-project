import comments from '@eslint-community/eslint-plugin-eslint-comments';
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import next from '@next/eslint-plugin-next';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

/** For every package. */
export const base = defineConfig(
  globalIgnores(['**/dist/']),
  // ESLint silently skips a file type that no config names, and .jsx is not a default.
  { files: ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'] },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    plugins: { '@eslint-community/eslint-comments': comments },
    rules: {
      // ADR 0015: every `eslint-disable` needs a written reason, after `--`.
      '@eslint-community/eslint-comments/require-description': [
        'error',
        { ignore: ['eslint-enable', 'exported', 'global', 'globals'] },
      ],
    },
  },
);

/**
 * Forbids a Node.js global, and importing it as a module.
 *
 * Imports use the typescript-eslint version of the rule, because the web app's caching rule
 * already uses ESLint's own, and a second set of options would replace the first.
 *
 * @param {{ name: string, property?: string, message: string }[]} globals `property` forbids only
 *   that part of the global.
 * @returns {import('eslint').Linter.RulesRecord}
 */
const forbidGlobals = (globals) => ({
  'no-restricted-properties': [
    'error',
    ...globals.flatMap(({ name, property, message }) => [
      ...(property ? [{ object: name, property, message }] : []),
      { object: 'globalThis', property: name, message },
      { object: 'global', property: name, message },
    ]),
  ],
  '@typescript-eslint/no-restricted-imports': [
    'error',
    {
      paths: globals.flatMap(({ name, message }) => [
        { name, message },
        { name: `node:${name}`, message },
      ]),
    },
  ],
});

const ENVIRONMENT = {
  name: 'process',
  property: 'env',
  message:
    'Environment variables are read only in config/, which checks them at startup (ADR 0015). For anything else, use the global `process`.',
};
const CONSOLE = { name: 'console', message: 'The API logs only through its logger (ADR 0015).' };

const OUTSIDE_CONFIG = { ignores: ['src/config/**'] };

/** For the API. */
export const api = defineConfig(
  base,
  // `no-console` reports the plain global, and `forbidGlobals` the other ways to reach it.
  { rules: { 'no-console': 'error', ...forbidGlobals([CONSOLE]) } },
  { ...OUTSIDE_CONFIG, rules: forbidGlobals([CONSOLE, ENVIRONMENT]) },
);

const NO_CACHING = 'Next.js must not cache anything it gets from the API (ADR 0010).';

// `next/cache`, `next/cache.js`, and the internal files they come from. `.` stands for `/`,
// which an ESLint selector cannot contain.
const CACHE_MODULE = '^next.(dist.*)?cache';

/** For the web app. */
export const web = defineConfig(
  base,
  { ...OUTSIDE_CONFIG, rules: forbidGlobals([ENVIRONMENT]) },
  globalIgnores(['**/.next/', '**/next-env.d.ts']),
  next.configs['core-web-vitals'],
  reactHooks.configs.flat.recommended,
  {
    rules: {
      // Lists what is allowed, so a caching function added by a later Next.js is blocked too.
      // These store nothing: they refresh a page after a change, or opt out of caching.
      'no-restricted-imports': [
        'error',
        {
          paths: ['next/cache', 'next/cache.js'].map((name) => ({
            name,
            allowImportNames: ['io', 'refresh', 'revalidatePath', 'unstable_noStore'],
            message: NO_CACHING,
          })),
          patterns: [{ regex: '^next/dist/.*cache', message: NO_CACHING }],
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: `ImportExpression > Literal[value=/${CACHE_MODULE}/]`,
          message: NO_CACHING,
        },
        {
          selector: `ImportExpression > TemplateLiteral > TemplateElement[value.cooked=/${CACHE_MODULE}/]`,
          message: NO_CACHING,
        },
        {
          selector: 'ExpressionStatement[directive=/^use cache/]',
          message: NO_CACHING,
        },
      ],
    },
  },
);
