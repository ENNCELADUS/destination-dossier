import { describe, expect, it } from 'vitest';
import { buildDestinationGeoJSON, buildPlaceGeoJSON, deriveFilterTags } from './map-data';
import type { Destination, Place } from './types';

const kyoto: Destination = {
    _id: 'dest-1',
    name: 'Kyoto',
    country: 'Japan',
    coordinates: { lat: 35.0116, lng: 135.7681 },
    slug: { current: 'kyoto' },
    coverImageUrl: 'https://example.com/kyoto.jpg',
    vibeSummary: 'Quiet city with mountain trails nearby',
};

describe('map-data', () => {
    it('buildDestinationGeoJSON returns destination features with kind metadata', () => {
        const result = buildDestinationGeoJSON([kyoto]);

        expect(result.features).toHaveLength(1);
        expect(result.features[0].properties.kind).toBe('destination');
        expect(result.features[0].properties.slug).toBe('kyoto');
    });

    it('buildPlaceGeoJSON maps places and links destination metadata', () => {
        const places: Place[] = [
            {
                _id: 'place-1',
                title: 'Aman Kyoto',
                type: 'HOTEL',
                coordinates: { lat: 35.05, lng: 135.8 },
                destination: { _ref: 'dest-1' },
                slug: { current: 'aman-kyoto-editorial' },
            },
        ];

        const result = buildPlaceGeoJSON(places, new Map([[kyoto._id, kyoto]]));

        expect(result.features).toHaveLength(1);
        expect(result.features[0].properties.kind).toBe('place');
        expect(result.features[0].properties.slug).toBe('aman-kyoto-editorial');
        expect(result.features[0].properties.destinationSlug).toBe('kyoto');
        expect(result.features[0].properties.country).toBe('Japan');
        expect(result.features[0].properties.filterTags).toEqual([
            'design-hotel',
            'stay',
        ]);
    });

    it('skips places without valid coordinates or destination links', () => {
        const places: Place[] = [
            {
                _id: 'place-1',
                title: 'No coords',
                type: 'HOTEL',
                coordinates: null,
                destination: { _ref: 'dest-1' },
            },
            {
                _id: 'place-2',
                title: 'No ref',
                type: 'EXPERIENCE',
                coordinates: { lat: 35, lng: 135 },
            },
            {
                _id: 'place-3',
                title: 'Unknown destination',
                type: 'RESTAURANT',
                coordinates: { lat: 35, lng: 135 },
                destination: { _ref: 'missing' },
            },
        ];

        const result = buildPlaceGeoJSON(places, new Map([[kyoto._id, kyoto]]));

        expect(result.features).toHaveLength(0);
    });

    it('deriveFilterTags assigns nature for experiences with nature signals', () => {
        const tags = deriveFilterTags(
            {
                _id: 'place-4',
                title: 'Forest Hike',
                type: 'EXPERIENCE',
                coordinates: { lat: 35, lng: 135 },
                destination: { _ref: 'dest-1' },
            },
            kyoto,
        );

        expect(tags).toContain('culture');
        expect(tags).toContain('nature');
    });
});
