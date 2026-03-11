import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();

const docsDir = path.join(rootDir, 'docs');
const appDir = path.join(rootDir, 'src', 'app');
const exportRoots = [
  path.join(rootDir, 'src', 'lib'),
  path.join(rootDir, 'src', 'sanity'),
];

const envDescriptions = {
  NEXT_PUBLIC_MAPBOX_TOKEN: {
    required: 'Yes',
    description: 'Public Mapbox access token consumed by the interactive atlas map.',
    format: 'Mapbox public token, typically prefixed with `pk.`',
    example: '`pk.abcdefghijklmnopqrstuvwxyz`',
  },
  NEXT_PUBLIC_MAPBOX_STYLE_URL: {
    required: 'No',
    description: 'Optional Mapbox Studio style URL for the atlas basemap.',
    format: '`mapbox://styles/<owner>/<style-id>`',
    example: '`mapbox://styles/your-team/cm12abcde000f01qzxyz12345`',
  },
  NEXT_PUBLIC_SANITY_PROJECT_ID: {
    required: 'Yes',
    description: 'Sanity project ID used by the public Next.js site for content fetches.',
    format: 'Lowercase Sanity project ID',
    example: '`8jd1hl5u`',
  },
  SANITY_STUDIO_PROJECT_ID: {
    required: 'No',
    description: 'Optional Sanity Studio-specific alias for the project ID used by Studio and CLI config.',
    format: 'Lowercase Sanity project ID',
    example: '`8jd1hl5u`',
  },
  SANITY_PROJECT_ID: {
    required: 'No',
    description: 'Optional fallback Sanity project ID alias resolved by Studio and CLI config.',
    format: 'Lowercase Sanity project ID',
    example: '`8jd1hl5u`',
  },
  NEXT_PUBLIC_SANITY_DATASET: {
    required: 'No',
    description: 'Sanity dataset for public content queries.',
    format: 'Sanity dataset slug',
    example: '`production`',
  },
  SANITY_STUDIO_DATASET: {
    required: 'No',
    description: 'Optional Sanity Studio-specific dataset alias.',
    format: 'Sanity dataset slug',
    example: '`production`',
  },
  SANITY_DATASET: {
    required: 'No',
    description: 'Optional fallback dataset alias for Studio and CLI config.',
    format: 'Sanity dataset slug',
    example: '`production`',
  },
  NEXT_PUBLIC_SANITY_API_VERSION: {
    required: 'No',
    description: 'Sanity API version passed to the Next.js client.',
    format: '`YYYY-MM-DD` date string',
    example: '`2024-03-04`',
  },
  NEXT_PUBLIC_SITE_URL: {
    required: 'No',
    description: 'Preferred canonical site URL used for metadata generation.',
    format: 'Absolute URL or hostname',
    example: '`https://destination-dossier.vercel.app`',
  },
  VERCEL_PROJECT_PRODUCTION_URL: {
    required: 'No',
    description: 'Vercel-provided production hostname fallback for canonical metadata URLs.',
    format: 'Hostname or absolute URL',
    example: '`destination-dossier.vercel.app`',
  },
  NODE_ENV: {
    required: 'No',
    description: 'Framework-managed runtime mode used to toggle production CDN behavior.',
    format: '`development`, `test`, or `production`',
    example: '`production`',
  },
};

function readText(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

function writeText(filePath, content) {
  fs.writeFileSync(filePath, content, 'utf8');
}

function readJson(filePath) {
  return JSON.parse(readText(filePath));
}

function fileExists(filePath) {
  return fs.existsSync(filePath);
}

function walk(dirPath) {
  return fs.readdirSync(dirPath, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      return walk(fullPath);
    }

    return [fullPath];
  });
}

function replaceGeneratedBlock(filePath, blockName, generatedContent) {
  const startMarker = `<!-- AUTO-GENERATED:START ${blockName} -->`;
  const endMarker = `<!-- AUTO-GENERATED:END ${blockName} -->`;
  const original = readText(filePath);
  const pattern = new RegExp(
    `${escapeRegExp(startMarker)}[\\s\\S]*?${escapeRegExp(endMarker)}`,
    'm',
  );

  if (!pattern.test(original)) {
    throw new Error(`Missing generated block "${blockName}" in ${path.relative(rootDir, filePath)}`);
  }

  const replacement = `${startMarker}\n${generatedContent.trimEnd()}\n${endMarker}`;
  const next = original.replace(pattern, replacement);

  if (next !== original) {
    writeText(filePath, next);
    return true;
  }

  return false;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function formatTable(headers, rows) {
  const widths = headers.map((header, index) =>
    Math.max(
      header.length,
      ...rows.map((row) => String(row[index]).length),
    ),
  );

  const formatRow = (row) =>
    `| ${row.map((cell, index) => String(cell).padEnd(widths[index])).join(' | ')} |`;

  return [
    formatRow(headers),
    `| ${widths.map((width) => '-'.repeat(width)).join(' | ')} |`,
    ...rows.map(formatRow),
  ].join('\n');
}

function describeScript(name, command) {
  const known = {
    dev: 'Start the Next.js development server with Turbopack.',
    build: 'Build the production Next.js application bundle.',
    start: 'Start the production server from the latest build output.',
    lint: 'Run ESLint across the repository.',
    test: 'Run the Vitest suite once.',
    'test:watch': 'Run Vitest in watch mode for local TDD workflow.',
    'test:coverage': 'Run Vitest with coverage reporting.',
    'docs:sync': 'Regenerate documentation sections from repository source-of-truth files.',
  };

  if (known[name]) {
    return known[name];
  }

  if (command.includes('vitest')) {
    return 'Run a Vitest command.';
  }

  if (command.includes('next dev')) {
    return 'Start the Next.js development server.';
  }

  if (command.includes('next build')) {
    return 'Create the production Next.js build.';
  }

  if (command.includes('next start')) {
    return 'Start the production server.';
  }

  if (command.includes('eslint')) {
    return 'Run ESLint checks.';
  }

  return `Run \`${command}\`.`;
}

function generateScriptsTable() {
  const packageJson = readJson(path.join(rootDir, 'package.json'));
  const rows = Object.entries(packageJson.scripts ?? {}).map(([name, command]) => [
    `\`npm run ${name}\``,
    describeScript(name, command),
  ]);

  return [
    '## Available Scripts',
    '',
    formatTable(['Command', 'Description'], rows),
  ].join('\n');
}

function generateExports() {
  const exportRows = [];

  for (const exportRoot of exportRoots) {
    if (!fileExists(exportRoot)) {
      continue;
    }

    for (const filePath of walk(exportRoot)) {
      if (!/\.(ts|tsx)$/.test(filePath) || /\.test\.(ts|tsx)$/.test(filePath)) {
        continue;
      }

      const relativePath = path.relative(rootDir, filePath).replace(/\\/g, '/');
      const source = readText(filePath);
      const lines = source.split(/\r?\n/);

      for (const line of lines) {
        const trimmed = line.trim();
        const simpleMatch = trimmed.match(
          /^export\s+(?:const|function|interface|type|class)\s+([A-Za-z0-9_]+)/,
        );

        if (simpleMatch) {
          exportRows.push([`\`${relativePath}\``, `\`${simpleMatch[1]}\``]);
          continue;
        }

        const namedMatch = trimmed.match(/^export\s*\{\s*([^}]+)\s*\}/);
        if (!namedMatch) {
          continue;
        }

        const names = namedMatch[1]
          .split(',')
          .map((segment) => segment.trim())
          .filter(Boolean)
          .map((segment) => {
            const aliasMatch = segment.match(/^(.+?)\s+as\s+(.+)$/);
            return aliasMatch ? aliasMatch[2].trim() : segment;
          });

        for (const name of names) {
          exportRows.push([`\`${relativePath}\``, `\`${name}\``]);
        }
      }
    }
  }

  exportRows.sort((left, right) =>
    left[0] === right[0] ? left[1].localeCompare(right[1]) : left[0].localeCompare(right[0]),
  );

  return [
    '## Public Module Exports',
    '',
    'This table is generated from explicit exports in `src/lib/**` and `src/sanity/**`.',
    '',
    formatTable(['Module', 'Export'], exportRows),
  ].join('\n');
}

function collectEnvVars() {
  const sourceFiles = [
    path.join(rootDir, 'src', 'components', 'map', 'AtlasMap.tsx'),
    path.join(rootDir, 'src', 'lib', 'metadata.ts'),
    path.join(rootDir, 'src', 'sanity', 'client.ts'),
    path.join(rootDir, 'src', 'sanity', 'env-config.ts'),
    path.join(rootDir, 'sanity.config.ts'),
    path.join(rootDir, 'sanity.cli.ts'),
  ];

  const envVars = new Set();
  const envPattern = /\b(?:process\.env|env)\.([A-Z0-9_]+)/g;

  for (const filePath of sourceFiles) {
    const source = readText(filePath);
    for (const match of source.matchAll(envPattern)) {
      envVars.add(match[1]);
    }
  }

  return [...envVars].sort();
}

function generateEnvDocs() {
  const vars = collectEnvVars();
  const rows = vars.map((name) => {
    const entry = envDescriptions[name] ?? {
      required: 'No',
      description: 'Detected from committed source usage.',
      format: 'See source usage',
      example: '`<value>`',
    };

    return [
      `\`${name}\``,
      entry.required,
      entry.description,
      entry.format,
      entry.example,
    ];
  });

  return [
    '## Source of Truth',
    '- `.env.example` / `.env.template` / `.env.sample`: not present',
    '- Env resolution and defaults: `src/sanity/env-config.ts`, `src/sanity/client.ts`, `src/lib/metadata.ts`, `src/components/map/AtlasMap.tsx`',
    '- Sanity Studio and CLI loading: `src/sanity/env-file.ts`, `sanity.config.ts`, `sanity.cli.ts`',
    '',
    '## Variables',
    '',
    formatTable(
      ['Variable', 'Required', 'Description', 'Format / Valid Values', 'Example'],
      rows,
    ),
    '',
    '## Notes',
    '- `NEXT_PUBLIC_*` variables are exposed to the browser and must never contain secrets.',
    '- `NEXT_PUBLIC_SANITY_PROJECT_ID` is required for public site content fetching. `SANITY_STUDIO_PROJECT_ID` and `SANITY_PROJECT_ID` are Studio/CLI aliases, not browser substitutes.',
    '- Dataset aliases fall back in this order: `SANITY_STUDIO_DATASET`, `NEXT_PUBLIC_SANITY_DATASET`, `SANITY_DATASET`, then `production`.',
    '- `NEXT_PUBLIC_SITE_URL` wins for canonical metadata URLs, then `VERCEL_PROJECT_PRODUCTION_URL`, then the hardcoded production default.',
  ].join('\n');
}

function deriveRoutePath(pageFilePath) {
  const relative = path.relative(appDir, pageFilePath).replace(/\\/g, '/');
  const route = relative.replace(/\/page\.tsx$/, '').replace(/^page\.tsx$/, '');
  return route ? `/${route}` : '/';
}

function collectPageRoutes() {
  const pageFiles = walk(appDir)
    .filter((filePath) => filePath.endsWith('/page.tsx') || filePath.endsWith('\\page.tsx'))
    .filter((filePath) => !filePath.endsWith('.test.tsx'));

  return pageFiles
    .map((filePath) => deriveRoutePath(filePath))
    .sort((left, right) => left.localeCompare(right));
}

function buildSmokeCheckRows(routes) {
  return routes.map((route) => {
    if (route.includes('[')) {
      return [
        `\`GET ${route}\``,
        '200 for a known slug from Sanity or runtime fallback content.',
      ];
    }

    return [`\`GET ${route}\``, '200 and expected HTML response.'];
  });
}

function generateRunbook() {
  const routes = collectPageRoutes();
  const smokeCheckRows = buildSmokeCheckRows(routes);
  smokeCheckRows.push(['`GET /studio`', '200 for Sanity Studio when config and auth are valid.']);

  return [
    '## Infrastructure Source of Truth',
    '- `Dockerfile`: not present',
    '- `docker-compose.yml`: not present',
    '- `openapi.yaml`: not present',
    '- Next.js API route handlers (`src/app/api/**/route.ts`): none detected',
    '- Sanity Studio base path: `/studio` from `sanity.config.ts`',
    '',
    '## Deployment Procedure',
    '',
    '### Build and verify locally',
    '```bash',
    'npm ci',
    'npm run lint',
    'npm run test',
    'npm run build',
    '```',
    '',
    '### Start production server locally',
    '```bash',
    'npm run start',
    '```',
    '',
    '### Deploy',
    '- No container deployment manifest exists in the repository source of truth.',
    '- Deploy to a Node.js/Next.js host that supports `next build` and `next start`.',
    '- Ensure runtime env vars from `docs/ENV.md` are configured before promoting the deployment.',
    '',
    '## Health Checks and Monitoring',
    '',
    '### Smoke checks from app routes',
    formatTable(['Endpoint', 'Expected Result'], smokeCheckRows),
    '',
    '### Monitoring focus',
    '- Watch for map rendering failures caused by missing `NEXT_PUBLIC_MAPBOX_TOKEN` or invalid style URLs.',
    '- Watch for Sanity fetch failures caused by missing project ID or dataset configuration.',
    '- No dedicated `/health` endpoint or repository-defined alerting config exists today.',
    '',
    '## Common Issues and Fixes',
    '',
    formatTable(
      ['Issue', 'Likely Cause', 'Fix'],
      [
        [
          'Blank or broken map',
          'Missing or invalid `NEXT_PUBLIC_MAPBOX_TOKEN`.',
          'Set a valid Mapbox public token and redeploy.',
        ],
        [
          'Missing destination content',
          'Incorrect Sanity project or dataset configuration.',
          'Validate the Sanity project ID and dataset env vars, then redeploy.',
        ],
        [
          'Canonical metadata points to the wrong domain',
          'Missing `NEXT_PUBLIC_SITE_URL` in production.',
          'Set `NEXT_PUBLIC_SITE_URL` to the canonical production URL.',
        ],
        [
          'Studio fails to boot',
          'Sanity Studio project ID alias is unset.',
          'Set `SANITY_STUDIO_PROJECT_ID` or `NEXT_PUBLIC_SANITY_PROJECT_ID`.',
        ],
        [
          'Build or CI checks fail before deploy',
          'Local verification was skipped.',
          'Run `npm run lint`, `npm run test`, and `npm run build` before redeploying.',
        ],
      ],
    ),
    '',
    '## Rollback Procedure',
    '',
    '1. Identify the last known good commit or hosting-platform deployment.',
    '2. Redeploy that revision using the same production env vars.',
    '3. Re-run smoke checks for `/`, `/collections`, one known destination page, one known hotel page, and `/studio` if Studio access matters.',
    '4. Confirm Mapbox rendering and Sanity-backed content are healthy before closing the incident.',
    '',
    '## Alerting and Escalation',
    '',
    '- No repository-defined alerting or on-call configuration is present.',
    '- Suggested minimum policy: alert on repeated non-200 responses for `/` and repeated Sanity fetch failures during smoke checks.',
    '- Escalate deployment and env incidents to the project maintainer with the failing route, commit SHA, and env vars changed.',
  ].join('\n');
}

function generateSourceMatrix() {
  const envExamples = ['.env.example', '.env.template', '.env.sample'].filter((fileName) =>
    fileExists(path.join(rootDir, fileName)),
  );
  const apiRoutes = walk(appDir).filter((filePath) => /\/api\/.*\/route\.ts$/.test(filePath.replace(/\\/g, '/')));

  const envStatus = envExamples.length > 0
    ? `Found (${envExamples.map((fileName) => `\`${fileName}\``).join(', ')})`
    : 'Not found (documented from committed env resolution code instead)';

  const apiStatus = apiRoutes.length > 0
    ? `Found (${apiRoutes.length} route handler${apiRoutes.length === 1 ? '' : 's'})`
    : 'Not found (`openapi.yaml` absent; no `src/app/api/**/route.ts`)';

  return [
    '## Source of Truth Matrix',
    '',
    formatTable(
      ['Source', 'Generates', 'Status'],
      [
        ['`package.json` scripts', 'Command reference', 'Found and documented'],
        ['`.env.example` / `.env.template` / `.env.sample`', 'Environment variable reference', envStatus],
        ['`openapi.yaml` / route files', 'API endpoint reference', apiStatus],
        ['Source code exports', 'Public module export reference', 'Found and documented'],
        ['`Dockerfile` / `docker-compose.yml`', 'Infrastructure setup docs', 'Not found'],
      ],
    ),
  ].join('\n');
}

function main() {
  const updates = [];

  if (replaceGeneratedBlock(path.join(docsDir, 'CONTRIBUTING.md'), 'source-matrix', generateSourceMatrix())) {
    updates.push('docs/CONTRIBUTING.md (source matrix)');
  }

  if (replaceGeneratedBlock(path.join(docsDir, 'CONTRIBUTING.md'), 'scripts package.json', generateScriptsTable())) {
    updates.push('docs/CONTRIBUTING.md (scripts)');
  }

  if (
    replaceGeneratedBlock(
      path.join(docsDir, 'CONTRIBUTING.md'),
      'public-exports src/lib+src/sanity',
      generateExports(),
    )
  ) {
    updates.push('docs/CONTRIBUTING.md (public exports)');
  }

  if (replaceGeneratedBlock(path.join(docsDir, 'ENV.md'), 'env-vars source-scan', generateEnvDocs())) {
    updates.push('docs/ENV.md');
  }

  if (
    replaceGeneratedBlock(
      path.join(docsDir, 'RUNBOOK.md'),
      'deployment-and-ops package+routes+infra',
      generateRunbook(),
    )
  ) {
    updates.push('docs/RUNBOOK.md');
  }

  if (updates.length === 0) {
    console.log('Documentation already up to date.');
    return;
  }

  console.log('Updated documentation blocks:');
  for (const update of updates) {
    console.log(`- ${update}`);
  }
}

main();
