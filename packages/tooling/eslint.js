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

const NO_CACHING = 'Next.js must not cache anything it gets from the API (ADR 0010).';

// `next/cache`, `next/cache.js`, and the internal files they come from. `.` stands for `/`,
// which an ESLint selector cannot contain.
const CACHE_MODULE = '^next.(dist.*)?cache';

/** For the web app. */
export const web = defineConfig(
  base,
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
