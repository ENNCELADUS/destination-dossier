import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { ClusterLayer } from './ClusterLayer';
import type { GeoFeatureCollection } from '@/lib/types';

// Mock react-map-gl/mapbox components
vi.mock('react-map-gl/mapbox', () => ({
    Source: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => (
        <div
            data-testid="cluster-source"
            data-source-id={props.id as string}
            data-cluster={String(props.cluster)}
        >
            {children}
        </div>
    ),
    Layer: (props: Record<string, unknown>) => (
        <div data-testid={`layer-${props.id}`} data-type={props.type as string} />
    ),
}));

afterEach(() => {
    cleanup();
});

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

describe('ClusterLayer', () => {
    it('renders a GeoJSON source with clustering enabled', () => {
        render(<ClusterLayer data={sampleCollection} />);
        const source = screen.getByTestId('cluster-source');
        expect(source).toBeInTheDocument();
        expect(source.getAttribute('data-source-id')).toBe('destinations');
        expect(source.getAttribute('data-cluster')).toBe('true');
    });

    it('renders three map layers (clusters, cluster-count, unclustered-point)', () => {
        render(<ClusterLayer data={sampleCollection} />);
        expect(screen.getByTestId('layer-clusters')).toBeInTheDocument();
        expect(screen.getByTestId('layer-cluster-count')).toBeInTheDocument();
        expect(screen.getByTestId('layer-unclustered-point')).toBeInTheDocument();
    });

    it('renders correctly with empty data', () => {
        render(<ClusterLayer data={emptyCollection} />);
        expect(screen.getByTestId('cluster-source')).toBeInTheDocument();
    });

    it('renders layer types correctly', () => {
        render(<ClusterLayer data={sampleCollection} />);
        expect(screen.getByTestId('layer-clusters').getAttribute('data-type')).toBe('circle');
        expect(screen.getByTestId('layer-cluster-count').getAttribute('data-type')).toBe('symbol');
        expect(screen.getByTestId('layer-unclustered-point').getAttribute('data-type')).toBe('circle');
    });
});
