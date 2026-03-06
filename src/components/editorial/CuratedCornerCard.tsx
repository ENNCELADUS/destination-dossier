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
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.5 }}
            whileHover={{ y: -4 }}
            style={{
                position: 'relative',
                borderRadius: '14px',
                overflow: 'hidden',
                minHeight: hasImage ? '320px' : '180px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                background: hasImage
                    ? `linear-gradient(to top, rgba(15,15,15,0.88) 0%, rgba(15,15,15,0.3) 50%, transparent 100%), url(${corner.imageUrl}) center/cover no-repeat`
                    : 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(245,240,232,0.1)',
                cursor: 'default',
                transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
            }}
            data-testid="curated-corner-card"
        >
            <div style={{ padding: 'clamp(16px, 3vw, 24px)', position: 'relative', zIndex: 1 }}>
                <h3
                    style={{
                        fontSize: '1.15rem',
                        fontWeight: 500,
                        lineHeight: 1.35,
                        marginBottom: corner.description ? '8px' : 0,
                    }}
                >
                    {corner.title}
                </h3>
                {corner.description ? (
                    <p
                        style={{
                            fontSize: '0.88rem',
                            lineHeight: 1.65,
                            opacity: 0.82,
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
