import { client } from '@/sanity/client';
import { DESTINATIONS_QUERY } from '@/lib/queries';
import { toGeoJSON } from '@/lib/geo';
import type { Destination } from '@/lib/types';
import { AtlasMap } from '@/components/map/AtlasMap';

/**
 * Home Page — "The Aesthetic Atlas"
 *
 * Server Component that fetches destination geo-data from Sanity
 * and renders the full-bleed interactive map.
 */
export default async function HomePage() {
    let destinations: Destination[] = [];

    try {
        destinations = await client.fetch<Destination[]>(DESTINATIONS_QUERY);
    } catch {
        // If Sanity is unreachable (e.g. dummy project ID), render empty map
        destinations = [];
    }

    const geoData = toGeoJSON(destinations);

    return (
        <main>
            <AtlasMap destinations={geoData} />
        </main>
    );
}
