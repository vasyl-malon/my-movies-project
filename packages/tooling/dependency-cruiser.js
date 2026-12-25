/**
 * The import rules of ADR 0015. Each rule is named after its section and number there,
 * and has an example in `fixtures/` that breaks it.
 *
 * Paths start at the repo root. A package is also matched by name, because an import
 * that pnpm cannot resolve is reported under the text of the import.
 *
 * @type {import('dependency-cruiser').IConfiguration}
 */
export default {
  forbidden: [
    {
      name: 'repo-1-apps-never-import-each-other',
      comment: 'Apps share code only through packages (ADR 0004, ADR 0015).',
      severity: 'error',
      from: { path: '^apps/([^/]+)/' },
      to: { path: ['^apps/', '^@my-movies/(web|api)(/|$)'], pathNot: '^apps/$1/' },
    },
    {
      name: 'repo-1-packages-never-import-apps',
      comment: 'Packages are used by apps, never the other way round (ADR 0015).',
      severity: 'error',
      from: { path: '^packages/' },
      to: { path: ['^apps/', '^@my-movies/(web|api)(/|$)'] },
    },
    {
      name: 'web-4-general-folders-stay-general',
      comment:
        'components/, hooks/ and utils/ never import from features/, data-access/ or app/ (ADR 0015).',
      severity: 'error',
      from: { path: '^apps/web/src/(components|hooks|utils)/' },
      to: { path: '^apps/web/src/(features|data-access|app)/' },
    },
  ],
  options: {
    // Type-only imports count too.
    tsPreCompilationDeps: true,
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '^packages/tooling/fixtures/|(^|/)\\.next/' },
  },
};
