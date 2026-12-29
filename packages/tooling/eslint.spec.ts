import { resolve } from 'node:path';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';
import { api, web } from '@my-movies/tooling/eslint';

/** Lints an example the way its app does. */
function linterFor(app: string, config: typeof web) {
  const eslint = new ESLint({
    cwd: resolve(import.meta.dirname, 'fixtures/apps', app),
    overrideConfigFile: true,
    overrideConfig: config,
  });
  return async (file: string) => {
    const [result] = await eslint.lintFiles(`src/${file}`);
    return result?.messages.map(({ ruleId, severity }) => ({ ruleId, severity }));
  };
}

const ERROR = 2;

/** Each app has the same examples in its own folder. */
const readsEnvironment = (folder: string) => [
  ['no-restricted-properties', `${folder}reads-environment.ts`],
  ['no-restricted-properties', `${folder}reads-environment-by-destructuring.ts`],
  ['no-restricted-properties', `${folder}reads-environment-by-global.ts`],
  ['no-restricted-properties', `${folder}reads-environment-by-node-global.ts`],
  ['@typescript-eslint/no-restricted-imports', `${folder}reads-environment-by-import.ts`],
];

describe('ESLint rules for the web app', () => {
  const rulesReportedFor = linterFor('web', web);

  it.each([
    ['no-restricted-imports', 'app/caches-by-import.ts'],
    ['no-restricted-imports', 'app/caches-by-reexport.ts'],
    ['no-restricted-imports', 'app/caches-by-namespace.ts'],
    ['no-restricted-imports', 'app/caches-by-file-extension.ts'],
    ['no-restricted-imports', 'app/caches-by-internal-path.ts'],
    ['no-restricted-imports', 'app/caches-in-jsx.jsx'],
    ['no-restricted-syntax', 'app/caches-by-dynamic-import.ts'],
    ['no-restricted-syntax', 'app/caches-by-template-import.ts'],
    ['no-restricted-syntax', 'app/caches-by-directive.ts'],
    ['@eslint-community/eslint-comments/require-description', 'app/disables-line-without-reason.ts'],
    ['@eslint-community/eslint-comments/require-description', 'app/disables-file-without-reason.ts'],
    ['no-restricted-imports', 'config/caches-in-config.ts'],
    ...readsEnvironment('app/'),
  ])('%s reports %s', async (ruleId, file) => {
    expect(await rulesReportedFor(file)).toEqual([{ ruleId, severity: ERROR }]);
  });

  it.each([
    'app/allowed-refreshes-page.ts',
    'app/allowed-opts-out-of-caching.ts',
    'app/allowed-disables-with-reason.ts',
    'config/allowed-reads-environment.ts',
  ])('reports nothing for %s', async (file) => {
    expect(await rulesReportedFor(file)).toEqual([]);
  });
});

describe('ESLint rules for the API', () => {
  const rulesReportedFor = linterFor('api', api);

  it.each([
    ['no-console', 'logs-to-console.ts'],
    ['no-restricted-properties', 'logs-to-console-by-global.ts'],
    ['@typescript-eslint/no-restricted-imports', 'logs-to-console-by-import.ts'],
    ['@typescript-eslint/no-restricted-imports', 'config/logs-to-console-in-config.ts'],
    ...readsEnvironment(''),
  ])('%s reports %s', async (ruleId, file) => {
    expect(await rulesReportedFor(file)).toEqual([{ ruleId, severity: ERROR }]);
  });

  it('reports nothing for config/allowed-reads-environment.ts', async () => {
    expect(await rulesReportedFor('config/allowed-reads-environment.ts')).toEqual([]);
  });
});
