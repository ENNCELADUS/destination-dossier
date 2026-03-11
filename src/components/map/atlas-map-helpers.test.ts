import { describe, expect, it, vi } from 'vitest';
import { getDestinationOptions, handleMapClickEvent } from './atlas-map-helpers';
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

describe('handleMapClickEvent', () => {
    it('routes hotel place clicks to the hotel detail page when the place has a slug', () => {
        const assignMock = vi.fn();
        const originalLocation = window.location;

        Object.defineProperty(window, 'location', {
            configurable: true,
            value: {
                ...originalLocation,
                assign: assignMock,
            },
        });

        handleMapClickEvent(
            {
                features: [
                    {
                        layer: { id: 'place-point' },
                        properties: {
                            slug: 'aman-kyoto',
                            destinationSlug: 'kyoto',
                            placeType: 'HOTEL',
                        },
                        geometry: { type: 'Point', coordinates: [135.77, 35.01] },
                    },
                ],
                target: {
                    flyTo: vi.fn(),
                    getSource: vi.fn(),
                },
            } as never,
            null,
            vi.fn(),
        );

        expect(assignMock).toHaveBeenCalledWith('/hotels/aman-kyoto');

        Object.defineProperty(window, 'location', {
            configurable: true,
            value: originalLocation,
        });
    });

    it('falls back to the destination dossier when a hotel place slug is unavailable', () => {
        const assignMock = vi.fn();
        const originalLocation = window.location;

        Object.defineProperty(window, 'location', {
            configurable: true,
            value: {
                ...originalLocation,
                assign: assignMock,
            },
        });

        handleMapClickEvent(
            {
                features: [
                    {
                        layer: { id: 'place-point' },
                        properties: {
                            destinationSlug: 'kyoto',
                            placeType: 'HOTEL',
                        },
                        geometry: { type: 'Point', coordinates: [135.77, 35.01] },
                    },
                ],
                target: {
                    flyTo: vi.fn(),
                    getSource: vi.fn(),
                },
            } as never,
            null,
            vi.fn(),
        );

        expect(assignMock).toHaveBeenCalledWith('/destinations/kyoto');

        Object.defineProperty(window, 'location', {
            configurable: true,
            value: originalLocation,
        });
    });
});
