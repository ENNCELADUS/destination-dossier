import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/metadata';
import {
    COLLECTION_SLUGS_QUERY,
    DESTINATION_SLUGS_QUERY,
    HOTEL_SLUGS_QUERY,
} from '@/lib/queries';
import { getRuntimeDestinations } from '@/lib/runtime-content';
import { fetchSanityQuery } from '@/lib/sanity-fetch';

interface SlugRecord {
    slug?: string | null;
}

function toAbsoluteUrl(path: string): string {
    return new URL(path, getSiteUrl()).toString();
}

function sanitizeSlug(value: string | null | undefined): string | null {
    if (typeof value !== 'string') {
        return null;
    }

    const trimmed = value.trim().toLowerCase();
    return trimmed.length > 0 ? trimmed : null;
}

async function fetchSlugs(query: string): Promise<string[]> {
    try {
        const rows = await fetchSanityQuery<SlugRecord[]>(query);
        return rows
            .map((row) => sanitizeSlug(row.slug))
            .filter((slug): slug is string => slug !== null);
    } catch {
        return [];
    }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [destinationSlugs, collectionSlugs, hotelSlugs] = await Promise.all([
        fetchSlugs(DESTINATION_SLUGS_QUERY),
        fetchSlugs(COLLECTION_SLUGS_QUERY),
        fetchSlugs(HOTEL_SLUGS_QUERY),
    ]);

    const runtimeDestinationSlugs = getRuntimeDestinations()
        .map((destination) =>
            typeof destination.slug === 'string' ? sanitizeSlug(destination.slug) : null,
        )
        .filter((slug): slug is string => slug !== null);

    const destinationEntries = Array.from(
        new Set([...destinationSlugs, ...runtimeDestinationSlugs]),
    ).map((slug) => ({
        url: toAbsoluteUrl(`/destinations/${slug}`),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
    }));

    const collectionEntries = collectionSlugs.map((slug) => ({
        url: toAbsoluteUrl(`/collections/${slug}`),
        changeFrequency: 'weekly' as const,
        priority: 0.7,
    }));

    const hotelEntries = hotelSlugs.map((slug) => ({
        url: toAbsoluteUrl(`/hotels/${slug}`),
        changeFrequency: 'monthly' as const,
        priority: 0.7,
    }));

    return [
        {
            url: toAbsoluteUrl('/'),
            changeFrequency: 'weekly',
            priority: 1,
        },
        {
            url: toAbsoluteUrl('/collections'),
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        ...destinationEntries,
        ...collectionEntries,
        ...hotelEntries,
    ];
}
