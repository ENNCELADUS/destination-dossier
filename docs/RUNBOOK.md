# Runbook

Operational guide for deploying and recovering this application.

<!-- AUTO-GENERATED:START deployment-and-ops package+routes+infra -->
## Infrastructure Source of Truth
- `Dockerfile`: not present
- `docker-compose.yml`: not present
- `openapi.yaml`: not present
- Next.js API route handlers (`src/app/api/**/route.ts`): none detected

## Deployment Procedure

### Build and verify locally
```bash
npm ci
npm run lint
npm run test
npm run build
```

### Start production server locally
```bash
npm run start
```

### Deploy
- Container-based deployment instructions are not available because no `Dockerfile` or `docker-compose.yml` exists.
- Deploy using a Node.js/Next.js host that supports `next build` + `next start` (for example, Vercel or equivalent platform).

## Health Checks and Monitoring

### Application checks
- `GET /` should return `200` and render the homepage.
- `GET /destinations/<slug>` should return `200` for a known slug.

### API checks
- No dedicated application API endpoints or `/health` route currently exist in source.

### Runtime dependency checks
- Verify Sanity content availability (configured by `NEXT_PUBLIC_SANITY_*` vars).
- Verify Mapbox rendering in browser (configured by `NEXT_PUBLIC_MAPBOX_TOKEN`).

## Common Issues and Fixes

| Issue | Likely Cause | Fix |
|------|---------------|-----|
| Blank or broken map | Missing/invalid `NEXT_PUBLIC_MAPBOX_TOKEN` | Set a valid Mapbox public token and redeploy. |
| Missing destination content | Incorrect Sanity project/dataset values | Validate `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET`. |
| Build passes but runtime content missing | Fallback defaults (`dummy` / default dataset) are being used | Set real env vars in deployment environment. |
| Lint/test failures in CI | Local checks were skipped | Run `npm run lint && npm run test && npm run test:coverage` before deploy. |

## Rollback Procedure

1. Identify last known good commit/deployment.
2. Redeploy that revision on your hosting platform.
3. Re-run smoke checks: `/` and at least one known `/destinations/<slug>` page.
4. Confirm Mapbox and Sanity integrations with production env vars.

## Alerting and Escalation

- No repository-defined alerting configuration is present.
- Suggested minimum operations policy:
  - Trigger alert on repeated non-200 responses for `/`.
  - Trigger alert on sustained client-side map load failures.
  - Escalate to project maintainer/owner for environment or deployment incidents.
<!-- AUTO-GENERATED:END deployment-and-ops package+routes+infra -->

## Runtime Artifact Operations

### Runtime source behavior
- Destination pages (`/destinations/<slug>`) read from Sanity first.
- If Sanity returns no document or request fails, the app falls back to local runtime JSON artifacts via `src/lib/runtime-content.ts`.
- Homepage map data merges local runtime destinations with Sanity destinations by slug; Sanity values override duplicates.

### Artifact locations and ownership
- Runtime artifacts: `src/content/destinations/*.destination.json`
- Non-runtime notes: `contexts/*`

### Change procedure for JSON artifacts
1. Add or update artifact file in `src/content/destinations/`.
2. Register the artifact import in `src/lib/runtime-content.ts`.
3. Run verification:
   - `npm run lint`
   - `npm run test`
4. Smoke check:
   - `GET /destinations/<artifact-slug>` renders the artifact content
   - `GET /` shows map pin for artifact coordinates
