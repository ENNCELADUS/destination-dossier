'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import type { CollectionSummary } from '@/lib/types';

interface CollectionCardProps {
    collection: CollectionSummary;
}

export function CollectionCard({ collection }: CollectionCardProps) {
    return (
        <Link href={`/collections/${collection.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <motion.article
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45 }}
                whileHover={{ y: -5, boxShadow: '0 12px 36px rgba(0,0,0,0.4)' }}
                style={{
                    borderRadius: '14px',
                    overflow: 'hidden',
                    position: 'relative',
                    minHeight: '280px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    background: collection.coverImageUrl
                        ? `linear-gradient(to top, rgba(15,15,15,0.9) 0%, rgba(15,15,15,0.35) 50%, transparent 100%), url(${collection.coverImageUrl}) center/cover no-repeat`
                        : 'linear-gradient(135deg, #1e1c18 0%, #2a2722 100%)',
                    border: '1px solid rgba(245,240,232,0.1)',
                    cursor: 'pointer',
                    transition: 'border-color 0.3s ease',
                }}
                data-testid="collection-card"
            >
                <div style={{ padding: 'clamp(18px, 3vw, 28px)', position: 'relative', zIndex: 1 }}>
                    <h2
                        style={{
                            fontSize: '1.3rem',
                            fontWeight: 500,
                            lineHeight: 1.3,
                            marginBottom: '6px',
                        }}
                    >
                        {collection.title}
                    </h2>
                    <p
                        style={{
                            fontSize: '0.85rem',
                            lineHeight: 1.55,
                            opacity: 0.72,
                            fontWeight: 300,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                        }}
                    >
                        {collection.description}
                    </p>
                    {collection.placeCount > 0 ? (
                        <p
                            style={{
                                fontSize: '0.72rem',
                                opacity: 0.45,
                                marginTop: '10px',
                                textTransform: 'uppercase',
                                letterSpacing: '0.1em',
                            }}
                        >
                            {collection.placeCount} {collection.placeCount === 1 ? 'place' : 'places'}
                        </p>
                    ) : null}
                </div>
            </motion.article>
        </Link>
    );
}
