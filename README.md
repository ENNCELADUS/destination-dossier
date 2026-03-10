# Destination Dossier

Next.js app for destination dossiers with Sanity as the primary content source and local JSON runtime artifacts as fallback content.

## Features
- Interactive map exploration
- Magazine-style editorial city guides
- Structured data-driven hotel evaluations

## Prerequisites
- Node.js (v20 or v22 recommended for Tailwind CSS v4 compatibility)
- npm
- Mapbox API Token
- Sanity Project ID

## Quick Start

### 1) Install dependencies

```bash
npm ci
```

### 2) Configure environment

Create `.env.local` with the required values (see `ENV.md` for more details):

```bash
NEXT_PUBLIC_MAPBOX_TOKEN=pk.your_mapbox_token
NEXT_PUBLIC_SANITY_PROJECT_ID=your_sanity_project_id
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2024-03-04
```

### 3) Run the website

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful routes:
- `/` (map homepage)
- `/destinations/changsha` (example dossier route)

### 4) Verify locally

```bash
npm run lint
npm run test
```

## Content Management (Sanity)

Sanity is the primary source of truth for destination and place content.

### Prerequisites

- Set env vars in `.env.local` (project + dataset), see `ENV.md` (line 17).
- Login once: `npx sanity login`
- Start Studio: `npx sanity dev`
- Then open the URL it prints (usually `http://localhost:3333/studio`).

### Create/Edit a Destination

1. In Studio, open **Destination** document type.
2. Click **Create new** (or open an existing doc to edit).
3. Fill required fields:
   - `name`
   - `country`
   - `coordinates.lat` / `coordinates.lng`
   - `slug`
4. Optional fields:
   - `heroImage` (if set, `heroImageAlt` is required)
   - `tagline`, `vibeSummary`, `bestSeason`
   - `curatedCorners[]` items (`title` required)
5. Click **Publish**.

*(Schema reference: `destination.ts`)*

### Create/Edit a Place

1. In Studio, open **Place** document type.
2. Create new or edit existing.
3. Fill required fields:
   - `title`
   - `type` (HOTEL / RESTAURANT / EXPERIENCE / CURATED_CORNER)
   - `destination` (reference to a destination doc)
   - `coordinates.lat` / `coordinates.lng`
4. If `type = HOTEL`, also required:
   - `priceTier` (1-5)
   - `scorecard` (Hotel Scorecard object)
5. Click **Publish**.

*(Schema reference: `place.ts`, `hotelScorecard.ts`)*

#### Hotel Scorecard format (HOTEL only)

- **dimensions**: design/service/location/food/value/amenities/view/sleepQuality (all 1-10, decimals allowed such as `8.5`)
- **pros[]**, **cons[]**
- **worthItIndex** (boolean)
- **verdict** (text)

### Verify in app

1. Run app: `npm run dev`
2. Check destination page: `http://localhost:3000/destinations/<slug>`
3. Check map pin appears on `/` (needs valid destination/place coordinates).

## Add New Runtime Artifacts (Fallback Destination JSON)

Use runtime artifacts only for fallback destination content.

1. Add a file under `src/content/destinations/` named like:
   - `my-city.destination.json`
2. Include required fields:
   - `_id`, `name`, `country`, `coordinates.lat`, `coordinates.lng`, `slug`
3. Register the artifact in `src/lib/runtime-content.ts`:
   - import the JSON file
   - add it to `runtimeDestinationArtifacts`
4. Validate:
   - `npm run test`
   - `npm run lint`
5. Smoke check in browser:
   - `/destinations/<slug>`
   - `/` map pin appears for the artifact coordinates

Example artifact shape:

```json
{
  "_id": "destination-kyoto",
  "_type": "destination",
  "name": "Kyoto",
  "country": "Japan",
  "coordinates": { "lat": 35.0116, "lng": 135.7681 },
  "slug": { "_type": "slug", "current": "kyoto" },
  "tagline": "A short editorial tagline.",
  "vibeSummary": "A short vibe summary.",
  "bestSeason": "Spring and autumn."
}
```
