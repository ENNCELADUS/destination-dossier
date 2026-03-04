# Implementation Roadmap: Curated Coordinates (The Aesthetic Atlas)

## Overview
This roadmap outlines the phased implementation plan for **"Curated Coordinates" (The Aesthetic Atlas)**. The project is a highly visual digital travel journal featuring an interactive map, editorial-style city guides, and structured data-driven hotel evaluations. The architecture utilizes a Jamstack approach with Next.js (App Router), Tailwind CSS, Framer Motion, Mapbox GL JS, visx, and Sanity CMS.

---

## Phase 1: Foundation & Infrastructure
**Goal:** Set up the core technical stack, CMS schemas, and base frontend architecture.
**Estimated Complexity:** Medium
**Stage Status:** `In progress`

### Key Deliverables
- [x] **Next.js Initialization:** Set up Next.js 15 (App Router) with Tailwind CSS v4 and Framer Motion.
- [x] **Sanity CMS Setup:**
  - [x] Initialize Sanity project and configure `sanity.config.ts`.
  - [x] Define core schemas: `Destination`, `Place`, `HotelScorecard`, and `Collection`.
  - [x] Implement GROQ query utility functions in `src/sanity/client.ts`.
- [x] **Typography & Design System:** Implement the "Aesthetic Atlas" minimalist design language (fonts, colors, spacing).

### Dependencies
- Node.js v20/v22 (required for Tailwind v4).
- Sanity API keys and Mapbox access token configured in `.env.local`.

### Risks & Mitigations
- **Risk:** Mismatch between frontend types and Sanity schemas.
  - *Mitigation:* Use strict TypeScript interfaces for all data models and auto-generate types from Sanity schemas if possible.

---

## Phase 2: The Interactive Map (Core Navigation)
**Goal:** Build the immersive, full-screen interactive map that serves as the homepage and primary navigation interface.
**Estimated Complexity:** High
**Stage Status:** `In progress`

### Key Deliverables
- [x] **Mapbox Integration:** Integrate `mapbox-gl` and `react-map-gl`.
- [x] **Custom Styling:** Apply the custom Mapbox Studio style (minimalist, aesthetic base map).
- [ ] **Data Layer (GeoJSON):** Fetch `Place` and `Destination` coordinates from Sanity and render them as clustered pins on the map.
- [ ] **Interactive Overlays:**
  - [ ] Implement hover states (e.g., hovering over a city reveals its cover image and vibe summary).
  - [ ] Implement zoom-in/drill-down logic (Country -> City -> Specific Place).
  - [x] Implement click-through navigation from unclustered map points to `/destinations/[slug]`.
- [ ] **Sidebar Filters:** Build the filtering system (e.g., "Design Hotel", "Nature") to dynamically update map pins.

### Dependencies
- Phase 1 (Data models must exist in Sanity to populate the map).

### Risks & Mitigations
- **Risk:** Performance bottlenecks with too many map pins or heavy images on hover.
  - *Mitigation:* Rely on Mapbox clustering and Next.js `next/image` with LQIP (blur-up placeholders) for fast perceived loading.

---

## Phase 3: Editorial Content (Destination Dossier & Collections)
**Goal:** Develop the magazine-style layout for cities and thematic curations.
**Estimated Complexity:** Medium
**Stage Status:** `In progress`

### Key Deliverables
- [ ] **Destination Dossier Page:**
  - [x] Implement the Hero Section (full-screen image/video with typography).
  - [ ] Render Portable Text from Sanity for the editorial content (Vibe & Season, Curated Corners).
  - [ ] Build the "Where to Stay" grid/carousel linking to specific hotels.
- [ ] **The Collections Page:**
  - [ ] Create thematic lists (e.g., "Minimalist Retreats", "Top Breakfasts").
  - [ ] Implement rich media galleries utilizing Mux for videos and Sanity Image CDN.

### Dependencies
- Phase 1 (Frontend architecture and Sanity Portable Text components).

### Risks & Mitigations
- **Risk:** Layout shifts and slow loading of high-resolution assets.
  - *Mitigation:* Strict implementation of Edge CDN caching, dynamic image optimization, and Framer Motion for smooth visual transitions during load.

---

## Phase 4: Structured Data (The Hotel Scorecard)
**Goal:** Implement the hard-core, data-driven hotel evaluation component with custom data visualizations.
**Estimated Complexity:** High
**Stage Status:** `Not started`

### Key Deliverables
- [ ] **The Glance Component:** Render basic hotel data (price tier, dates, quick summary).
- [ ] **Radar Chart Implementation:** Use `visx` to build a highly customized, branded 8-dimension radar chart (Design, Service, Location, Food, Value, Amenities, Vibe, Sleep Quality).
- [ ] **The Breakdown:** Display the "Pros & Cons" (红黑榜) and the detailed Photo Gallery.
- [ ] **"Worth it?" Index:** Prominently display the final verdict (Yes/No/Maybe) as a strong personal recommendation indicator.

### Dependencies
- Phase 1 (HotelScorecard schema) and Phase 3 (UI consistency).

### Risks & Mitigations
- **Risk:** The `visx` radar chart failing to perfectly match the strict aesthetic guidelines or becoming unresponsive on mobile.
  - *Mitigation:* Allocate dedicated time for prototyping the SVG/D3 primitives in `visx` before hooking up live data; build mobile-first responsive SVG wrappers.

---

## Phase 5: Polish, Performance & Launch
**Goal:** Finalize animations, ensure accessibility, and prepare for production deployment.
**Estimated Complexity:** Low to Medium
**Stage Status:** `Not started`

### Key Deliverables
- [ ] **Animation Refinement:** Fine-tune page transitions, scroll animations, and map fly-to effects using Framer Motion.
- [ ] **SEO & Metadata:** Implement dynamic Next.js metadata generation for all destinations and places.
- [ ] **Performance Auditing:** Ensure Lighthouse scores are optimal, particularly for Largest Contentful Paint (LCP).
- [ ] **Vercel Deployment:** Set up production CI/CD pipeline on Vercel.

### Dependencies
- Phases 1-4 must be complete.

### Risks & Mitigations
- **Risk:** Build failures on Vercel due to Node version conflicts with Tailwind v4.
  - *Mitigation:* Explicitly define the Node.js version (v20 or v22) in `package.json` and Vercel project settings.
