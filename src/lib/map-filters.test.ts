import { describe, expect, it } from 'vitest';
import {
    filterDestinations,
    filterPlaces,
    getAvailableCountries,
} from './map-filters';
import type { GeoFeatureCollection } from './types';

const destinations: GeoFeatureCollection = {
    type: 'FeatureCollection',
    features: [
        {
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [135.7681, 35.0116] },
            properties: {
                id: 'dest-1',
                kind: 'destination',
                name: 'Kyoto',
                slug: 'kyoto',
                country: 'Japan',
            },
        },
        {
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [2.3522, 48.8566] },
            properties: {
                id: 'dest-2',
                kind: 'destination',
                name: 'Paris',
                slug: 'paris',
                country: 'France',
            },
        },
    ],
};

const places: GeoFeatureCollection = {
    type: 'FeatureCollection',
    features: [
        {
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [135.77, 35.01] },
            properties: {
                id: 'place-1',
                kind: 'place',
                name: 'Aman Kyoto',
                slug: 'aman-kyoto',
                country: 'Japan',
                destinationSlug: 'kyoto',
                filterTags: ['design-hotel', 'stay'],
            },
        },
        {
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [2.35, 48.85] },
            properties: {
                id: 'place-2',
                kind: 'place',
                name: 'Paris Bistro',
                slug: 'paris-bistro',
                country: 'France',
                destinationSlug: 'paris',
                filterTags: ['food'],
            },
        },
    ],
};

describe('map-filters', () => {
    it('returns sorted unique countries', () => {
        expect(getAvailableCountries(destinations)).toEqual(['France', 'Japan']);
    });

    it('filters destinations by selected countries', () => {
        const filtered = filterDestinations(destinations, ['Japan']);

        expect(filtered.features).toHaveLength(1);
        expect(filtered.features[0].properties.slug).toBe('kyoto');
    });

    it('filters places by selected destination and country', () => {
        const filtered = filterPlaces(places, {
            countries: ['Japan'],
            tags: [],
            selectedDestinationSlug: 'kyoto',
        });

        expect(filtered.features).toHaveLength(1);
        expect(filtered.features[0].properties.id).toBe('place-1');
    });

    it('applies OR logic for multi-select tags', () => {
        const filtered = filterPlaces(places, {
            countries: [],
            tags: ['food', 'design-hotel'],
            selectedDestinationSlug: null,
        });

        expect(filtered.features).toHaveLength(2);
    });

    it('returns empty when selected destination has no matching tag results', () => {
        const filtered = filterPlaces(places, {
            countries: [],
            tags: ['food'],
            selectedDestinationSlug: 'kyoto',
        });

        expect(filtered.features).toHaveLength(0);
    });
});
