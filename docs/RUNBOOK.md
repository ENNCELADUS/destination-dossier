# Runbook

Operational guide for deploying and recovering this application.

<!-- AUTO-GENERATED:START deployment-and-ops package+routes+infra -->
## Infrastructure Source of Truth
- `Dockerfile`: not present
- `docker-compose.yml`: not present
- `openapi.yaml`: not present
- Next.js API route handlers (`src/app/api/**/route.ts`): none detected
- Sanity Studio base path: `/studio` from `sanity.config.ts`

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
- No container deployment manifest exists in the repository source of truth.
- Deploy to a Node.js/Next.js host that supports `next build` and `next start`.
- Ensure runtime env vars from `docs/ENV.md` are configured before promoting the deployment.

## Health Checks and Monitoring

### Smoke checks from app routes
| Endpoint                   | Expected Result                                               |
| -------------------------- | ------------------------------------------------------------- |
| `GET /`                    | 200 and expected HTML response.                               |
| `GET /collections`         | 200 and expected HTML response.                               |
| `GET /collections/[slug]`  | 200 for a known slug from Sanity or runtime fallback content. |
| `GET /destinations/[slug]` | 200 for a known slug from Sanity or runtime fallback content. |
| `GET /hotels/[slug]`       | 200 for a known slug from Sanity or runtime fallback content. |
| `GET /studio`              | 200 for Sanity Studio when config and auth are valid.         |

### Monitoring focus
- Watch for map rendering failures caused by missing `NEXT_PUBLIC_MAPBOX_TOKEN` or invalid style URLs.
- Watch for Sanity fetch failures caused by missing project ID or dataset configuration.
- No dedicated `/health` endpoint or repository-defined alerting config exists today.

## Common Issues and Fixes

| Issue                                         | Likely Cause                                       | Fix                                                                         |
| --------------------------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------- |
| Blank or broken map                           | Missing or invalid `NEXT_PUBLIC_MAPBOX_TOKEN`.     | Set a valid Mapbox public token and redeploy.                               |
| Missing destination content                   | Incorrect Sanity project or dataset configuration. | Validate the Sanity project ID and dataset env vars, then redeploy.         |
| Canonical metadata points to the wrong domain | Missing `NEXT_PUBLIC_SITE_URL` in production.      | Set `NEXT_PUBLIC_SITE_URL` to the canonical production URL.                 |
| Studio fails to boot                          | Sanity Studio project ID alias is unset.           | Set `SANITY_STUDIO_PROJECT_ID` or `NEXT_PUBLIC_SANITY_PROJECT_ID`.          |
| Build or CI checks fail before deploy         | Local verification was skipped.                    | Run `npm run lint`, `npm run test`, and `npm run build` before redeploying. |

## Rollback Procedure

1. Identify the last known good commit or hosting-platform deployment.
2. Redeploy that revision using the same production env vars.
3. Re-run smoke checks for `/`, `/collections`, one known destination page, one known hotel page, and `/studio` if Studio access matters.
4. Confirm Mapbox rendering and Sanity-backed content are healthy before closing the incident.

## Alerting and Escalation

- No repository-defined alerting or on-call configuration is present.
- Suggested minimum policy: alert on repeated non-200 responses for `/` and repeated Sanity fetch failures during smoke checks.
- Escalate deployment and env incidents to the project maintainer with the failing route, commit SHA, and env vars changed.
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
