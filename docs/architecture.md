# Architecture Design Report: Curated Coordinates / The Aesthetic Atlas

Based on the product vision and the planner's handoff, the following is the architectural design for "Curated Coordinates" (also referred to as "The Aesthetic Atlas"). The system is designed to deliver a highly visual, performant, and immersive editorial experience while maintaining a structured, easily manageable backend for content.

## 1. Technology Stack

To achieve the required high aesthetic value, interactive map exploration, and editorial layouts, we will use a decoupled, Jamstack-inspired architecture.

*   **Frontend Framework**: **Next.js (App Router)**
    *   *Rationale*: Provides React Server Components (RSC) for optimal initial load performance, excellent SEO capabilities (crucial for editorial content), and seamless API route integration.
*   **Styling & Animation**: **Tailwind CSS + Framer Motion**
    *   *Rationale*: Tailwind allows for rapid implementation of bespoke magazine layouts. Framer Motion will power the smooth page transitions, scroll-triggered animations, and interactive map sidebar transitions required for a premium feel.
*   **Mapping Engine**: **Mapbox GL JS + react-map-gl**
    *   *Rationale*: Mapbox offers the deepest customization for map aesthetics (via Mapbox Studio) and handles high-performance WebGL rendering of clustered points and custom map layers.
*   **Data Visualization**: **visx (by Airbnb)**
    *   *Rationale*: For the 8-dimension Hotel Scorecard radar chart. While `recharts` is easier, `visx` offers the low-level D3 primitives needed to perfectly match the highly customized, aesthetic branding of the product without the overhead of bringing in raw D3.
*   **Content Management & Database**: **Sanity.io (Headless CMS)**
    *   *Rationale*: Sanity treats content as data. Its Portable Text specification is perfect for building rich, mixed-media editorial articles. It provides real-time collaboration and a customizable studio for the editors.
*   **Media Management**: **Sanity Image Pipeline + Mux (for video)**
    *   *Rationale*: Offloads the heavy lifting of image cropping, format conversion (WebP/AVIF), and CDN delivery.
*   **Hosting & Deployment**: **Vercel**
    *   *Rationale*: First-class Next.js support, edge caching, and seamless CI/CD.

## 2. Key Architectural Decisions

### Content Management Strategy
**Decision**: Headless CMS (Sanity.io).
A custom CMS/Database (e.g., PostgreSQL + custom dashboard) would require significant engineering effort just to build rich-text editing and media uploading. Since the core product is an editorial publication and travel journal, a Headless CMS is the industry standard. Sanity allows us to define strict schemas (e.g., the 8 dimensions of the hotel scorecard) while providing a flexible rich-text editor (Portable Text) for the "Destination Dossier" magazine layouts.

### Runtime Content Fallback (JSON Artifacts)
**Decision**: Hybrid runtime source with Sanity-first reads and local JSON fallback.
To keep pages resilient when Sanity content is missing or unavailable in local/dev environments, destination artifacts can be imported from local JSON files.

Technical flow:
*   Runtime artifacts live in `src/content/destinations/*.destination.json`.
*   `src/lib/runtime-content.ts` imports those JSON modules and normalizes them to app-facing `Destination` / `DestinationDossier` shapes.
*   `src/app/destinations/[slug]/page.tsx` fetches from Sanity first, then falls back to `getRuntimeDestinationBySlug(slug)`.
*   `src/app/page.tsx` merges runtime destinations with Sanity destinations for map pins, keyed by slug, with Sanity taking precedence on conflicts.

Scope note:
*   `contexts/` remains non-runtime working notes and should not be imported by the application.

### Media Handling for High-Res Images
**Decision**: Edge CDN + Dynamic Optimization + Blur-up Placeholders.
High-resolution photography is the core of "The Aesthetic Atlas".
*   **Storage & Delivery**: Images will be stored in Sanity's CDN.
*   **Frontend Rendering**: We will use Next.js `next/image` component configured with Sanity's image loader. This ensures images are served in modern formats (AVIF/WebP) and correctly sized for the user's viewport.
*   **Perceived Performance**: We will generate low-quality image placeholders (LQIP) at build/request time to display a blurred version of the image while the high-res version loads, preventing layout shifts and improving the aesthetic loading experience.

### Map Design
**Decision**: Custom Mapbox Studio Style + GeoJSON source layers.
*   **Aesthetics**: The map will use a custom style created in Mapbox Studio to strip away default POIs and match the brand's typography and color palette (e.g., muted monochromatic base with highly visible, branded pins).
*   **Performance**: Data will be fed to the map as a GeoJSON source. Mapbox's built-in clustering will handle dense areas (e.g., multiple saved places in Paris) by grouping them until the user zooms in.

## 3. Data Models (Schema Design)

The data model is structured around highly relational content, optimized for a document-based NoSQL structure like Sanity.

```typescript
// Core Types

interface Destination {
  _id: string;
  name: string; // e.g., "Kyoto"
  country: string;
  coordinates: { lat: number; lng: number };
  heroImage: ImageAsset;
  overview: PortableText; // Editorial content
  places: Reference<Place>[]; // Hotels, Cafes, etc.
  slug: string;
}

interface Place {
  _id: string;
  title: string; // e.g., "Aman Kyoto"
  type: 'HOTEL' | 'RESTAURANT' | 'EXPERIENCE' | 'CURATED_CORNER';
  destination: Reference<Destination>;
  coordinates: { lat: number; lng: number };
  gallery: ImageAsset[];
  description: PortableText;
  scorecard?: HotelScorecard; // Only present if type === 'HOTEL'
  priceTier: 1 | 2 | 3 | 4 | 5;
  stayDateLabel: string; // e.g. "April 2025"
}

interface HotelScorecard {
  dimensions: {
    design: number; // 1-10, decimals allowed
    service: number;
    location: number;
    food: number;
    value: number;
    amenities: number;
    view: number;
    sleepQuality: number;
  };
  pros: string[];
  cons: string[];
  worthItIndex: 'yes' | 'maybe' | 'no';
  verdict: string;
}

interface Collection {
  _id: string;
  title: string; // e.g., "Minimalist Retreats"
  description: string;
  curatedPlaces: Reference<Place>[];
  coverImage: ImageAsset;
}
```

## 4. Architecture Diagram

```mermaid
graph TD
    Client[Web Browser / User]

    subgraph Vercel Edge Network
        Next[Next.js App Router]
        API[Next.js API Routes]
    end

    subgraph Third-Party Services
        Mapbox[Mapbox Vector Tiles]
        SanityCDN[Sanity Image CDN]
    end

    subgraph Content Layer
        Sanity[Sanity.io Headless CMS]
        Mux[Mux Video Processing]
    end

    Client <-->|Interactions & Page Loads| Next
    Client <-->|Map Tiles| Mapbox
    Client <-->|Optimized Images| SanityCDN

    Next <-->|GROQ Queries| Sanity
    Next <-->|Server Actions| API
    Sanity -->|Triggers Webhooks| Next
    Sanity <-->|Video Uploads| Mux
```
