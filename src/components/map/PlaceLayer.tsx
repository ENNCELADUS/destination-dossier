'use client';

import type { CircleLayer } from 'mapbox-gl';
import { Layer, Source } from 'react-map-gl/mapbox';
import type { GeoFeatureCollection } from '@/lib/types';

interface PlaceLayerProps {
    data: GeoFeatureCollection;
}

const placePointLayer: CircleLayer = {
    id: 'place-point',
    type: 'circle',
    source: 'places',
    paint: {
        'circle-color': [
            'match',
            ['get', 'placeType'],
            'HOTEL',
            '#ffe8bf',
            'RESTAURANT',
            '#ffd4a5',
            'EXPERIENCE',
            '#d3f4ea',
            'CURATED_CORNER',
            '#d9d6ff',
            '#f5f0e8',
        ],
        'circle-radius': 5,
        'circle-stroke-width': 1.5,
        'circle-stroke-color': 'rgba(15,15,15,0.75)',
    },
};

export function PlaceLayer({ data }: PlaceLayerProps) {
    return (
        <Source id="places" type="geojson" data={data}>
            <Layer {...placePointLayer} />
        </Source>
    );
}
