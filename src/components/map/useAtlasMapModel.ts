'use client';

import {
    useCallback,
    useEffect,
    useMemo,
    useState,
    type Dispatch,
    type SetStateAction,
} from 'react';
import type { MapMouseEvent } from 'react-map-gl/mapbox';
import { filterDestinations, filterPlaces, getAvailableCountries } from '@/lib/map-filters';
import type { GeoFeatureCollection, MapFilterTag } from '@/lib/types';
import {
    getDestinationOptions,
    getFeatureSlug,
    getHoverStateFromEvent,
    getSelectedDestinationName,
    handleMapClickEvent,
    navigateToDestination,
    type DestinationOption,
    type HoverState,
    toggleTagValue,
    toggleTextValue,
} from './atlas-map-helpers';

const EMPTY_FEATURE_COLLECTION: GeoFeatureCollection = {
    type: 'FeatureCollection',
    features: [],
};

interface AtlasMapDerivedState {
    availableCountries: string[];
    destinationOptions: DestinationOption[];
    filteredDestinations: GeoFeatureCollection;
    filteredPlaces: GeoFeatureCollection;
    selectedDestinationName: string | null;
}

interface UseAtlasMapModelResult {
    availableCountries: string[];
    destinationOptions: DestinationOption[];
    filteredDestinations: GeoFeatureCollection;
    visiblePlaces: GeoFeatureCollection;
    selectedCountries: string[];
    selectedTags: MapFilterTag[];
    selectedDestinationSlug: string | null;
    selectedDestinationName: string | null;
    hoverState: HoverState | null;
    hasNoDestinations: boolean;
    hasNoPlaces: boolean;
    setSelectedDestinationSlug: (slug: string | null) => void;
    setSelectedCountries: Dispatch<SetStateAction<string[]>>;
    setSelectedTags: Dispatch<SetStateAction<MapFilterTag[]>>;
    handleMapClick: (event: MapMouseEvent) => void;
    handleMouseMove: (event: MapMouseEvent) => void;
    handleMouseLeave: () => void;
}

function useDerivedMapState(
    destinations: GeoFeatureCollection,
    places: GeoFeatureCollection,
    selectedCountries: string[],
    selectedTags: MapFilterTag[],
    selectedDestinationSlug: string | null,
): AtlasMapDerivedState {
    return useMemo(() => {
        const filteredDestinations = filterDestinations(destinations, selectedCountries);
        const filteredPlaces = filterPlaces(places, {
            countries: selectedCountries,
            tags: selectedTags,
            selectedDestinationSlug,
        });

        return {
            availableCountries: getAvailableCountries(destinations),
            destinationOptions: getDestinationOptions(filteredDestinations),
            filteredDestinations,
            filteredPlaces,
            selectedDestinationName: getSelectedDestinationName(
                destinations,
                selectedDestinationSlug,
            ),
        };
    }, [destinations, places, selectedCountries, selectedTags, selectedDestinationSlug]);
}

function useSelectionVisibilityGuard(
    filteredDestinations: GeoFeatureCollection,
    selectedDestinationSlug: string | null,
    setSelectedDestinationSlug: Dispatch<SetStateAction<string | null>>,
): void {
    useEffect(() => {
        if (!selectedDestinationSlug) {
            return;
        }

        const stillVisible = filteredDestinations.features.some(
            (feature) => getFeatureSlug(feature) === selectedDestinationSlug,
        );
        if (!stillVisible) {
            setSelectedDestinationSlug(null);
        }
    }, [filteredDestinations, selectedDestinationSlug, setSelectedDestinationSlug]);
}

function useMapEventHandlers(
    selectedDestinationSlug: string | null,
    setSelectedDestinationSlug: Dispatch<SetStateAction<string | null>>,
    setHoverState: Dispatch<SetStateAction<HoverState | null>>,
) {
    const handleMapClick = useCallback(
        (event: MapMouseEvent) => {
            handleMapClickEvent(event, selectedDestinationSlug, setSelectedDestinationSlug);
        },
        [selectedDestinationSlug, setSelectedDestinationSlug],
    );

    const handleMouseMove = useCallback(
        (event: MapMouseEvent) => {
            setHoverState(getHoverStateFromEvent(event));
        },
        [setHoverState],
    );

    const handleMouseLeave = useCallback(() => {
        setHoverState(null);
    }, [setHoverState]);

    return { handleMapClick, handleMouseMove, handleMouseLeave };
}

function toModelResult(
    derived: AtlasMapDerivedState,
    selectedDestinationSlug: string | null,
    selectedCountries: string[],
    selectedTags: MapFilterTag[],
    hoverState: HoverState | null,
    setSelectedDestinationSlug: Dispatch<SetStateAction<string | null>>,
    setSelectedCountries: Dispatch<SetStateAction<string[]>>,
    setSelectedTags: Dispatch<SetStateAction<MapFilterTag[]>>,
    handlers: ReturnType<typeof useMapEventHandlers>,
): UseAtlasMapModelResult {
    return {
        availableCountries: derived.availableCountries,
        destinationOptions: derived.destinationOptions,
        filteredDestinations: derived.filteredDestinations,
        visiblePlaces: selectedDestinationSlug
            ? derived.filteredPlaces
            : EMPTY_FEATURE_COLLECTION,
        selectedCountries,
        selectedTags,
        selectedDestinationSlug,
        selectedDestinationName: derived.selectedDestinationName,
        hoverState,
        hasNoDestinations: derived.filteredDestinations.features.length === 0,
        hasNoPlaces: Boolean(
            selectedDestinationSlug && derived.filteredPlaces.features.length === 0,
        ),
        setSelectedDestinationSlug,
        setSelectedCountries,
        setSelectedTags,
        handleMapClick: handlers.handleMapClick,
        handleMouseMove: handlers.handleMouseMove,
        handleMouseLeave: handlers.handleMouseLeave,
    };
}

export function useAtlasMapModel(
    destinations: GeoFeatureCollection,
    places: GeoFeatureCollection,
): UseAtlasMapModelResult {
    const [hoverState, setHoverState] = useState<HoverState | null>(null);
    const [selectedDestinationSlug, setSelectedDestinationSlug] = useState<string | null>(null);
    const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
    const [selectedTags, setSelectedTags] = useState<MapFilterTag[]>([]);

    const derived = useDerivedMapState(
        destinations,
        places,
        selectedCountries,
        selectedTags,
        selectedDestinationSlug,
    );

    useSelectionVisibilityGuard(
        derived.filteredDestinations,
        selectedDestinationSlug,
        setSelectedDestinationSlug,
    );

    const handlers = useMapEventHandlers(
        selectedDestinationSlug,
        setSelectedDestinationSlug,
        setHoverState,
    );

    return toModelResult(
        derived,
        selectedDestinationSlug,
        selectedCountries,
        selectedTags,
        hoverState,
        setSelectedDestinationSlug,
        setSelectedCountries,
        setSelectedTags,
        handlers,
    );
}

export function toggleCountrySelection(values: string[], country: string): string[] {
    return toggleTextValue(values, country);
}

export function toggleFilterTag(values: MapFilterTag[], tag: MapFilterTag): MapFilterTag[] {
    return toggleTagValue(values, tag);
}

export function openDestinationIfSelected(selectedDestinationSlug: string | null): void {
    if (selectedDestinationSlug) {
        navigateToDestination(selectedDestinationSlug);
    }
}
