import type { Metadata } from 'next';
import { AtlasMap } from '@/components/map/AtlasMap';
import { buildDestinationGeoJSON, buildPlaceGeoJSON } from '@/lib/map-data';
import { buildHomeMetadata } from '@/lib/metadata';
import { DESTINATIONS_QUERY, PLACES_QUERY } from '@/lib/queries';
import { getRuntimeDestinations } from '@/lib/runtime-content';
import { fetchSanityQuery } from '@/lib/sanity-fetch';
import type { Destination, Place } from '@/lib/types';

function toSlugKey(slug: Destination['slug']): string | null {
    if (typeof slug === 'string' && slug.trim().length > 0) {
        return slug.trim().toLowerCase();
    }

    if (
        slug &&
        typeof slug === 'object' &&
        typeof slug.current === 'string' &&
        slug.current.trim().length > 0
    ) {
        return slug.current.trim().toLowerCase();
    }

    return null;
}

function reportSanityFetchError(resource: 'destinations' | 'places', reason: unknown): void {
    const detail = reason instanceof Error ? reason.message : String(reason);
    console.error(`[HomePage] Failed to fetch ${resource} from Sanity: ${detail}`);
}

export async function generateMetadata(): Promise<Metadata> {
    return buildHomeMetadata();
}

/**
 * Home Page — "The Aesthetic Atlas"
 *
 * Server Component that fetches destination + place geo-data from Sanity
 * and renders the full-bleed interactive map.
 */
export default async function HomePage() {
    const [destinationResult, placeResult] = await Promise.allSettled([
        fetchSanityQuery<Destination[]>(DESTINATIONS_QUERY),
        fetchSanityQuery<Place[]>(PLACES_QUERY),
    ]);

    if (destinationResult.status === 'rejected') {
        reportSanityFetchError('destinations', destinationResult.reason);
    }
    if (placeResult.status === 'rejected') {
        reportSanityFetchError('places', placeResult.reason);
    }

    const sanityDestinations =
        destinationResult.status === 'fulfilled' ? destinationResult.value : [];
    const sanityPlaces = placeResult.status === 'fulfilled' ? placeResult.value : [];
    const hasSanityFetchError =
        destinationResult.status === 'rejected' || placeResult.status === 'rejected';

    const bySlug = new Map<string, Destination>();
    for (const destination of getRuntimeDestinations()) {
        const key = toSlugKey(destination.slug);
        if (key) {
            bySlug.set(key, destination);
        }
    }

    for (const destination of sanityDestinations) {
        const key = toSlugKey(destination.slug);
        if (key) {
            bySlug.set(key, destination);
        }
    }

    const mergedDestinations = Array.from(bySlug.values());
    const destinationFeatures = buildDestinationGeoJSON(mergedDestinations);

    const destinationsById = new Map<string, Destination>();
    for (const destination of mergedDestinations) {
        destinationsById.set(destination._id, destination);
    }

    const placeFeatures = buildPlaceGeoJSON(sanityPlaces, destinationsById);

    return (
        <main>
            {hasSanityFetchError ? (
                <p
                    role="status"
                    data-testid="map-data-warning"
                    style={{
                        position: 'fixed',
                        top: 16,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        zIndex: 40,
                        margin: 0,
                        padding: '8px 10px',
                        borderRadius: 8,
                        background: 'rgba(14,14,14,0.8)',
                        border: '1px solid rgba(245,240,232,0.24)',
                        color: '#f5f0e8',
                        fontSize: 12,
                    }}
                >
                    Live content is temporarily unavailable. Showing cached destinations.
                </p>
            ) : null}
            <AtlasMap destinations={destinationFeatures} places={placeFeatures} />
        </main>
    );
}
