import { resolve } from 'node:path';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';
import { web } from '@my-movies/tooling/eslint';

const eslint = new ESLint({
  cwd: resolve(import.meta.dirname, 'fixtures/apps/web'),
  overrideConfigFile: true,
  overrideConfig: web,
});

async function rulesReportedFor(file: string) {
  const [result] = await eslint.lintFiles(`src/app/${file}`);
  return result?.messages.map(({ ruleId, severity }) => ({ ruleId, severity }));
}

const ERROR = 2;

describe('ESLint rules for the web app', () => {
  it.each([
    ['no-restricted-imports', 'caches-by-import.ts'],
    ['no-restricted-imports', 'caches-by-reexport.ts'],
    ['no-restricted-imports', 'caches-by-namespace.ts'],
    ['no-restricted-imports', 'caches-by-file-extension.ts'],
    ['no-restricted-imports', 'caches-by-internal-path.ts'],
    ['no-restricted-imports', 'caches-in-jsx.jsx'],
    ['no-restricted-syntax', 'caches-by-dynamic-import.ts'],
    ['no-restricted-syntax', 'caches-by-template-import.ts'],
    ['no-restricted-syntax', 'caches-by-directive.ts'],
    ['@eslint-community/eslint-comments/require-description', 'disables-line-without-reason.ts'],
    ['@eslint-community/eslint-comments/require-description', 'disables-file-without-reason.ts'],
  ])('%s reports %s', async (ruleId, file) => {
    expect(await rulesReportedFor(file)).toEqual([{ ruleId, severity: ERROR }]);
  });

  it.each([
    'allowed-refreshes-page.ts',
    'allowed-opts-out-of-caching.ts',
    'allowed-disables-with-reason.ts',
  ])('reports nothing for %s', async (file) => {
    expect(await rulesReportedFor(file)).toEqual([]);
  });
});
