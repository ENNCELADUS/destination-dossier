import { describe, expect, it } from 'vitest';
import { getDestinationOptions } from './atlas-map-helpers';
import type { GeoFeatureCollection } from '@/lib/types';

describe('getDestinationOptions', () => {
    it('sorts destinations alphabetically and excludes features without usable slugs', () => {
        const destinations: GeoFeatureCollection = {
            type: 'FeatureCollection',
            features: [
                {
                    type: 'Feature',
                    geometry: { type: 'Point', coordinates: [139.6917, 35.6895] },
                    properties: {
                        id: 'tokyo',
                        name: 'Tokyo',
                        slug: 'tokyo',
                        country: 'Japan',
                    },
                },
                {
                    type: 'Feature',
                    geometry: { type: 'Point', coordinates: [-0.1276, 51.5072] },
                    properties: {
                        id: 'london',
                        name: 'London',
                        slug: '   ',
                        country: 'United Kingdom',
                    },
                },
                {
                    type: 'Feature',
                    geometry: { type: 'Point', coordinates: [135.7681, 35.0116] },
                    properties: {
                        id: 'kyoto',
                        name: 'Kyoto',
                        slug: 'kyoto',
                    },
                },
            ],
        };

        expect(getDestinationOptions(destinations)).toEqual([
            { slug: 'kyoto', name: 'Kyoto', country: undefined },
            { slug: 'tokyo', name: 'Tokyo', country: 'Japan' },
        ]);
    });
});
