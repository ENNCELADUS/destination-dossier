import type { Metadata } from 'next';
import { PageReveal } from '@/components/animation/PageReveal';
import { buildCollectionsMetadata } from '@/lib/metadata';
import { COLLECTIONS_QUERY } from '@/lib/queries';
import { fetchSanityQuery } from '@/lib/sanity-fetch';
import type { CollectionSummary } from '@/lib/types';
import { CollectionCard } from '@/components/editorial/CollectionCard';
import './collections.css';

export async function generateMetadata(): Promise<Metadata> {
    return buildCollectionsMetadata();
}

export default async function CollectionsPage() {
    let collections: CollectionSummary[] = [];

    try {
        const result = await fetchSanityQuery<CollectionSummary[]>(COLLECTIONS_QUERY);
        collections = Array.isArray(result) ? result : [];
    } catch {
        collections = [];
    }

    return (
        <PageReveal className="collections-page">
            <header className="collections-header">
                <h1>The Collections</h1>
                <p>Thematic curations across destinations — places grouped by experience, not geography.</p>
            </header>

            {collections.length === 0 ? (
                <p className="collections-empty">Collections are being curated. Check back soon.</p>
            ) : (
                <ul className="collections-grid">
                    {collections.map((collection) => (
                        <li key={collection._id}>
                            <CollectionCard collection={collection} />
                        </li>
                    ))}
                </ul>
            )}
        </PageReveal>
    );
}
