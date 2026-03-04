import { notFound } from 'next/navigation';
import { client } from '@/sanity/client';
import { DESTINATION_BY_SLUG_QUERY } from '@/lib/queries';
import { getRuntimeDestinationBySlug } from '@/lib/runtime-content';
import type { CuratedCorner, DestinationDossier, PlaceSummary } from '@/lib/types';

interface DestinationPageProps {
    params: Promise<{ slug: string }> | { slug: string };
}

function hasSlug(value: unknown): value is string {
    return typeof value === 'string' && value.trim().length > 0;
}

function normalizeCuratedCorners(corners: DestinationDossier['curatedCorners']): CuratedCorner[] {
    if (!Array.isArray(corners)) {
        return [];
    }

    return corners.filter((corner) => corner && hasSlug(corner.title));
}

function normalizePlaces(places: DestinationDossier['places']): PlaceSummary[] {
    if (!Array.isArray(places)) {
        return [];
    }

    return places.filter((place) => place && hasSlug(place.title) && hasSlug(place.type));
}

export default async function DestinationPage({ params }: DestinationPageProps) {
    const { slug } = await Promise.resolve(params);

    if (!hasSlug(slug)) {
        notFound();
    }

    let destination: DestinationDossier | null = null;

    try {
        destination = await client.fetch<DestinationDossier | null>(DESTINATION_BY_SLUG_QUERY, {
            slug,
        });
    } catch {
        destination = null;
    }

    if (!destination) {
        destination = getRuntimeDestinationBySlug(slug);
    }

    if (!destination) {
        notFound();
    }

    const tagline = destination.tagline?.trim() || 'Editorial notes coming soon.';
    const vibeSummary = destination.vibeSummary?.trim() || 'Detailed vibe notes will be added soon.';
    const bestSeason = destination.bestSeason?.trim() || 'Season details will be added soon.';
    const curatedCorners = normalizeCuratedCorners(destination.curatedCorners);
    const places = normalizePlaces(destination.places);
    const hotelPlaces = places.filter((place) => place.type === 'HOTEL');
    const nonHotelPlaces = places.filter((place) => place.type !== 'HOTEL');

    return (
        <main style={{ minHeight: '100vh', background: '#0f0f0f', color: '#f5f0e8' }}>
            <section
                style={{
                    padding: '96px 24px 36px',
                    borderBottom: '1px solid rgba(245,240,232,0.12)',
                    background:
                        destination.heroImageUrl
                            ? `linear-gradient(rgba(15,15,15,0.42), rgba(15,15,15,0.88)), url(${destination.heroImageUrl}) center/cover`
                            : 'linear-gradient(135deg, #25231f 0%, #0f0f0f 100%)',
                }}
            >
                <p
                    style={{
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase',
                        fontSize: '12px',
                        opacity: 0.85,
                    }}
                >
                    {destination.country}
                </p>
                <h1 style={{ fontSize: 'clamp(2.2rem, 7vw, 4rem)', marginTop: '8px' }}>{destination.name}</h1>
                <p style={{ marginTop: '12px', maxWidth: 680, fontSize: '1.05rem', lineHeight: 1.65 }}>{tagline}</p>
            </section>

            <section style={{ padding: '28px 24px', maxWidth: 980, margin: '0 auto' }}>
                <h2 style={{ fontSize: '1.35rem' }}>Vibe &amp; Season</h2>
                <p style={{ marginTop: '10px', lineHeight: 1.7 }}>{vibeSummary}</p>
                <p style={{ marginTop: '10px', opacity: 0.9 }}>{bestSeason}</p>
            </section>

            <section style={{ padding: '14px 24px 30px', maxWidth: 980, margin: '0 auto' }}>
                <h2 style={{ fontSize: '1.35rem' }}>Curated Corners</h2>
                {curatedCorners.length === 0 ? (
                    <p style={{ marginTop: '12px', opacity: 0.85 }}>No curated corners yet.</p>
                ) : (
                    <ul style={{ listStyle: 'none', marginTop: '14px', display: 'grid', gap: '14px' }}>
                        {curatedCorners.map((corner) => (
                            <li
                                key={corner._key ?? corner.title}
                                style={{
                                    border: '1px solid rgba(245,240,232,0.14)',
                                    borderRadius: 12,
                                    padding: 16,
                                    background: 'rgba(255,255,255,0.03)',
                                }}
                            >
                                <h3 style={{ fontSize: '1rem' }}>{corner.title}</h3>
                                {corner.description ? (
                                    <p style={{ marginTop: 6, lineHeight: 1.6, opacity: 0.9 }}>{corner.description}</p>
                                ) : null}
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <section style={{ padding: '6px 24px 36px', maxWidth: 980, margin: '0 auto' }}>
                <h2 style={{ fontSize: '1.35rem' }}>Where to Stay</h2>
                {hotelPlaces.length === 0 ? (
                    <p style={{ marginTop: '12px', opacity: 0.85 }}>No stays listed yet.</p>
                ) : (
                    <ul style={{ listStyle: 'none', marginTop: '12px', display: 'grid', gap: '10px' }}>
                        {hotelPlaces.map((place) => (
                            <li key={place._id} style={{ padding: '10px 0', borderBottom: '1px solid rgba(245,240,232,0.14)' }}>
                                {place.title}
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            {nonHotelPlaces.length > 0 ? (
                <section style={{ padding: '0 24px 48px', maxWidth: 980, margin: '0 auto' }}>
                    <h2 style={{ fontSize: '1.35rem' }}>More Places</h2>
                    <ul style={{ listStyle: 'none', marginTop: '12px', display: 'grid', gap: '10px' }}>
                        {nonHotelPlaces.map((place) => (
                            <li key={place._id} style={{ padding: '10px 0', borderBottom: '1px solid rgba(245,240,232,0.14)' }}>
                                {place.title}
                            </li>
                        ))}
                    </ul>
                </section>
            ) : null}
        </main>
    );
}
