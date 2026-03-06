import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { client } from '@/sanity/client';
import { PortableTextRenderer } from '@/components/editorial/PortableTextRenderer';
import { HotelRadarChart } from '@/components/hotels/HotelRadarChart';
import { WorthItBadge } from '@/components/hotels/WorthItBadge';
import { HOTEL_BY_SLUG_QUERY } from '@/lib/queries';
import type { HotelDetail, HotelGalleryImage, HotelScorecard, HotelWorthItIndex } from '@/lib/types';
import './hotel-detail.css';

interface HotelDetailPageProps {
    params: Promise<{ slug: string }> | { slug: string };
}

function hasText(value: unknown): value is string {
    return typeof value === 'string' && value.trim().length > 0;
}

function normalizeGallery(gallery: HotelDetail['gallery']): HotelGalleryImage[] {
    if (!Array.isArray(gallery)) {
        return [];
    }

    return gallery.filter(
        (item): item is HotelGalleryImage => Boolean(item && hasText(item.url)),
    );
}

type NormalizedHotelScorecard = Omit<HotelScorecard, 'worthItIndex'> & {
    worthItIndex: HotelWorthItIndex;
};

function normalizeWorthItIndex(value: HotelScorecard['worthItIndex'] | undefined): HotelWorthItIndex | null {
    if (value === true) {
        return 'yes';
    }

    if (value === false) {
        return 'no';
    }

    if (value === 'yes' || value === 'maybe' || value === 'no') {
        return value;
    }

    return null;
}

function normalizeScorecard(scorecard: HotelDetail['scorecard']): NormalizedHotelScorecard | null {
    if (!scorecard || !scorecard.dimensions || !hasText(scorecard.verdict)) {
        return null;
    }

    const worthItIndex = normalizeWorthItIndex(scorecard.worthItIndex);
    if (!worthItIndex) {
        return null;
    }

    return {
        dimensions: scorecard.dimensions,
        pros: Array.isArray(scorecard.pros) ? scorecard.pros.filter(hasText) : [],
        cons: Array.isArray(scorecard.cons) ? scorecard.cons.filter(hasText) : [],
        worthItIndex,
        verdict: scorecard.verdict.trim(),
    };
}

function priceTierLabel(tier: number | null | undefined): string {
    if (!tier || tier < 1) {
        return 'Unspecified';
    }

    return '¥'.repeat(Math.min(tier, 4));
}

export default async function HotelDetailPage({ params }: HotelDetailPageProps) {
    const { slug } = await Promise.resolve(params);

    if (!hasText(slug)) {
        notFound();
    }

    const hotel = await client.fetch<HotelDetail | null>(HOTEL_BY_SLUG_QUERY, { slug });

    if (!hotel || hotel.type !== 'HOTEL' || !hasText(hotel.title)) {
        notFound();
    }

    const scorecard = normalizeScorecard(hotel.scorecard);
    if (!scorecard) {
        notFound();
    }

    const gallery = normalizeGallery(hotel.gallery);

    return (
        <main className="hotel-detail-page">
            <section
                className="hotel-detail-hero"
                style={{
                    backgroundImage: hotel.coverImageUrl
                        ? `linear-gradient(to top, rgba(12, 12, 12, 0.94) 0%, rgba(12, 12, 12, 0.5) 48%, rgba(12, 12, 12, 0.22) 100%), url(${hotel.coverImageUrl})`
                        : 'linear-gradient(135deg, #171513 0%, #111214 100%)',
                }}
            >
                <div className="hotel-detail-hero__content">
                    <p className="hotel-detail-kicker">
                        {hotel.destination?.country ?? 'Hotel'}
                    </p>
                    <h1>{hotel.title}</h1>
                    {hotel.destination?.slug ? (
                        <Link href={`/destinations/${hotel.destination.slug}`} className="hotel-detail-destination-link">
                            {hotel.destination.name}
                        </Link>
                    ) : null}
                </div>
            </section>

            <section className="hotel-detail-section">
                <div className="hotel-detail-section__header">
                    <h2>At a Glance</h2>
                    <WorthItBadge value={scorecard.worthItIndex} />
                </div>
                <div className="hotel-glance-grid">
                    <article className="hotel-glance-card">
                        <span className="hotel-glance-card__label">Price Tier</span>
                        <strong>{priceTierLabel(hotel.priceTier)}</strong>
                    </article>
                    <article className="hotel-glance-card">
                        <span className="hotel-glance-card__label">Dates</span>
                        <strong>{hasText(hotel.stayDateLabel) ? hotel.stayDateLabel.trim() : 'Unspecified'}</strong>
                    </article>
                    <article className="hotel-glance-card">
                        <span className="hotel-glance-card__label">Destination</span>
                        <strong>{hotel.destination?.name ?? 'Unspecified'}</strong>
                    </article>
                    <article className="hotel-glance-card hotel-glance-card--wide">
                        <span className="hotel-glance-card__label">Quick Summary</span>
                        <div className="hotel-glance-card__copy">
                            <PortableTextRenderer value={hotel.description} />
                        </div>
                    </article>
                </div>
            </section>

            <section className="hotel-detail-section hotel-detail-section--scorecard">
                <div>
                    <h2>Scorecard</h2>
                    <p className="hotel-detail-section__intro">
                        Eight dimensions translated into a single score profile.
                    </p>
                </div>
                <HotelRadarChart dimensions={scorecard.dimensions} />
            </section>

            <section className="hotel-detail-section hotel-detail-section--breakdown">
                <div>
                    <h2>Breakdown</h2>
                    <p className="hotel-detail-section__intro">{scorecard.verdict}</p>
                </div>
                <div className="hotel-breakdown-grid">
                    <article className="hotel-breakdown-card">
                        <span className="hotel-breakdown-card__label">Pros</span>
                        {scorecard.pros.length > 0 ? (
                            <ul className="hotel-breakdown-list">
                                {scorecard.pros.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                        ) : (
                            <p className="hotel-breakdown-empty">No pros logged yet.</p>
                        )}
                    </article>

                    <article className="hotel-breakdown-card">
                        <span className="hotel-breakdown-card__label">Cons</span>
                        {scorecard.cons.length > 0 ? (
                            <ul className="hotel-breakdown-list">
                                {scorecard.cons.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                        ) : (
                            <p className="hotel-breakdown-empty">No cons logged yet.</p>
                        )}
                    </article>
                </div>
            </section>

            <section className="hotel-detail-section">
                <h2>Gallery</h2>
                {gallery.length > 0 ? (
                    <div className="hotel-gallery-grid">
                        {gallery.map((image, index) => (
                            <Image
                                key={image._key ?? image.url}
                                src={image.url}
                                alt={`${hotel.title} detail ${index + 1}`}
                                width={960}
                                height={1200}
                                unoptimized
                                className="hotel-gallery-image"
                            />
                        ))}
                    </div>
                ) : (
                    <p className="hotel-breakdown-empty">No gallery images yet.</p>
                )}
            </section>
        </main>
    );
}
