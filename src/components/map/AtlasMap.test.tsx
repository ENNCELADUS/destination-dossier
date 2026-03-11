import {
    afterAll,
    afterEach,
    beforeAll,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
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
    flyToMock.mockReset();
    getClusterExpansionZoomMock.mockClear();
});

const flyToMock = vi.fn();
const getClusterExpansionZoomMock = vi.fn(
    (_id: number, cb: (err: unknown, zoom: number) => void) => cb(null, 6),
);

vi.mock('react-map-gl/mapbox', () => ({
    default: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
        const onClick = props.onClick as ((event: unknown) => void) | undefined;
        const onMouseMove = props.onMouseMove as ((event: unknown) => void) | undefined;
        const onMouseLeave = props.onMouseLeave as (() => void) | undefined;

        const target = {
            flyTo: flyToMock,
            getSource: (id: string) => {
                if (id === 'destinations') {
                    return { getClusterExpansionZoom: getClusterExpansionZoomMock };
                }
                return undefined;
            },
        };

        return (
            <div data-testid="map-container" data-style={props.mapStyle as string}>
                <button
                    type="button"
                    data-testid="trigger-cluster-click"
                    onClick={() =>
                        onClick?.({
                            features: [
                                {
                                    layer: { id: 'clusters' },
                                    properties: { cluster_id: 42, point_count: 4 },
                                    geometry: { type: 'Point', coordinates: [135.0, 35.0] },
                                },
                            ],
                            target,
                            point: { x: 100, y: 200 },
                        })
                    }
                />
                <button
                    type="button"
                    data-testid="trigger-destination-click"
                    onClick={() =>
                        onClick?.({
                            features: [
                                {
                                    layer: { id: 'unclustered-point' },
                                    properties: { slug: 'kyoto', name: 'Kyoto' },
                                    geometry: { type: 'Point', coordinates: [135.7681, 35.0116] },
                                },
                            ],
                            target,
                            point: { x: 140, y: 220 },
                        })
                    }
                />
                <button
                    type="button"
                    data-testid="trigger-place-click"
                    onClick={() =>
                        onClick?.({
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
                            target,
                            point: { x: 160, y: 240 },
                        })
                    }
                />
                <button
                    type="button"
                    data-testid="trigger-hover-destination"
                    onClick={() =>
                        onMouseMove?.({
                            features: [
                                {
                                    layer: { id: 'unclustered-point' },
                                    properties: {
                                        name: 'Kyoto',
                                        country: 'Japan',
                                        vibeSummary: 'Ancient zen vibes',
                                        coverImageUrl: 'https://example.com/kyoto.jpg',
                                    },
                                },
                            ],
                            point: { x: 150, y: 250 },
                        })
                    }
                />
                <button
                    type="button"
                    data-testid="trigger-hover-place"
                    onClick={() =>
                        onMouseMove?.({
                            features: [
                                {
                                    layer: { id: 'place-point' },
                                    properties: {
                                        name: 'Aman Kyoto',
                                        placeType: 'HOTEL',
                                        destinationName: 'Kyoto',
                                    },
                                },
                            ],
                            point: { x: 180, y: 260 },
                        })
                    }
                />
                <button
                    type="button"
                    data-testid="trigger-mouse-leave"
                    onClick={() => onMouseLeave?.()}
                />
                {children}
            </div>
        );
    },
    Source: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => (
        <div
            data-testid={`map-source-${props.id as string}`}
            data-feature-count={String((props.data as GeoFeatureCollection).features.length)}
            data-cluster={String(props.cluster)}
        >
            {children}
        </div>
    ),
    Layer: (props: Record<string, unknown>) => <div data-testid={`map-layer-${props.id}`} />,
    NavigationControl: () => <div data-testid="nav-control" />,
}));

vi.mock('framer-motion', () => ({
    AnimatePresence: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
    motion: {
        div: ({
            children,
            style,
            'data-testid': testId,
            className,
        }: {
            children?: React.ReactNode;
            style?: React.CSSProperties;
            'data-testid'?: string;
            className?: string;
        }) => (
            <div data-testid={testId} className={className} style={style}>
                {children}
            </div>
        ),
    },
}));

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
                coverImageUrl: 'https://example.com/kyoto.jpg',
                vibeSummary: 'Ancient zen vibes',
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
                placeType: 'HOTEL',
                destinationRef: 'dest-1',
                destinationSlug: 'kyoto',
                destinationName: 'Kyoto',
                filterTags: ['design-hotel', 'stay'],
            },
        },
        {
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [2.351, 48.857] },
            properties: {
                id: 'place-2',
                kind: 'place',
                name: 'Bistro Paris',
                slug: 'bistro-paris',
                country: 'France',
                placeType: 'RESTAURANT',
                destinationRef: 'dest-2',
                destinationSlug: 'paris',
                destinationName: 'Paris',
                filterTags: ['food'],
            },
        },
    ],
};

describe('AtlasMap', () => {
    it('renders map sources and control', () => {
        render(<AtlasMap destinations={destinations} places={places} />);

        expect(screen.getByTestId('map-container')).toBeInTheDocument();
        expect(screen.getByTestId('nav-control')).toBeInTheDocument();
        expect(screen.getByTestId('map-source-destinations')).toBeInTheDocument();
        expect(screen.getByTestId('map-source-places')).toBeInTheDocument();
    });

    it('applies a Mapbox style URL', () => {
        render(<AtlasMap destinations={destinations} places={places} />);
        expect(screen.getByTestId('map-container').getAttribute('data-style')).toContain(
            'mapbox://styles',
        );
    });

    it('zooms in when a cluster is clicked', () => {
        render(<AtlasMap destinations={destinations} places={places} />);

        fireEvent.click(screen.getByTestId('trigger-cluster-click'));

        expect(getClusterExpansionZoomMock).toHaveBeenCalledWith(42, expect.any(Function));
        expect(flyToMock).toHaveBeenCalledWith({
            center: [135.0, 35.0],
            zoom: 6,
            duration: 800,
        });
    });

    it('uses destination click for drill-down, then second click for navigation', () => {
        render(<AtlasMap destinations={destinations} places={places} />);

        expect(
            screen.getByTestId('map-source-places').getAttribute('data-feature-count'),
        ).toBe('0');

        fireEvent.click(screen.getByTestId('trigger-destination-click'));
        expect(
            screen.getByTestId('map-source-places').getAttribute('data-feature-count'),
        ).toBe('1');
        expect(assignMock).not.toHaveBeenCalled();

        fireEvent.click(screen.getByTestId('trigger-destination-click'));
        expect(assignMock).toHaveBeenCalledWith('/destinations/kyoto');
    });

    it('navigates to the hotel page when a hotel place point is clicked', () => {
        render(<AtlasMap destinations={destinations} places={places} />);

        fireEvent.click(screen.getByTestId('trigger-place-click'));

        expect(assignMock).toHaveBeenCalledWith('/hotels/aman-kyoto');
    });

    it('shows destination tooltip on hover and hides on mouse leave', () => {
        render(<AtlasMap destinations={destinations} places={places} />);

        fireEvent.click(screen.getByTestId('trigger-hover-destination'));
        expect(screen.getByTestId('map-tooltip')).toBeInTheDocument();
        expect(screen.getByTestId('tooltip-name')).toHaveTextContent('Kyoto');
        expect(screen.getByTestId('tooltip-subtitle')).toHaveTextContent('Japan');

        fireEvent.click(screen.getByTestId('trigger-mouse-leave'));
        expect(screen.queryByTestId('map-tooltip')).not.toBeInTheDocument();
    });

    it('shows place tooltip variant on hover', () => {
        render(<AtlasMap destinations={destinations} places={places} />);

        fireEvent.click(screen.getByTestId('trigger-hover-place'));

        expect(screen.getByTestId('tooltip-name')).toHaveTextContent('Aman Kyoto');
        expect(screen.getByTestId('tooltip-subtitle')).toHaveTextContent('Hotel · Kyoto');
    });

    it('filters destination source by selected country', () => {
        render(<AtlasMap destinations={destinations} places={places} />);

        expect(
            screen.getByTestId('map-source-destinations').getAttribute('data-feature-count'),
        ).toBe('2');

        fireEvent.click(screen.getByTestId('filter-country-France'));

        expect(
            screen.getByTestId('map-source-destinations').getAttribute('data-feature-count'),
        ).toBe('1');
    });

    it('shows empty state when selected city has no matching places for active tags', () => {
        render(<AtlasMap destinations={destinations} places={places} />);

        fireEvent.click(screen.getByTestId('trigger-destination-click'));
        fireEvent.click(screen.getByTestId('filter-tag-food'));

        expect(screen.getByTestId('map-empty-state')).toHaveTextContent(
            'No places match the selected city and tags.',
        );
    });

    it('clears selected destination from sidebar control', () => {
        render(<AtlasMap destinations={destinations} places={places} />);

        fireEvent.click(screen.getByTestId('trigger-destination-click'));
        expect(screen.getByTestId('selected-destination-label')).toHaveTextContent(
            'Selected city: Kyoto',
        );

        fireEvent.click(screen.getByTestId('clear-destination-selection'));

        expect(
            screen.getByTestId('map-source-places').getAttribute('data-feature-count'),
        ).toBe('0');
    });

    it('provides keyboard-friendly destination navigation controls', () => {
        render(<AtlasMap destinations={destinations} places={places} />);

        const destinationButton = screen.getByRole('button', { name: 'Kyoto' });
        fireEvent.click(destinationButton);

        expect(
            screen.getByTestId('map-source-places').getAttribute('data-feature-count'),
        ).toBe('1');

        fireEvent.click(screen.getByRole('button', { name: 'Open Kyoto dossier' }));
        expect(assignMock).toHaveBeenCalledWith('/destinations/kyoto');
    });
});
