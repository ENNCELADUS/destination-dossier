'use client';

import Map, { NavigationControl } from 'react-map-gl/mapbox';
import type { GeoFeatureCollection } from '@/lib/types';
import { ClusterLayer } from './ClusterLayer';

// Custom minimalist Mapbox Studio style — strips default POIs.
// Falls back to a dark monochrome style from Mapbox defaults.
const MAPBOX_STYLE = 'mapbox://styles/mapbox/dark-v11';

const INITIAL_VIEW_STATE = {
    longitude: 20,
    latitude: 30,
    zoom: 2.2,
    pitch: 0,
    bearing: 0,
};

interface AtlasMapProps {
    destinations: GeoFeatureCollection;
}

/**
 * The full-bleed interactive map — the centrepiece of The Aesthetic Atlas.
 * Renders a Mapbox GL map with clustered destination markers.
 */
export function AtlasMap({ destinations }: AtlasMapProps) {
    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

    return (
        <div
            style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh' }}
            data-testid="atlas-map-wrapper"
        >
            <Map
                initialViewState={INITIAL_VIEW_STATE}
                mapboxAccessToken={token}
                mapStyle={MAPBOX_STYLE}
                style={{ width: '100%', height: '100%' }}
                maxZoom={16}
                minZoom={1.5}
            >
                <NavigationControl position="bottom-right" showCompass={false} />
                <ClusterLayer data={destinations} />
            </Map>
        </div>
    );
}
