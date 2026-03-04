# Contributing

This guide explains how to develop, test, and submit changes for this repository.

<!-- AUTO-GENERATED:START source-matrix -->
## Source of Truth Matrix

| Source | Generates | Status |
|--------|-----------|--------|
| `package.json` scripts | Command reference | Found and documented |
| `.env.example` / `.env.template` / `.env.sample` | Environment variable reference | Not found (used `.env.local` + `process.env` usage instead) |
| `openapi.yaml` / route files | API endpoint reference | Not found (`openapi.yaml` absent, no `src/app/api/**/route.ts`) |
| Source code exports | Public module export reference | Found and documented (`src/lib/**`, `src/sanity/**`) |
| `Dockerfile` / `docker-compose.yml` | Infrastructure setup docs | Not found |
<!-- AUTO-GENERATED:END source-matrix -->

## Development Setup

### Prerequisites
- Node.js 20+
- npm 10+

### Install
```bash
npm ci
```

### Start Development
```bash
npm run dev
```

## Runtime JSON Artifacts

Use this path only for runtime fallback content (not editorial drafts):
- Store destination artifacts under `src/content/destinations/*.destination.json`.
- Keep planning or scratch files in `contexts/`.

To wire a new destination artifact:
1. Add the JSON file in `src/content/destinations/`.
2. Import and include it in `runtimeDestinationArtifacts` inside `src/lib/runtime-content.ts`.
3. Confirm slug normalization and required fields (`_id`, `name`, `country`, `coordinates`, `slug`).
4. Run `npm run test` and verify:
   - `src/lib/runtime-content.test.ts`
   - `src/app/destinations/[slug]/page.test.tsx` fallback behavior

<!-- AUTO-GENERATED:START scripts package.json -->
## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the Next.js development server with Turbopack. |
| `npm run build` | Build a production-ready Next.js bundle with Turbopack. |
| `npm run start` | Start the production server from the latest build output. |
| `npm run lint` | Run ESLint checks for the codebase. |
| `npm run test` | Run Vitest once (`--passWithNoTests` enabled). |
| `npm run test:watch` | Run Vitest in watch mode for local TDD workflow. |
| `npm run test:coverage` | Run Vitest with coverage reporting and configured thresholds. |
<!-- AUTO-GENERATED:END scripts package.json -->

## Testing

Use the commands below from the repository root:

```bash
npm run test
npm run test:coverage
```

Test placement and conventions:
- Add tests next to source files using `*.test.ts` / `*.test.tsx`
- Current test runner is Vitest (`vitest.config.ts`)
- Coverage thresholds are enforced in `vitest.config.ts` (lines/functions/statements 80%, branches 70%)

## Code Style Enforcement

- Linting: `npm run lint` (ESLint with `next/core-web-vitals` and TypeScript rules)
- Type safety: TypeScript `strict` mode is enabled in `tsconfig.json`
- Formatting: no dedicated formatter script is defined in `package.json`; keep changes consistent with existing style
- Pre-commit hooks: none configured in repository source of truth

<!-- AUTO-GENERATED:START public-exports src/lib+src/sanity -->
## Public Module Exports

This table is generated from explicit exports in `src/lib/**` and `src/sanity/**`.

| Module | Export |
|--------|--------|
| `src/lib/geo.ts` | `toGeoJSON` |
| `src/lib/queries.ts` | `DESTINATIONS_QUERY` |
| `src/lib/queries.ts` | `PLACES_QUERY` |
| `src/lib/queries.ts` | `DESTINATION_BY_SLUG_QUERY` |
| `src/lib/types.ts` | `Destination` |
| `src/lib/types.ts` | `Place` |
| `src/lib/types.ts` | `PlaceSummary` |
| `src/lib/types.ts` | `CuratedCorner` |
| `src/lib/types.ts` | `DestinationDossier` |
| `src/lib/types.ts` | `Coordinates` |
| `src/lib/types.ts` | `DestinationSlug` |
| `src/lib/types.ts` | `GeoFeatureProperties` |
| `src/lib/types.ts` | `GeoFeature` |
| `src/lib/types.ts` | `GeoFeatureCollection` |
| `src/sanity/client.ts` | `client` |
| `src/sanity/schemas/index.ts` | `schemaTypes` |
<!-- AUTO-GENERATED:END public-exports src/lib+src/sanity -->

## Pull Request Checklist

Before opening a PR:
- [ ] `npm run lint` passes
- [ ] `npm run test` passes
- [ ] `npm run test:coverage` meets thresholds
- [ ] Documentation updated if behavior/config changed
- [ ] Conventional Commit format used (`feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf`, `ci`)
- [ ] `git diff` reviewed for accidental secrets/config leaks
