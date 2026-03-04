// ------------------------------------------------------------------
// GeoJSON conversion utility
// ------------------------------------------------------------------
import type {
    Coordinates,
    Destination,
    DestinationSlug,
    GeoFeature,
    GeoFeatureCollection,
} from './types';

function hasValidCoordinates(
    coordinates: Coordinates | null | undefined,
): coordinates is { lat: number; lng: number } {
    return (
        coordinates !== null &&
        coordinates !== undefined &&
        Number.isFinite(coordinates.lat) &&
        Number.isFinite(coordinates.lng)
    );
}

function normalizeSlug(slug: DestinationSlug): string | null {
    if (typeof slug === 'string') {
        const trimmed = slug.trim();
        return trimmed.length > 0 ? trimmed : null;
    }

    if (slug && typeof slug.current === 'string') {
        const trimmed = slug.current.trim();
        return trimmed.length > 0 ? trimmed : null;
    }

    return null;
}

/**
 * Convert an array of Sanity Destination documents into a GeoJSON
 * FeatureCollection suitable for Mapbox source layers.
 *
 * Destinations without valid coordinates are silently skipped.
 */
export function toGeoJSON(destinations: Destination[]): GeoFeatureCollection {
    const features: GeoFeature[] = destinations.flatMap((destination) => {
        const slug = normalizeSlug(destination.slug);

        if (!hasValidCoordinates(destination.coordinates) || !slug) {
            return [];
        }

        return [
            {
                type: 'Feature' as const,
                geometry: {
                    type: 'Point' as const,
                    coordinates: [
                        destination.coordinates.lng,
                        destination.coordinates.lat,
                    ] as [number, number],
                },
                properties: {
                    id: destination._id,
                    name: destination.name,
                    slug,
                    kind: 'destination',
                    country: destination.country,
                    ...(destination.coverImageUrl
                        ? { coverImageUrl: destination.coverImageUrl }
                        : {}),
                    ...(destination.vibeSummary
                        ? { vibeSummary: destination.vibeSummary }
                        : {}),
                },
            },
        ];
    });

    return {
        type: 'FeatureCollection',
        features,
    };
}
