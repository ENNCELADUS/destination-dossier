import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { AtlasMap } from './AtlasMap';
import type { GeoFeatureCollection } from '@/lib/types';

afterEach(() => {
    cleanup();
});

// Mock react-map-gl/mapbox to render simple divs for testing
vi.mock('react-map-gl/mapbox', () => ({
    default: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => (
        <div data-testid="map-container" data-style={props.mapStyle as string}>
            {children}
        </div>
    ),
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
});
