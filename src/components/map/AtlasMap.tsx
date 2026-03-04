'use client';

import { useCallback } from 'react';
import Map, { NavigationControl } from 'react-map-gl/mapbox';
import type { GeoFeatureCollection } from '@/lib/types';
import { ClusterLayer } from './ClusterLayer';
import { MapDestinationList } from './MapDestinationList';
import { MapSidebarFilters } from './MapSidebarFilters';
import { MapTooltip } from './MapTooltip';
import { PlaceLayer } from './PlaceLayer';
import { navigateToDestination } from './atlas-map-helpers';
import {
    openDestinationIfSelected,
    toggleCountrySelection,
    toggleFilterTag,
    useAtlasMapModel,
} from './useAtlasMapModel';

const MAPBOX_STYLE =
    process.env.NEXT_PUBLIC_MAPBOX_STYLE_URL || 'mapbox://styles/mapbox/dark-v11';

const INITIAL_VIEW_STATE = {
    longitude: 20,
    latitude: 30,
    zoom: 2.2,
    pitch: 0,
    bearing: 0,
};

interface AtlasMapProps {
    destinations: GeoFeatureCollection;
    places: GeoFeatureCollection;
}

interface AtlasMapCanvasProps {
    mapboxToken: string | undefined;
    filteredDestinations: GeoFeatureCollection;
    visiblePlaces: GeoFeatureCollection;
    cursor: string;
    onMapClick: Parameters<typeof Map>[0]['onClick'];
    onMouseMove: Parameters<typeof Map>[0]['onMouseMove'];
    onMouseLeave: () => void;
}

interface AtlasMapControlsProps {
    availableCountries: string[];
    selectedCountries: string[];
    selectedTags: Parameters<typeof toggleFilterTag>[0];
    selectedDestinationName: string | null;
    selectedDestinationSlug: string | null;
    destinations: ReturnType<typeof useAtlasMapModel>['destinationOptions'];
    onToggleCountry: (country: string) => void;
    onToggleTag: (tag: Parameters<typeof toggleFilterTag>[1]) => void;
    onClearSelection: () => void;
    onSelectDestination: (slug: string) => void;
    onOpenSelectedDestination: () => void;
}

function AtlasMapCanvas({
    mapboxToken,
    filteredDestinations,
    visiblePlaces,
    cursor,
    onMapClick,
    onMouseMove,
    onMouseLeave,
}: AtlasMapCanvasProps) {
    return (
        <Map
            initialViewState={INITIAL_VIEW_STATE}
            mapboxAccessToken={mapboxToken}
            mapStyle={MAPBOX_STYLE}
            style={{ width: '100%', height: '100%' }}
            maxZoom={16}
            minZoom={1.5}
            interactiveLayerIds={['clusters', 'unclustered-point', 'place-point']}
            onClick={onMapClick}
            onMouseMove={onMouseMove}
            onMouseLeave={onMouseLeave}
            cursor={cursor}
        >
            <NavigationControl position="bottom-right" showCompass={false} />
            <ClusterLayer data={filteredDestinations} />
            <PlaceLayer data={visiblePlaces} />
        </Map>
    );
}

function AtlasMapControls({
    availableCountries,
    selectedCountries,
    selectedTags,
    selectedDestinationName,
    selectedDestinationSlug,
    destinations,
    onToggleCountry,
    onToggleTag,
    onClearSelection,
    onSelectDestination,
    onOpenSelectedDestination,
}: AtlasMapControlsProps) {
    return (
        <>
            <MapSidebarFilters
                countries={availableCountries}
                selectedCountries={selectedCountries}
                selectedTags={selectedTags}
                selectedDestinationName={selectedDestinationName}
                onToggleCountry={onToggleCountry}
                onToggleTag={onToggleTag}
                onClearSelection={onClearSelection}
            />
            <MapDestinationList
                destinations={destinations}
                selectedDestinationSlug={selectedDestinationSlug}
                selectedDestinationName={selectedDestinationName}
                onSelectDestination={onSelectDestination}
                onOpenSelectedDestination={onOpenSelectedDestination}
            />
        </>
    );
}

function MapEmptyState({ hasNoDestinations }: { hasNoDestinations: boolean }) {
    return (
        <div
            data-testid="map-empty-state"
            style={{
                position: 'absolute',
                left: 20,
                bottom: 20,
                zIndex: 30,
                borderRadius: 10,
                padding: '10px 12px',
                background: 'rgba(12,12,12,0.8)',
                border: '1px solid rgba(245,240,232,0.2)',
                color: '#f5f0e8',
                fontSize: 12,
            }}
        >
            {hasNoDestinations
                ? 'No destinations match the selected filters.'
                : 'No places match the selected city and tags.'}
        </div>
    );
}

interface AtlasMapShellProps {
    token: string | undefined;
    model: ReturnType<typeof useAtlasMapModel>;
    onSelectDestination: (slug: string) => void;
}

function AtlasMapShell({ token, model, onSelectDestination }: AtlasMapShellProps) {
    return (
        <div
            style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh' }}
            data-testid="atlas-map-wrapper"
        >
            <AtlasMapControls
                availableCountries={model.availableCountries}
                selectedCountries={model.selectedCountries}
                selectedTags={model.selectedTags}
                selectedDestinationName={model.selectedDestinationName}
                selectedDestinationSlug={model.selectedDestinationSlug}
                destinations={model.destinationOptions}
                onToggleCountry={(country) =>
                    model.setSelectedCountries((current) => toggleCountrySelection(current, country))
                }
                onToggleTag={(tag) =>
                    model.setSelectedTags((current) => toggleFilterTag(current, tag))
                }
                onClearSelection={() => model.setSelectedDestinationSlug(null)}
                onSelectDestination={onSelectDestination}
                onOpenSelectedDestination={() => openDestinationIfSelected(model.selectedDestinationSlug)}
            />

            <AtlasMapCanvas
                mapboxToken={token}
                filteredDestinations={model.filteredDestinations}
                visiblePlaces={model.visiblePlaces}
                cursor={model.hoverState ? 'pointer' : ''}
                onMapClick={model.handleMapClick}
                onMouseMove={model.handleMouseMove}
                onMouseLeave={model.handleMouseLeave}
            />

            {(model.hasNoDestinations || model.hasNoPlaces) && (
                <MapEmptyState hasNoDestinations={model.hasNoDestinations} />
            )}

            <MapTooltip
                name={model.hoverState?.name ?? ''}
                subtitle={model.hoverState?.subtitle}
                vibeSummary={model.hoverState?.vibeSummary}
                coverImageUrl={model.hoverState?.coverImageUrl}
                x={model.hoverState?.x ?? 0}
                y={model.hoverState?.y ?? 0}
                visible={model.hoverState !== null}
            />
        </div>
    );
}

/**
 * The full-bleed interactive map — the centrepiece of The Aesthetic Atlas.
 * Renders destination clusters for high-level navigation and place-level
 * pins after city drill-down, with sidebar filters and hover overlays.
 */
export function AtlasMap({ destinations, places }: AtlasMapProps) {
    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    const model = useAtlasMapModel(destinations, places);

    const handleDestinationSelect = useCallback(
        (slug: string) => {
            if (slug === model.selectedDestinationSlug) {
                navigateToDestination(slug);
                return;
            }

            model.setSelectedDestinationSlug(slug);
        },
        [model],
    );

    return <AtlasMapShell token={token} model={model} onSelectDestination={handleDestinationSelect} />;
}
