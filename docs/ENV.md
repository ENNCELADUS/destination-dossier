# Environment Variables

This document captures runtime environment variables detected from repository source-of-truth files.

<!-- AUTO-GENERATED:START env-vars .env.local+process.env -->
## Source of Truth
- `.env.example` / `.env.template` / `.env.sample`: not present
- `.env.local`: present (used only to discover variable names)
- Runtime usage: extracted from `process.env.*` references in source files

## Variables

| Variable | Required | Description | Format / Valid Values | Example |
|----------|----------|-------------|------------------------|---------|
| `NEXT_PUBLIC_MAPBOX_TOKEN` | Yes | Public Mapbox token used by the client map component (`react-map-gl`). | Mapbox public access token, usually starts with `pk.` | `pk.abcdefghijklmnopqrstuvwxyz` |
| `NEXT_PUBLIC_MAPBOX_STYLE_URL` | No (defaults to `mapbox://styles/mapbox/dark-v11`) | Optional custom Mapbox Studio style URL for the interactive map base layer. | Mapbox style URL (`mapbox://styles/<owner>/<style-id>`) | `mapbox://styles/your-team/cm12abcde000f01qzxyz12345` |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Yes | Sanity project identifier used by client and Sanity Studio config. | Lowercase alphanumeric project ID from Sanity | `myproject123` |
| `NEXT_PUBLIC_SANITY_DATASET` | No (defaults to `production`) | Sanity dataset name for content queries and Studio CLI. | Sanity dataset slug (e.g., `production`, `staging`) | `production` |
| `NEXT_PUBLIC_SANITY_API_VERSION` | No (defaults to `2024-03-04`) | API version passed to Sanity client. | Date string in `YYYY-MM-DD` format | `2024-03-04` |
| `NODE_ENV` | No (framework-managed) | Controls production behavior such as Sanity CDN usage. | `development`, `test`, `production` | `production` |

## Notes
- `NEXT_PUBLIC_*` variables are embedded into client bundles by Next.js and must not contain private secrets.
- If `NEXT_PUBLIC_SANITY_PROJECT_ID` is missing, fallback values in code may still compile but data fetching will not work correctly.
- Local runtime JSON artifacts under `src/content/destinations/*.destination.json` do not require environment variables; they are bundled at build time.
<!-- AUTO-GENERATED:END env-vars .env.local+process.env -->
