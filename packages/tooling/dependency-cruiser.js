// By path, and by name for an import that pnpm cannot resolve.
const APPS = ['^apps/', '^@my-movies/(web|api)(/|$)'];

/**
 * The import rules of ADR 0015. Each rule is named after its section and number there,
 * and has an example in `fixtures/` that breaks it.
 *
 * Paths start at the repo root.
 *
 * @type {import('dependency-cruiser').IConfiguration}
 */
export default {
  forbidden: [
    {
      name: 'api-8-general-folders-stay-general',
      comment: 'shared/ and config/ never import from modules/ (ADR 0015).',
      severity: 'error',
      from: { path: '^apps/api/src/(shared|config)/' },
      to: { path: '^apps/api/src/modules/' },
    },
    {
      name: 'repo-1-apps-never-import-each-other',
      comment: 'Apps share code only through packages (ADR 0004, ADR 0015).',
      severity: 'error',
      from: { path: '^apps/([^/]+)/' },
      to: { path: APPS, pathNot: '^apps/$1/' },
    },
    {
      name: 'repo-1-packages-never-import-apps',
      comment: 'Packages are used by apps, never the other way round (ADR 0015).',
      severity: 'error',
      from: { path: '^packages/' },
      to: { path: APPS },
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
    // Or a package that only has `exports`, and no `main`, is not found.
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
    },
    doNotFollow: { path: 'node_modules' },
    // Only our own build output. npm packages have dist/ folders too, and rules must see them.
    exclude: { path: '^packages/tooling/fixtures/|^(apps|packages)/[^/]+/(\\.next|dist)/' },
  },
};
