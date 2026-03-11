import { toGeoJSON } from './geo';
import type {
    Destination,
    GeoFeature,
    GeoFeatureCollection,
    MapFilterTag,
    Place,
} from './types';

const NATURE_KEYWORDS = [
    'nature',
    'mountain',
    'forest',
    'beach',
    'coast',
    'island',
    'lake',
    'river',
    'park',
    'trail',
    'hike',
];

function toFeatureCollection(features: GeoFeature[]): GeoFeatureCollection {
    return {
        type: 'FeatureCollection',
        features,
    };
}

function hasValidCoordinates(
    coordinates: Place['coordinates'],
): coordinates is { lat: number; lng: number } {
    return (
        coordinates !== null &&
        coordinates !== undefined &&
        Number.isFinite(coordinates.lat) &&
        Number.isFinite(coordinates.lng)
    );
}

function hasNatureSignal(value: string | null | undefined): boolean {
    if (!value) {
        return false;
    }

    const normalized = value.toLowerCase();
    return NATURE_KEYWORDS.some((keyword) => normalized.includes(keyword));
}

function normalizeSlug(value: string): string {
    const normalized = value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

    return normalized.length > 0 ? normalized : value.toLowerCase();
}

function resolvePlaceSlug(place: Place): string {
    if (typeof place.slug === 'string') {
        const trimmed = place.slug.trim();
        if (trimmed.length > 0) {
            return trimmed.toLowerCase();
        }
    }

    const currentSlug =
        typeof place.slug === 'object' && place.slug !== null ? place.slug.current : null;
    if (typeof currentSlug === 'string') {
        const trimmed = currentSlug.trim();
        if (trimmed.length > 0) {
            return trimmed.toLowerCase();
        }
    }

    return normalizeSlug(place.title);
}

function uniqueTags(tags: MapFilterTag[]): MapFilterTag[] {
    return Array.from(new Set(tags));
}

/**
 * Derives map filter tags from place metadata and optional destination context.
 */
export function deriveFilterTags(
    place: Place,
    destination?: Destination,
): MapFilterTag[] {
    const tags: MapFilterTag[] = [];

    if (place.type === 'HOTEL') {
        tags.push('design-hotel', 'stay');
    }

    if (place.type === 'RESTAURANT') {
        tags.push('food');
    }

    if (place.type === 'CURATED_CORNER') {
        tags.push('culture');
    }

    if (place.type === 'EXPERIENCE') {
        tags.push('culture');

        if (
            hasNatureSignal(place.title) ||
            hasNatureSignal(destination?.vibeSummary)
        ) {
            tags.push('nature');
        }
    }

    return uniqueTags(tags);
}

/**
 * Builds a destination-level GeoJSON collection used by the clustered map layer.
 */
export function buildDestinationGeoJSON(
    destinations: Destination[],
): GeoFeatureCollection {
    return toGeoJSON(destinations);
}

/**
 * Builds place-level GeoJSON features and enriches each point with destination
 * metadata required for drill-down navigation and filter chips.
 */
export function buildPlaceGeoJSON(
    places: Place[],
    destinationsById: Map<string, Destination>,
): GeoFeatureCollection {
    const features: GeoFeature[] = places.flatMap((place) => {
        if (!hasValidCoordinates(place.coordinates)) {
            return [];
        }

        const destinationRef = place.destination?._ref;
        if (!destinationRef) {
            return [];
        }

        const destination = destinationsById.get(destinationRef);
        if (!destination) {
            return [];
        }

        const destinationSlug =
            typeof destination.slug === 'string'
                ? destination.slug.trim().toLowerCase()
                : destination.slug?.current?.trim().toLowerCase();

        if (!destinationSlug) {
            return [];
        }

        return [
            {
                type: 'Feature',
                geometry: {
                    type: 'Point',
                    coordinates: [
                        place.coordinates.lng,
                        place.coordinates.lat,
                    ] as [number, number],
                },
                properties: {
                    id: place._id,
                    name: place.title,
                    slug: resolvePlaceSlug(place),
                    kind: 'place',
                    country: destination.country,
                    type: place.type,
                    placeType: place.type,
                    destinationRef,
                    destinationSlug,
                    destinationName: destination.name,
                    filterTags: deriveFilterTags(place, destination),
                },
            },
        ];
    });

    return toFeatureCollection(features);
}
