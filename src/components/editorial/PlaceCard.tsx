'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import type { PlaceSummary } from '@/lib/types';

interface PlaceCardProps {
    place: PlaceSummary;
}

const typeLabels: Record<string, string> = {
    HOTEL: 'Hotel',
    RESTAURANT: 'Restaurant',
    EXPERIENCE: 'Experience',
    CURATED_CORNER: 'Curated Corner',
};

export function PlaceCard({ place }: PlaceCardProps) {
    const content = (
        <motion.article
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-30px' }}
            transition={{ duration: 0.4 }}
            whileHover={{ y: -3 }}
            style={{
                borderRadius: '12px',
                overflow: 'hidden',
                border: '1px solid rgba(245,240,232,0.1)',
                background: 'rgba(255,255,255,0.03)',
                transition: 'border-color 0.3s ease',
            }}
            data-testid="place-card"
        >
            <div
                style={{
                    height: '160px',
                    background: place.coverImageUrl
                        ? `url(${place.coverImageUrl}) center/cover no-repeat`
                        : 'linear-gradient(135deg, #1e1c18 0%, #2a2722 100%)',
                }}
            />

            <div style={{ padding: '14px 16px' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 500, lineHeight: 1.35 }}>
                    {place.title}
                </h3>
                <p
                    style={{
                        fontSize: '0.72rem',
                        opacity: 0.55,
                        marginTop: '4px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                    }}
                >
                    {typeLabels[place.type] ?? place.type}
                </p>
            </div>
        </motion.article>
    );

    if (place.type !== 'HOTEL' || !place.slug) {
        return content;
    }

    return (
        <Link
            href={`/hotels/${place.slug}`}
            style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
            aria-label={place.title}
        >
            {content}
        </Link>
    );
}
