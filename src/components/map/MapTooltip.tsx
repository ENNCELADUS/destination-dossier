'use client';

import { AnimatePresence, motion } from 'framer-motion';

interface MapTooltipProps {
    name: string;
    subtitle?: string;
    vibeSummary?: string;
    coverImageUrl?: string;
    x: number;
    y: number;
    visible: boolean;
}

const TOOLTIP_OFFSET_X = 16;
const TOOLTIP_OFFSET_Y = -8;

/**
 * A glassmorphism hover card that reveals destination/place context
 * when hovering over an interactive map pin.
 */
export function MapTooltip({
    name,
    subtitle,
    vibeSummary,
    coverImageUrl,
    x,
    y,
    visible,
}: MapTooltipProps) {
    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    data-testid="map-tooltip"
                    className="map-tooltip"
                    initial={{ opacity: 0, scale: 0.92, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92, y: 6 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    style={{
                        position: 'fixed',
                        left: x + TOOLTIP_OFFSET_X,
                        top: y + TOOLTIP_OFFSET_Y,
                        pointerEvents: 'none',
                        zIndex: 50,
                        width: 260,
                        borderRadius: 12,
                        overflow: 'hidden',
                        background: 'rgba(15, 15, 15, 0.85)',
                        backdropFilter: 'blur(16px)',
                        WebkitBackdropFilter: 'blur(16px)',
                        border: '1px solid rgba(245, 240, 232, 0.12)',
                        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
                    }}
                >
                    {coverImageUrl && (
                        <div
                            data-testid="tooltip-image"
                            style={{
                                width: '100%',
                                height: 140,
                                backgroundImage: `url(${coverImageUrl})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                            }}
                        >
                            <div
                                style={{
                                    position: 'absolute',
                                    bottom: 0,
                                    left: 0,
                                    right: 0,
                                    height: 48,
                                    background:
                                        'linear-gradient(to top, rgba(15,15,15,0.85), transparent)',
                                }}
                            />
                        </div>
                    )}

                    <div style={{ padding: '12px 14px 14px' }}>
                        <h3
                            data-testid="tooltip-name"
                            style={{
                                margin: 0,
                                fontSize: 14,
                                fontWeight: 700,
                                letterSpacing: '0.04em',
                                textTransform: 'uppercase',
                                color: '#f5f0e8',
                                lineHeight: 1.3,
                            }}
                        >
                            {name}
                        </h3>

                        {subtitle && (
                            <p
                                data-testid="tooltip-subtitle"
                                style={{
                                    margin: '5px 0 0',
                                    fontSize: 11,
                                    lineHeight: 1.4,
                                    color: 'rgba(212, 207, 196, 0.92)',
                                }}
                            >
                                {subtitle}
                            </p>
                        )}

                        {vibeSummary && (
                            <p
                                data-testid="tooltip-vibe"
                                style={{
                                    margin: '6px 0 0',
                                    fontSize: 12,
                                    lineHeight: 1.5,
                                    color: 'rgba(212, 207, 196, 0.85)',
                                    display: '-webkit-box',
                                    WebkitLineClamp: 3,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden',
                                }}
                            >
                                {vibeSummary}
                            </p>
                        )}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
