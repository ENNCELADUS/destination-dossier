import { client } from '@/sanity/client';
import { DESTINATIONS_QUERY } from '@/lib/queries';
import { toGeoJSON } from '@/lib/geo';
import { getRuntimeDestinations } from '@/lib/runtime-content';
import type { Destination } from '@/lib/types';
import { AtlasMap } from '@/components/map/AtlasMap';

function toSlugKey(slug: Destination['slug']): string | null {
    if (typeof slug === 'string' && slug.trim().length > 0) {
        return slug.trim().toLowerCase();
    }

    if (slug && typeof slug === 'object' && typeof slug.current === 'string' && slug.current.trim().length > 0) {
        return slug.current.trim().toLowerCase();
    }

    return null;
}

/**
 * Home Page — "The Aesthetic Atlas"
 *
 * Server Component that fetches destination geo-data from Sanity
 * and renders the full-bleed interactive map.
 */
export default async function HomePage() {
    let sanityDestinations: Destination[] = [];

    try {
        sanityDestinations = await client.fetch<Destination[]>(DESTINATIONS_QUERY);
    } catch {
        // If Sanity is unreachable (e.g. dummy project ID), render empty map
        sanityDestinations = [];
    }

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

    const geoData = toGeoJSON(Array.from(bySlug.values()));

    return (
        <main>
            <AtlasMap destinations={geoData} />
        </main>
    );
}
