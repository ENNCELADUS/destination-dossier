import type { GeoFeatureCollection, MapFilterTag } from './types';

export const FILTER_TAG_LABELS: Record<MapFilterTag, string> = {
    'design-hotel': 'Hotel',
    nature: 'Nature',
    food: 'Food',
    culture: 'Culture',
    stay: 'Stay',
};

interface PlaceFilterOptions {
    countries: string[];
    tags: MapFilterTag[];
    selectedDestinationSlug?: string | null;
}

function normalize(value: string): string {
    return value.trim().toLowerCase();
}

function toNormalizedSet(values: string[]): Set<string> {
    return new Set(values.map(normalize).filter(Boolean));
}

function cloneCollection(features: GeoFeatureCollection['features']): GeoFeatureCollection {
    return {
        type: 'FeatureCollection',
        features,
    };
}

/**
 * Returns a sorted, de-duplicated country list from destination features.
 */
export function getAvailableCountries(
    destinations: GeoFeatureCollection,
): string[] {
    const countries = new Set<string>();

    for (const feature of destinations.features) {
        const country = feature.properties.country;
        if (typeof country === 'string' && country.trim().length > 0) {
            countries.add(country.trim());
        }
    }

    return Array.from(countries).sort((a, b) => a.localeCompare(b));
}

/**
 * Filters destination points by selected country names (case-insensitive).
 */
export function filterDestinations(
    destinations: GeoFeatureCollection,
    countries: string[],
): GeoFeatureCollection {
    const selectedCountries = toNormalizedSet(countries);

    if (selectedCountries.size === 0) {
        return cloneCollection(destinations.features);
    }

    const features = destinations.features.filter((feature) => {
        const country = feature.properties.country;
        if (!country) {
            return false;
        }

        return selectedCountries.has(normalize(country));
    });

    return cloneCollection(features);
}

/**
 * Filters place points by country, selected destination slug, and selected tags.
 * Tag filtering uses OR semantics across selected tags.
 */
export function filterPlaces(
    places: GeoFeatureCollection,
    options: PlaceFilterOptions,
): GeoFeatureCollection {
    const selectedCountries = toNormalizedSet(options.countries);
    const selectedTags = new Set(options.tags);
    const selectedDestinationSlug = options.selectedDestinationSlug
        ? normalize(options.selectedDestinationSlug)
        : null;

    const features = places.features.filter((feature) => {
        const country = feature.properties.country;
        if (selectedCountries.size > 0) {
            if (!country || !selectedCountries.has(normalize(country))) {
                return false;
            }
        }

        if (selectedDestinationSlug) {
            const destinationSlug = feature.properties.destinationSlug;
            if (!destinationSlug || normalize(destinationSlug) !== selectedDestinationSlug) {
                return false;
            }
        }

        if (selectedTags.size > 0) {
            const tags = feature.properties.filterTags ?? [];
            return tags.some((tag) => selectedTags.has(tag));
        }

        return true;
    });

    return cloneCollection(features);
}
