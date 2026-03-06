// ------------------------------------------------------------------
// Shared TypeScript types for the Aesthetic Atlas
// ------------------------------------------------------------------

import type { PortableTextBlock } from 'sanity';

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

type MapFeatureKind = 'destination' | 'place';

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
    slug?: string | null;
    coverImageUrl?: string | null;
    priceTier?: number | null;
}

export type HotelWorthItIndex = 'yes' | 'maybe' | 'no';
export type HotelWorthItIndexInput = HotelWorthItIndex | boolean;

export interface HotelScoreDimensions {
    design: number;
    service: number;
    location: number;
    food: number;
    value: number;
    amenities: number;
    vibe: number;
    sleepQuality: number;
}

export interface HotelScorecard {
    dimensions: HotelScoreDimensions;
    pros: string[];
    cons: string[];
    worthItIndex: HotelWorthItIndexInput;
    verdict: string;
}

export interface HotelGalleryImage {
    _key?: string;
    url: string;
}

export interface HotelDestinationReference {
    name: string;
    slug: string;
    country: string;
}

export interface HotelDetail {
    _id: string;
    title: string;
    slug: string;
    type: 'HOTEL';
    coverImageUrl?: string | null;
    gallery: HotelGalleryImage[];
    description?: PortableTextBlock[] | null;
    priceTier?: number | null;
    stayDateLabel?: string | null;
    destination?: HotelDestinationReference | null;
    scorecard?: HotelScorecard | null;
}

export type CollectionMediaType = 'image' | 'muxVideo';

export interface CollectionMedia {
    _key?: string;
    mediaType: CollectionMediaType;
    imageUrl?: string | null;
    muxPlaybackId?: string | null;
    posterImageUrl?: string | null;
    alt?: string | null;
    caption?: string | null;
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
    overview?: PortableTextBlock[] | null;
    curatedCorners: CuratedCorner[];
    places: PlaceSummary[];
}

/** Sanity Collection document */
export interface Collection {
    _id: string;
    title: string;
    slug: string;
    description: string;
    coverImageUrl?: string | null;
    mediaGallery?: CollectionMedia[] | null;
    places: PlaceSummary[];
}

/** Sanity Collection listing projection */
export interface CollectionSummary {
    _id: string;
    title: string;
    slug: string;
    description: string;
    coverImageUrl?: string | null;
    placeCount: number;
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
