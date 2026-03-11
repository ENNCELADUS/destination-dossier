import type { MapMouseEvent } from 'react-map-gl/mapbox';
import type { GeoFeatureCollection, MapFilterTag } from '@/lib/types';

interface ClusterSource {
    getClusterExpansionZoom: (
        id: number,
        cb: (err: unknown, zoom: number) => void,
    ) => void;
}

interface ClickTarget {
    getSource: (id: string) => ClusterSource | undefined;
    flyTo: (options: {
        center: [number, number];
        zoom?: number;
        duration?: number;
    }) => void;
}

export interface HoverState {
    name: string;
    subtitle?: string;
    vibeSummary?: string;
    coverImageUrl?: string;
    x: number;
    y: number;
}

export interface DestinationOption {
    slug: string;
    name: string;
    country?: string;
}

function parseString(value: unknown): string | null {
    if (typeof value === 'string') {
        const trimmed = value.trim();
        return trimmed.length > 0 ? trimmed : null;
    }

    if (typeof value === 'number') {
        return String(value);
    }

    return null;
}

function parseNumber(value: unknown): number | null {
    if (typeof value === 'number' && Number.isFinite(value)) {
        return value;
    }

    if (typeof value === 'string') {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : null;
    }

    return null;
}

function parseTags(value: unknown): MapFilterTag[] {
    if (!Array.isArray(value)) {
        return [];
    }

    return value.filter((item): item is MapFilterTag => {
        return (
            item === 'design-hotel' ||
            item === 'nature' ||
            item === 'food' ||
            item === 'culture' ||
            item === 'stay'
        );
    });
}

function formatPlaceType(value: string | null): string | null {
    if (!value) {
        return null;
    }

    return value
        .toLowerCase()
        .split('_')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
}

export function getFeatureSlug(
    feature: GeoFeatureCollection['features'][number],
): string | null {
    return parseString(feature.properties.slug)?.toLowerCase() ?? null;
}

export function toggleTextValue(values: string[], value: string): string[] {
    const normalized = value.toLowerCase();
    const exists = values.some((item) => item.toLowerCase() === normalized);

    if (exists) {
        return values.filter((item) => item.toLowerCase() !== normalized);
    }

    return [...values, value];
}

export function toggleTagValue(
    values: MapFilterTag[],
    value: MapFilterTag,
): MapFilterTag[] {
    return values.includes(value)
        ? values.filter((item) => item !== value)
        : [...values, value];
}

/**
 * Build stable destination picker options from geo features with valid slugs.
 * Results are alphabetically sorted by destination name.
 */
export function getDestinationOptions(
    destinations: GeoFeatureCollection,
): DestinationOption[] {
    const options: Array<DestinationOption | null> = destinations.features
        .map((feature): DestinationOption | null => {
            const slug = getFeatureSlug(feature);
            if (!slug) {
                return null;
            }

            const option: DestinationOption = {
                slug,
                name: feature.properties.name,
            };

            if (feature.properties.country) {
                option.country = feature.properties.country;
            }

            return option;
        });

    return options
        .filter((item): item is DestinationOption => item !== null)
        .sort((a, b) => a.name.localeCompare(b.name));
}

export function getSelectedDestinationName(
    destinations: GeoFeatureCollection,
    selectedDestinationSlug: string | null,
): string | null {
    if (!selectedDestinationSlug) {
        return null;
    }

    const matched = destinations.features.find(
        (feature) => getFeatureSlug(feature) === selectedDestinationSlug,
    );
    return matched ? matched.properties.name : null;
}

export function navigateToDestination(slug: string): void {
    window.location.assign(`/destinations/${encodeURIComponent(slug)}`);
}

export function navigateToHotel(slug: string): void {
    window.location.assign(`/hotels/${encodeURIComponent(slug)}`);
}

function handleClusterLayerClick(
    feature: NonNullable<MapMouseEvent['features']>[number],
    target: ClickTarget,
): void {
    const clusterId = parseNumber(feature.properties?.cluster_id);
    if (clusterId == null) {
        return;
    }

    const source = target.getSource('destinations');
    if (!source) {
        return;
    }

    source.getClusterExpansionZoom(clusterId, (err: unknown, zoom: number) => {
        if (err) {
            return;
        }

        const geometry = feature.geometry as {
            type: string;
            coordinates: [number, number];
        };
        if (geometry.type !== 'Point') {
            return;
        }

        target.flyTo({
            center: geometry.coordinates,
            zoom: Math.min(zoom, 14),
            duration: 800,
        });
    });
}

function handleDestinationLayerClick(
    feature: NonNullable<MapMouseEvent['features']>[number],
    target: ClickTarget,
    selectedDestinationSlug: string | null,
    onSelectDestination: (slug: string) => void,
): void {
    const slug = parseString(feature.properties?.slug)?.toLowerCase();
    if (!slug) {
        return;
    }

    if (slug === selectedDestinationSlug) {
        navigateToDestination(slug);
        return;
    }

    const geometry = feature.geometry as {
        type: string;
        coordinates: [number, number];
    };
    if (geometry.type === 'Point') {
        target.flyTo({
            center: geometry.coordinates,
            zoom: 7.6,
            duration: 700,
        });
    }

    onSelectDestination(slug);
}

function handlePlaceLayerClick(
    feature: NonNullable<MapMouseEvent['features']>[number],
): void {
    const placeSlug = parseString(feature.properties?.slug)?.toLowerCase();
    const placeType = parseString(feature.properties?.placeType)?.toUpperCase();
    const destinationSlug = parseString(feature.properties?.destinationSlug)?.toLowerCase();

    if (placeType === 'HOTEL' && placeSlug) {
        navigateToHotel(placeSlug);
        return;
    }

    if (destinationSlug) {
        navigateToDestination(destinationSlug);
    }
}

export function handleMapClickEvent(
    event: MapMouseEvent,
    selectedDestinationSlug: string | null,
    onSelectDestination: (slug: string) => void,
): void {
    const feature = event.features?.[0];
    if (!feature) {
        return;
    }

    const target = event.target as unknown as ClickTarget;

    if (feature.layer?.id === 'clusters') {
        handleClusterLayerClick(feature, target);
        return;
    }

    if (feature.layer?.id === 'unclustered-point') {
        handleDestinationLayerClick(
            feature,
            target,
            selectedDestinationSlug,
            onSelectDestination,
        );
        return;
    }

    if (feature.layer?.id === 'place-point') {
        handlePlaceLayerClick(feature);
    }
}

export function getHoverStateFromEvent(event: MapMouseEvent): HoverState | null {
    const feature = event.features?.[0];
    if (!feature) {
        return null;
    }

    const layerId = feature.layer?.id;
    if (layerId !== 'unclustered-point' && layerId !== 'place-point') {
        return null;
    }

    const props = feature.properties ?? {};
    const name = parseString(props.name) ?? '';

    if (layerId === 'unclustered-point') {
        return {
            name,
            subtitle: parseString(props.country) ?? undefined,
            vibeSummary: parseString(props.vibeSummary) ?? undefined,
            coverImageUrl: parseString(props.coverImageUrl) ?? undefined,
            x: event.point.x,
            y: event.point.y,
        };
    }

    const placeType = formatPlaceType(parseString(props.placeType) ?? parseString(props.type));
    const destinationName = parseString(props.destinationName);
    const subtitleParts = [placeType, destinationName].filter(
        (item): item is string => Boolean(item),
    );
    const tags = parseTags(props.filterTags);

    return {
        name,
        subtitle: subtitleParts.join(' · ') || undefined,
        vibeSummary: tags.length > 0 ? `Tags: ${tags.join(', ')}` : undefined,
        x: event.point.x,
        y: event.point.y,
    };
}
