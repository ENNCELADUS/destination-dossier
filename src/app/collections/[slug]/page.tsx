import { notFound } from 'next/navigation';
import { client } from '@/sanity/client';
import { buildCollectionMediaGallery } from '@/lib/collection-media';
import { COLLECTION_BY_SLUG_QUERY } from '@/lib/queries';
import type { Collection, PlaceSummary } from '@/lib/types';
import { CollectionMediaGallery } from '@/components/editorial/CollectionMediaGallery';
import { PlaceCard } from '@/components/editorial/PlaceCard';
import '../collections.css';

interface CollectionDetailPageProps {
    params: Promise<{ slug: string }> | { slug: string };
}

export default async function CollectionDetailPage({ params }: CollectionDetailPageProps) {
    const { slug } = await Promise.resolve(params);

    if (!slug || typeof slug !== 'string' || slug.trim().length === 0) {
        notFound();
    }

    let collection: Collection | null = null;

    try {
        collection = await client.fetch<Collection | null>(COLLECTION_BY_SLUG_QUERY, { slug });
    } catch {
        collection = null;
    }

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
        <main className="collection-detail">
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
        </main>
    );
}
