// ------------------------------------------------------------------
// Shared TypeScript types for the Aesthetic Atlas
// ------------------------------------------------------------------

/** Sanity Destination document (partial projection) */
export interface Destination {
    _id: string;
    name: string;
    country: string;
    coordinates: Coordinates | null;
    slug: DestinationSlug;
    coverImageUrl?: string | null;
    vibeSummary?: string | null;
}

/** Sanity Place document (partial projection) */
export interface Place {
    _id: string;
    title: string;
    type: 'HOTEL' | 'RESTAURANT' | 'EXPERIENCE' | 'CURATED_CORNER';
    coordinates: Coordinates | null;
    destination?: { _ref: string };
    slug?: DestinationSlug;
}

export type MapFeatureKind = 'destination' | 'place';

export type MapFilterTag =
    | 'design-hotel'
    | 'nature'
    | 'food'
    | 'culture'
    | 'stay';

export interface PlaceSummary {
    _id: string;
    title: string;
    type: Place['type'];
}

export interface CuratedCorner {
    _key?: string;
    title: string;
    description?: string | null;
    imageUrl?: string | null;
    imageAlt?: string | null;
}

export interface DestinationDossier {
    _id: string;
    name: string;
    country: string;
    slug: string;
    tagline?: string | null;
    vibeSummary?: string | null;
    bestSeason?: string | null;
    heroImageUrl?: string | null;
    heroImageAlt?: string | null;
    curatedCorners: CuratedCorner[];
    places: PlaceSummary[];
}

export interface Coordinates {
    lat?: number | null;
    lng?: number | null;
}

export type DestinationSlug = string | { current?: string | null } | null;

// ------------------------------------------------------------------
// GeoJSON helpers (RFC 7946 subset)
// ------------------------------------------------------------------

export interface GeoFeatureProperties {
    id: string;
    name: string;
    slug: string;
    kind?: MapFeatureKind;
    country?: string;
    type?: string;
    placeType?: Place['type'];
    destinationRef?: string;
    destinationSlug?: string;
    destinationName?: string;
    coverImageUrl?: string;
    vibeSummary?: string;
    filterTags?: MapFilterTag[];
}

export interface GeoFeature {
    type: 'Feature';
    geometry: {
        type: 'Point';
        coordinates: [number, number]; // [lng, lat]
    };
    properties: GeoFeatureProperties;
}

export interface GeoFeatureCollection {
    type: 'FeatureCollection';
    features: GeoFeature[];
}
