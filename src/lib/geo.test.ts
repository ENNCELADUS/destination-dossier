import { describe, it, expect } from 'vitest';
import { toGeoJSON } from './geo';
import type { Destination } from './types';

// ---------------------------------------------------------------------------
// Test fixtures
// ---------------------------------------------------------------------------

const kyoto: Destination = {
    _id: 'dest-1',
    name: 'Kyoto',
    country: 'Japan',
    coordinates: { lat: 35.0116, lng: 135.7681 },
    slug: { current: 'kyoto' },
};

const paris: Destination = {
    _id: 'dest-2',
    name: 'Paris',
    country: 'France',
    coordinates: { lat: 48.8566, lng: 2.3522 },
    slug: { current: 'paris' },
};

const noCoords: Destination = {
    _id: 'dest-3',
    name: 'Unknown',
    country: 'Nowhere',
    coordinates: null,
    slug: { current: 'unknown' },
};

const nullSlug: Destination = {
    _id: 'dest-4',
    name: 'No Slug',
    country: 'Spain',
    coordinates: { lat: 40.4168, lng: -3.7038 },
    slug: null,
};

const partialCoordinates: Destination = {
    _id: 'dest-5',
    name: 'Partial',
    country: 'Canada',
    coordinates: { lat: 43.6532 },
    slug: { current: 'partial' },
};

const invalidCoordinates: Destination = {
    _id: 'dest-6',
    name: 'Invalid',
    country: 'USA',
    coordinates: { lat: Number.NaN, lng: Number.POSITIVE_INFINITY },
    slug: { current: 'invalid' },
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('toGeoJSON', () => {
    it('converts destinations to a valid GeoJSON FeatureCollection', () => {
        const result = toGeoJSON([kyoto]);

        expect(result.type).toBe('FeatureCollection');
        expect(result.features).toHaveLength(1);
        expect(result.features[0].type).toBe('Feature');
        expect(result.features[0].geometry.type).toBe('Point');
    });

    it('maps coordinates as [lng, lat] (GeoJSON order)', () => {
        const result = toGeoJSON([kyoto]);

        const [lng, lat] = result.features[0].geometry.coordinates;
        expect(lng).toBe(135.7681);
        expect(lat).toBe(35.0116);
    });

    it('preserves id, name, slug, and country as feature properties', () => {
        const result = toGeoJSON([paris]);
        const props = result.features[0].properties;

        expect(props.id).toBe('dest-2');
        expect(props.name).toBe('Paris');
        expect(props.slug).toBe('paris');
        expect(props.country).toBe('France');
    });

    it('returns an empty FeatureCollection for an empty array', () => {
        const result = toGeoJSON([]);

        expect(result.type).toBe('FeatureCollection');
        expect(result.features).toHaveLength(0);
    });

    it('skips destinations with null coordinates', () => {
        const result = toGeoJSON([kyoto, noCoords, paris]);

        expect(result.features).toHaveLength(2);
        const names = result.features.map((f) => f.properties.name);
        expect(names).toEqual(['Kyoto', 'Paris']);
    });

    it('handles multiple destinations correctly', () => {
        const result = toGeoJSON([kyoto, paris]);

        expect(result.features).toHaveLength(2);
        expect(result.features[0].properties.slug).toBe('kyoto');
        expect(result.features[1].properties.slug).toBe('paris');
    });

    it('skips destinations with null slug values', () => {
        const result = toGeoJSON([kyoto, nullSlug]);

        expect(result.features).toHaveLength(1);
        expect(result.features[0].properties.name).toBe('Kyoto');
    });

    it('skips destinations with partial coordinates', () => {
        const result = toGeoJSON([kyoto, partialCoordinates]);

        expect(result.features).toHaveLength(1);
        expect(result.features[0].properties.name).toBe('Kyoto');
    });

    it('skips destinations with non-finite coordinates', () => {
        const result = toGeoJSON([kyoto, invalidCoordinates]);

        expect(result.features).toHaveLength(1);
        expect(result.features[0].properties.name).toBe('Kyoto');
    });
});
