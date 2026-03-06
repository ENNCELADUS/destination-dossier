import { notFound } from 'next/navigation';
import { client } from '@/sanity/client';
import { DESTINATION_BY_SLUG_QUERY } from '@/lib/queries';
import { getRuntimeDestinationBySlug } from '@/lib/runtime-content';
import type { CuratedCorner, DestinationDossier, PlaceSummary } from '@/lib/types';
import { DossierHero } from '@/components/editorial/DossierHero';
import { DestinationDossierSections } from '@/components/editorial/DestinationDossierSections';
import './destination-dossier.css';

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

async function resolveDestinationBySlug(slug: string): Promise<DestinationDossier | null> {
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

    return destination;
}

export default async function DestinationPage({ params }: DestinationPageProps) {
    const { slug } = await Promise.resolve(params);

    if (!hasSlug(slug)) {
        notFound();
    }

    const destination = await resolveDestinationBySlug(slug);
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
        <main className="dossier-page">
            <DossierHero
                name={destination.name}
                country={destination.country}
                tagline={tagline}
                heroImageUrl={destination.heroImageUrl}
                heroImageAlt={destination.heroImageAlt}
            />
            <DestinationDossierSections
                overview={destination.overview}
                vibeSummary={vibeSummary}
                bestSeason={bestSeason}
                curatedCorners={curatedCorners}
                hotelPlaces={hotelPlaces}
                nonHotelPlaces={nonHotelPlaces}
            />
        </main>
    );
}
