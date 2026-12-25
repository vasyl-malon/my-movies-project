import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

interface Violation {
  from: string;
  rule: { name: string };
}

const tooling = resolve(import.meta.dirname, '..');

/** Runs the command `lint` runs, on the miniature repo in `fixtures/`. */
function findViolations(): Violation[] {
  const output = execFileSync(
    resolve(tooling, 'node_modules/.bin/depcruise'),
    [
      '--config',
      resolve(tooling, 'dependency-cruiser.js'),
      '--output-type',
      'json',
      'apps',
      'packages',
    ],
    { cwd: resolve(tooling, 'fixtures'), encoding: 'utf8' },
  );
  return (JSON.parse(output) as { summary: { violations: Violation[] } }).summary.violations;
}

describe('dependency-cruiser rules', () => {
  const reported = findViolations().map(({ from, rule }) => `${rule.name}: ${from}`);

  it.each([
    ['repo-1-apps-never-import-each-other', 'apps/web/src/app/imports-api-by-path.ts'],
    ['repo-1-apps-never-import-each-other', 'apps/web/src/app/imports-api-by-name.ts'],
    ['repo-1-apps-never-import-each-other', 'apps/api/src/imports-web-by-path.ts'],
    ['repo-1-packages-never-import-apps', 'packages/contracts/src/imports-app-by-path.ts'],
    ['repo-1-packages-never-import-apps', 'packages/contracts/src/imports-app-by-name.ts'],
    ['web-4-general-folders-stay-general', 'apps/web/src/components/imports-feature.ts'],
    ['web-4-general-folders-stay-general', 'apps/web/src/hooks/imports-data-access-type.ts'],
    ['web-4-general-folders-stay-general', 'apps/web/src/utils/imports-app.ts'],
  ])('%s reports %s', (rule, file) => {
    expect(reported).toContain(`${rule}: ${file}`);
  });

  it('reports nothing for allowed imports', () => {
    expect(reported.filter((line) => line.includes('/allowed-'))).toEqual([]);
  });
});
