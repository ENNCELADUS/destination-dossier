import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { PlaceLayer } from './PlaceLayer';
import type { GeoFeatureCollection } from '@/lib/types';

vi.mock('react-map-gl/mapbox', () => ({
    Source: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => (
        <div data-testid="place-source" data-source-id={props.id as string}>
            {children}
        </div>
    ),
    Layer: (props: Record<string, unknown>) => (
        <div data-testid={`place-layer-${props.id}`} data-type={props.type as string} />
    ),
}));

afterEach(() => {
    cleanup();
});

const sampleCollection: GeoFeatureCollection = {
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
            },
        },
    ],
};

describe('PlaceLayer', () => {
    it('renders a places GeoJSON source', () => {
        render(<PlaceLayer data={sampleCollection} />);

        expect(screen.getByTestId('place-source')).toBeInTheDocument();
        expect(screen.getByTestId('place-source').getAttribute('data-source-id')).toBe(
            'places',
        );
    });

    it('renders the place-point layer', () => {
        render(<PlaceLayer data={sampleCollection} />);

        expect(screen.getByTestId('place-layer-place-point')).toBeInTheDocument();
        expect(
            screen.getByTestId('place-layer-place-point').getAttribute('data-type'),
        ).toBe('circle');
    });
});
