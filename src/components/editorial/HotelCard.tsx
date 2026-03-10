'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import type { PlaceSummary } from '@/lib/types';

interface HotelCardProps {
    place: PlaceSummary;
}

function priceTierLabel(tier: number | null | undefined): string {
    if (!tier || tier < 1) return '';
    return '¥'.repeat(Math.min(tier, 5));
}

export function HotelCard({ place }: HotelCardProps) {
    const tierLabel = priceTierLabel(place.priceTier);
    const content = (
        <motion.article
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-30px' }}
            transition={{ duration: 0.45 }}
            whileHover={{ y: -3, boxShadow: '0 8px 28px rgba(0,0,0,0.35)' }}
            style={{
                borderRadius: '12px',
                overflow: 'hidden',
                border: '1px solid rgba(245,240,232,0.1)',
                background: 'rgba(255,255,255,0.03)',
                cursor: 'pointer',
                transition: 'border-color 0.3s ease',
            }}
            data-testid="hotel-card"
        >
            {/* Cover image area */}
            <div
                style={{
                    height: '180px',
                    background: place.coverImageUrl
                        ? `url(${place.coverImageUrl}) center/cover no-repeat`
                        : 'linear-gradient(135deg, #1e1c18 0%, #2a2722 100%)',
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'flex-end',
                    padding: '12px',
                }}
            >
                {tierLabel ? (
                    <span
                        style={{
                            background: 'rgba(15,15,15,0.7)',
                            backdropFilter: 'blur(8px)',
                            padding: '4px 10px',
                            borderRadius: '6px',
                            fontSize: '0.78rem',
                            fontWeight: 500,
                            letterSpacing: '0.06em',
                        }}
                        data-testid="price-tier-badge"
                    >
                        {tierLabel}
                    </span>
                ) : null}
            </div>

            {/* Info */}
            <div style={{ padding: '14px 16px' }}>
                <h3
                    style={{
                        fontSize: '1rem',
                        fontWeight: 500,
                        lineHeight: 1.35,
                    }}
                >
                    {place.title}
                </h3>
                <p
                    style={{
                        fontSize: '0.78rem',
                        opacity: 0.6,
                        marginTop: '4px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                    }}
                >
                    {place.type.replace('_', ' ')}
                </p>
            </div>
        </motion.article>
    );

    if (!place.slug) {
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
