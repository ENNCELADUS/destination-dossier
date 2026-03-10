'use client';

import { motion } from 'framer-motion';
import type { CuratedCorner } from '@/lib/types';

interface CuratedCornerCardProps {
    corner: CuratedCorner;
}

export function CuratedCornerCard({ corner }: CuratedCornerCardProps) {
    const hasImage = Boolean(corner.imageUrl);

    return (
        <motion.article
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.5 }}
            whileHover={{ y: -3 }}
            style={{
                position: 'relative',
                borderRadius: '10px',
                overflow: 'hidden',
                minHeight: hasImage ? '280px' : '180px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                background: hasImage
                    ? `linear-gradient(to top, rgba(15,15,15,0.9) 0%, rgba(15,15,15,0.35) 50%, transparent 100%), url(${corner.imageUrl}) center/cover no-repeat`
                    : 'rgba(255,255,255,0.025)',
                border: '1px solid rgba(245,240,232,0.07)',
                cursor: 'default',
                transition: 'border-color 0.3s ease',
            }}
            data-testid="curated-corner-card"
        >
            <div style={{ padding: 'clamp(16px, 3vw, 24px)', position: 'relative', zIndex: 1 }}>
                <h3
                    style={{
                        fontSize: '1.05rem',
                        fontWeight: 500,
                        lineHeight: 1.4,
                        marginBottom: corner.description ? '6px' : 0,
                    }}
                >
                    {corner.title}
                </h3>
                {corner.description ? (
                    <p
                        style={{
                            fontSize: '0.84rem',
                            lineHeight: 1.7,
                            opacity: 0.7,
                            fontWeight: 300,
                        }}
                    >
                        {corner.description}
                    </p>
                ) : null}
            </div>
        </motion.article>
    );
}
