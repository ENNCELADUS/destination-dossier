import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { Destination, GeoFeatureCollection, Place } from '@/lib/types';

const { fetchMock, getRuntimeDestinationsMock, buildDestinationGeoJSONMock, buildPlaceGeoJSONMock } =
    vi.hoisted(() => ({
        fetchMock: vi.fn(),
        getRuntimeDestinationsMock: vi.fn(),
        buildDestinationGeoJSONMock: vi.fn(),
        buildPlaceGeoJSONMock: vi.fn(),
    }));

const emptyCollection: GeoFeatureCollection = {
    type: 'FeatureCollection',
    features: [],
};

vi.mock('@/sanity/client', () => ({
    client: {
        fetch: fetchMock,
    },
}));

vi.mock('@/lib/runtime-content', () => ({
    getRuntimeDestinations: getRuntimeDestinationsMock,
}));

vi.mock('@/lib/map-data', () => ({
    buildDestinationGeoJSON: buildDestinationGeoJSONMock,
    buildPlaceGeoJSON: buildPlaceGeoJSONMock,
}));

vi.mock('@/components/map/AtlasMap', () => ({
    AtlasMap: ({
        destinations,
        places,
    }: {
        destinations: GeoFeatureCollection;
        places: GeoFeatureCollection;
    }) => (
        <div
            data-testid="atlas-map-props"
            data-destination-count={String(destinations.features.length)}
            data-place-count={String(places.features.length)}
        />
    ),
}));

import HomePage, { generateMetadata } from './page';

describe('HomePage', () => {
    beforeEach(() => {
        fetchMock.mockReset();
        getRuntimeDestinationsMock.mockReset();
        buildDestinationGeoJSONMock.mockReset();
        buildPlaceGeoJSONMock.mockReset();
        buildDestinationGeoJSONMock.mockReturnValue(emptyCollection);
        buildPlaceGeoJSONMock.mockReturnValue(emptyCollection);
    });

    it('logs Sanity fetch failures and still renders the map from runtime fallback data', async () => {
        fetchMock.mockRejectedValueOnce(new Error('destinations query failed'));
        fetchMock.mockRejectedValueOnce(new Error('places query failed'));
        getRuntimeDestinationsMock.mockReturnValue([
            {
                _id: 'runtime-1',
                name: 'Runtime City',
                country: 'Japan',
                coordinates: { lat: 35, lng: 135 },
                slug: 'runtime-city',
            } satisfies Destination,
        ]);

        const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

        const ui = await HomePage();
        render(ui);

        expect(errorSpy).toHaveBeenCalled();
        expect(buildDestinationGeoJSONMock).toHaveBeenCalledWith([
            expect.objectContaining({ _id: 'runtime-1' }),
        ]);
        expect(screen.getByTestId('atlas-map-props')).toBeInTheDocument();

        errorSpy.mockRestore();
    });

    it('prefers Sanity destination over runtime fallback when slugs collide', async () => {
        fetchMock.mockResolvedValueOnce([
            {
                _id: 'sanity-1',
                name: 'Sanity Name',
                country: 'Japan',
                coordinates: { lat: 35.01, lng: 135.76 },
                slug: { current: 'shared-slug' },
            },
        ] satisfies Destination[]);
        fetchMock.mockResolvedValueOnce([] satisfies Place[]);

        getRuntimeDestinationsMock.mockReturnValue([
            {
                _id: 'runtime-1',
                name: 'Runtime Name',
                country: 'Japan',
                coordinates: { lat: 35, lng: 135 },
                slug: 'shared-slug',
            } satisfies Destination,
        ]);

        const ui = await HomePage();
        render(ui);

        expect(buildDestinationGeoJSONMock).toHaveBeenCalledWith([
            expect.objectContaining({
                _id: 'sanity-1',
                name: 'Sanity Name',
            }),
        ]);
    });

    it('exposes homepage metadata for the atlas launch experience', async () => {
        const metadata = await generateMetadata();

        expect(metadata.title).toBe('The Aesthetic Atlas');
        expect(metadata.description).toContain('interactive, editorial travel journal');
        expect(metadata.alternates?.canonical).toBe('/');
        expect(metadata.openGraph?.type).toBe('website');
    });
});
