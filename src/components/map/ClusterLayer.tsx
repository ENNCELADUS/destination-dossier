'use client';

import { Source, Layer } from 'react-map-gl/mapbox';
import type { GeoFeatureCollection } from '@/lib/types';
import type { CircleLayer, SymbolLayer } from 'mapbox-gl';

interface ClusterLayerProps {
    data: GeoFeatureCollection;
}

// Mapbox layer styles
const clusterCircleLayer: CircleLayer = {
    id: 'clusters',
    type: 'circle',
    source: 'destinations',
    filter: ['has', 'point_count'],
    paint: {
        'circle-color': [
            'step',
            ['get', 'point_count'],
            '#f5f0e8',   // < 5 destinations
            5,
            '#d4cfc4',   // 5–15
            15,
            '#b8b0a0',   // > 15
        ],
        'circle-radius': [
            'step',
            ['get', 'point_count'],
            18,   // < 5
            5,
            24,   // 5–15
            15,
            32,   // > 15
        ],
        'circle-stroke-width': 2,
        'circle-stroke-color': 'rgba(255,255,255,0.5)',
    },
};

const clusterCountLayer: SymbolLayer = {
    id: 'cluster-count',
    type: 'symbol',
    source: 'destinations',
    filter: ['has', 'point_count'],
    layout: {
        'text-field': ['get', 'point_count_abbreviated'],
        'text-size': 13,
    },
    paint: {
        'text-color': '#2a2a2a',
    },
};

const unclusteredPointLayer: CircleLayer = {
    id: 'unclustered-point',
    type: 'circle',
    source: 'destinations',
    filter: ['!', ['has', 'point_count']],
    paint: {
        'circle-color': '#f5f0e8',
        'circle-radius': 7,
        'circle-stroke-width': 2,
        'circle-stroke-color': 'rgba(255,255,255,0.6)',
    },
};

/**
 * Renders clustered and unclustered destination points via Mapbox
 * native WebGL layers for optimal performance.
 */
export function ClusterLayer({ data }: ClusterLayerProps) {
    return (
        <Source
            id="destinations"
            type="geojson"
            data={data}
            cluster={true}
            clusterMaxZoom={14}
            clusterRadius={50}
        >
            <Layer {...clusterCircleLayer} />
            <Layer {...clusterCountLayer} />
            <Layer {...unclusteredPointLayer} />
        </Source>
    );
}
