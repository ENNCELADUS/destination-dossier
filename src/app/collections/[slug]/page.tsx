import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageReveal } from '@/components/animation/PageReveal';
import { buildCollectionMediaGallery } from '@/lib/collection-media';
import { buildCollectionMetadata } from '@/lib/metadata';
import { COLLECTION_BY_SLUG_QUERY } from '@/lib/queries';
import { fetchSanityQuery } from '@/lib/sanity-fetch';
import type { Collection, PlaceSummary } from '@/lib/types';
import { CollectionMediaGallery } from '@/components/editorial/CollectionMediaGallery';
import { PlaceCard } from '@/components/editorial/PlaceCard';
import '../collections.css';

interface CollectionDetailPageProps {
    params: Promise<{ slug: string }>;
}

async function resolveCollectionBySlug(slug: string): Promise<Collection | null> {
    try {
        return await fetchSanityQuery<Collection | null>(COLLECTION_BY_SLUG_QUERY, { slug });
    } catch {
        return null;
    }
}

export async function generateMetadata({ params }: CollectionDetailPageProps): Promise<Metadata> {
    const { slug } = await Promise.resolve(params);
    const collection = typeof slug === 'string' ? await resolveCollectionBySlug(slug) : null;

    if (!collection) {
        return buildCollectionMetadata({
            title: 'Collection',
            slug: typeof slug === 'string' ? slug : 'collections',
            description: 'Editorial travel collection from Curated Coordinates.',
            coverImageUrl: null,
        });
    }

    return buildCollectionMetadata(collection);
}

export default async function CollectionDetailPage({ params }: CollectionDetailPageProps) {
    const { slug } = await Promise.resolve(params);

    if (!slug || typeof slug !== 'string' || slug.trim().length === 0) {
        notFound();
    }

    const collection = await resolveCollectionBySlug(slug);

    if (!collection) {
        notFound();
    }

    const places: PlaceSummary[] = Array.isArray(collection.places) ? collection.places : [];
    const mediaGallery = buildCollectionMediaGallery({
        title: collection.title,
        coverImageUrl: collection.coverImageUrl,
        mediaGallery: collection.mediaGallery,
    });

    return (
        <PageReveal className="collection-detail">
            <header className="collection-detail-header">
                <h1>{collection.title}</h1>
                <p>{collection.description}</p>
            </header>

            <CollectionMediaGallery items={mediaGallery} />

            {places.length === 0 ? (
                <p className="collections-empty">No places in this collection yet.</p>
            ) : (
                <ul className="collection-places-grid">
                    {places.map((place) => (
                        <li key={place._id}>
                            <PlaceCard place={place} />
                        </li>
                    ))}
                </ul>
            )}
        </PageReveal>
    );
}
