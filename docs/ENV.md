# Environment Variables

This document captures runtime environment variables detected from repository source-of-truth files.

<!-- AUTO-GENERATED:START env-vars source-scan -->
## Source of Truth
- `.env.example` / `.env.template` / `.env.sample`: not present
- Env resolution and defaults: `src/sanity/env-config.ts`, `src/sanity/client.ts`, `src/lib/metadata.ts`, `src/components/map/AtlasMap.tsx`
- Sanity Studio and CLI loading: `src/sanity/env-file.ts`, `sanity.config.ts`, `sanity.cli.ts`

## Variables

| Variable                         | Required | Description                                                                             | Format / Valid Values                              | Example                                               |
| -------------------------------- | -------- | --------------------------------------------------------------------------------------- | -------------------------------------------------- | ----------------------------------------------------- |
| `NEXT_PUBLIC_MAPBOX_STYLE_URL`   | No       | Optional Mapbox Studio style URL for the atlas basemap.                                 | `mapbox://styles/<owner>/<style-id>`               | `mapbox://styles/your-team/cm12abcde000f01qzxyz12345` |
| `NEXT_PUBLIC_MAPBOX_TOKEN`       | Yes      | Public Mapbox access token consumed by the interactive atlas map.                       | Mapbox public token, typically prefixed with `pk.` | `pk.abcdefghijklmnopqrstuvwxyz`                       |
| `NEXT_PUBLIC_SANITY_API_VERSION` | No       | Sanity API version passed to the Next.js client.                                        | `YYYY-MM-DD` date string                           | `2024-03-04`                                          |
| `NEXT_PUBLIC_SANITY_DATASET`     | No       | Sanity dataset for public content queries.                                              | Sanity dataset slug                                | `production`                                          |
| `NEXT_PUBLIC_SANITY_PROJECT_ID`  | Yes      | Sanity project ID used by the public Next.js site for content fetches.                  | Lowercase Sanity project ID                        | `8jd1hl5u`                                            |
| `NEXT_PUBLIC_SITE_URL`           | No       | Preferred canonical site URL used for metadata generation.                              | Absolute URL or hostname                           | `https://destination-dossier.vercel.app`              |
| `NODE_ENV`                       | No       | Framework-managed runtime mode used to toggle production CDN behavior.                  | `development`, `test`, or `production`             | `production`                                          |
| `SANITY_DATASET`                 | No       | Optional fallback dataset alias for Studio and CLI config.                              | Sanity dataset slug                                | `production`                                          |
| `SANITY_PROJECT_ID`              | No       | Optional fallback Sanity project ID alias resolved by Studio and CLI config.            | Lowercase Sanity project ID                        | `8jd1hl5u`                                            |
| `SANITY_STUDIO_DATASET`          | No       | Optional Sanity Studio-specific dataset alias.                                          | Sanity dataset slug                                | `production`                                          |
| `SANITY_STUDIO_PROJECT_ID`       | No       | Optional Sanity Studio-specific alias for the project ID used by Studio and CLI config. | Lowercase Sanity project ID                        | `8jd1hl5u`                                            |
| `VERCEL_PROJECT_PRODUCTION_URL`  | No       | Vercel-provided production hostname fallback for canonical metadata URLs.               | Hostname or absolute URL                           | `destination-dossier.vercel.app`                      |

## Notes
- `NEXT_PUBLIC_*` variables are exposed to the browser and must never contain secrets.
- `NEXT_PUBLIC_SANITY_PROJECT_ID` is required for public site content fetching. `SANITY_STUDIO_PROJECT_ID` and `SANITY_PROJECT_ID` are Studio/CLI aliases, not browser substitutes.
- Dataset aliases fall back in this order: `SANITY_STUDIO_DATASET`, `NEXT_PUBLIC_SANITY_DATASET`, `SANITY_DATASET`, then `production`.
- `NEXT_PUBLIC_SITE_URL` wins for canonical metadata URLs, then `VERCEL_PROJECT_PRODUCTION_URL`, then the hardcoded production default.
<!-- AUTO-GENERATED:END env-vars source-scan -->
