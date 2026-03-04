import { describe, it, expect, vi, beforeAll, afterAll, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { AtlasMap } from './AtlasMap';
import type { GeoFeatureCollection } from '@/lib/types';

const originalLocation = window.location;
const assignMock = vi.fn();

beforeAll(() => {
    Object.defineProperty(window, 'location', {
        configurable: true,
        value: {
            ...originalLocation,
            assign: assignMock,
        },
    });
});

afterAll(() => {
    Object.defineProperty(window, 'location', {
        configurable: true,
        value: originalLocation,
    });
});

afterEach(() => {
    cleanup();
    assignMock.mockReset();
});

// Mock react-map-gl/mapbox to render simple divs for testing
vi.mock('react-map-gl/mapbox', () => ({
    default: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
        const onClick = props.onClick as ((event: unknown) => void) | undefined;

        return (
            <div data-testid="map-container" data-style={props.mapStyle as string}>
                <button
                    type="button"
                    data-testid="trigger-point-click"
                    onClick={() =>
                        onClick?.({
                            features: [
                                {
                                    layer: { id: 'unclustered-point' },
                                    properties: { slug: 'kyoto' },
                                },
                            ],
                        })
                    }
                />
                <button
                    type="button"
                    data-testid="trigger-cluster-click"
                    onClick={() =>
                        onClick?.({
                            features: [
                                {
                                    layer: { id: 'clusters' },
                                    properties: { point_count: 4 },
                                },
                            ],
                        })
                    }
                />
                {children}
            </div>
        );
    },
    Source: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => (
        <div data-testid="map-source" data-source-id={props.id as string}>
            {children}
        </div>
    ),
    Layer: (props: Record<string, unknown>) => (
        <div data-testid={`map-layer-${props.id}`} />
    ),
    Marker: ({ children }: React.PropsWithChildren) => (
        <div data-testid="map-marker">{children}</div>
    ),
    NavigationControl: () => <div data-testid="nav-control" />,
}));

const emptyCollection: GeoFeatureCollection = {
    type: 'FeatureCollection',
    features: [],
};

const sampleCollection: GeoFeatureCollection = {
    type: 'FeatureCollection',
    features: [
        {
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [135.7681, 35.0116] },
            properties: { id: 'dest-1', name: 'Kyoto', slug: 'kyoto', country: 'Japan' },
        },
    ],
};

describe('AtlasMap', () => {
    it('renders the map container', () => {
        render(<AtlasMap destinations={emptyCollection} />);
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
    });

    it('applies the custom Mapbox style', () => {
        render(<AtlasMap destinations={emptyCollection} />);
        const container = screen.getByTestId('map-container');
        expect(container.getAttribute('data-style')).toContain('mapbox://styles');
    });

    it('renders a GeoJSON source when destinations are provided', () => {
        render(<AtlasMap destinations={sampleCollection} />);
        expect(screen.getByTestId('map-source')).toBeInTheDocument();
    });

    it('renders the navigation control', () => {
        render(<AtlasMap destinations={emptyCollection} />);
        expect(screen.getByTestId('nav-control')).toBeInTheDocument();
    });

    it('handles empty data gracefully', () => {
        render(<AtlasMap destinations={emptyCollection} />);
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
    });

    it('navigates to a destination dossier when an unclustered point is clicked', () => {
        render(<AtlasMap destinations={sampleCollection} />);

        fireEvent.click(screen.getByTestId('trigger-point-click'));
        expect(assignMock).toHaveBeenCalledWith('/destinations/kyoto');
    });

    it('does not navigate when a cluster is clicked', () => {
        render(<AtlasMap destinations={sampleCollection} />);

        fireEvent.click(screen.getByTestId('trigger-cluster-click'));
        expect(assignMock).not.toHaveBeenCalled();
    });
});
