import type { Metadata } from 'next';
import type { Collection, DestinationDossier, HotelDetail } from './types';

export const SITE_NAME = 'Curated Coordinates';
export const SITE_TITLE = 'Curated Coordinates — The Aesthetic Atlas';
export const SITE_DESCRIPTION =
    'An interactive, editorial travel journal. Explore destinations through a curated map experience.';

const DEFAULT_SITE_URL = 'https://destination-dossier.vercel.app';

function trimText(value: string | null | undefined): string | null {
    if (typeof value !== 'string') {
        return null;
    }

    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
}

function joinDescription(parts: Array<string | null | undefined>, fallback: string): string {
    const copy = parts
        .map((part) => trimText(part))
        .filter((part): part is string => part !== null);

    if (copy.length === 0) {
        return fallback;
    }

    return copy.join(' ');
}

function normalizeImage(url: string | null | undefined): string[] {
    const value = trimText(url);
    return value ? [value] : [];
}

export function getSiteUrl(): URL {
    const rawValue =
        trimText(process.env.NEXT_PUBLIC_SITE_URL) ??
        trimText(process.env.VERCEL_PROJECT_PRODUCTION_URL) ??
        DEFAULT_SITE_URL;

    const normalized = rawValue.startsWith('http') ? rawValue : `https://${rawValue}`;
    return new URL(normalized);
}

interface PageMetadataInput {
    title: string;
    description: string;
    path: string;
    image?: string | null;
    type?: 'website' | 'article';
}

export function buildPageMetadata({
    title,
    description,
    path,
    image,
    type = 'website',
}: PageMetadataInput): Metadata {
    const images = normalizeImage(image);

    return {
        title,
        description,
        alternates: {
            canonical: path,
        },
        openGraph: {
            type,
            title,
            description,
            url: path,
            siteName: SITE_NAME,
            images,
        },
        twitter: {
            card: images.length > 0 ? 'summary_large_image' : 'summary',
            title,
            description,
            images,
        },
    };
}

export function buildHomeMetadata(): Metadata {
    return buildPageMetadata({
        title: 'The Aesthetic Atlas',
        description: SITE_DESCRIPTION,
        path: '/',
        type: 'website',
    });
}

export function buildCollectionsMetadata(): Metadata {
    return buildPageMetadata({
        title: 'Collections',
        description:
            'Thematic travel collections that group destinations, stays, and experiences by editorial mood.',
        path: '/collections',
        type: 'website',
    });
}

export function buildDestinationMetadata(destination: DestinationDossier): Metadata {
    return buildPageMetadata({
        title: destination.name,
        description: joinDescription(
            [destination.tagline, destination.vibeSummary],
            `${destination.name}, ${destination.country}. ${SITE_DESCRIPTION}`,
        ),
        path: `/destinations/${destination.slug}`,
        image: destination.heroImageUrl,
        type: 'article',
    });
}

export function buildCollectionMetadata(collection: Pick<Collection, 'title' | 'slug' | 'description' | 'coverImageUrl'>): Metadata {
    return buildPageMetadata({
        title: collection.title,
        description: joinDescription(
            [collection.description],
            `Editorial travel collection from ${SITE_NAME}.`,
        ),
        path: `/collections/${collection.slug}`,
        image: collection.coverImageUrl,
        type: 'article',
    });
}

export function buildHotelMetadata(hotel: Pick<HotelDetail, 'title' | 'slug' | 'coverImageUrl' | 'destination' | 'scorecard'>): Metadata {
    const destinationLabel = hotel.destination?.name
        ? `${hotel.destination.name}${hotel.destination.country ? `, ${hotel.destination.country}` : ''}`
        : null;

    return buildPageMetadata({
        title: hotel.title,
        description: joinDescription(
            [
                destinationLabel ? `${hotel.title} in ${destinationLabel}.` : null,
                hotel.scorecard?.verdict,
            ],
            `Hotel scorecard and editorial review from ${SITE_NAME}.`,
        ),
        path: `/hotels/${hotel.slug}`,
        image: hotel.coverImageUrl,
        type: 'article',
    });
}
