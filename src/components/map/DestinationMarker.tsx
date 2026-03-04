'use client';

import { motion } from 'framer-motion';

interface DestinationMarkerProps {
    name: string;
    slug: string;
    onClick: (slug: string) => void;
}

/**
 * An animated map marker for a single destination point.
 * Uses Framer Motion for entrance animation and hover effects.
 */
export function DestinationMarker({ name, slug, onClick }: DestinationMarkerProps) {
    return (
        <motion.div
            role="button"
            tabIndex={0}
            aria-label={`Navigate to ${name}`}
            data-testid={`destination-marker-${slug}`}
            className="destination-marker"
            onClick={() => onClick(slug)}
            onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onClick(slug);
                }
            }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.15 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        >
            {/* Outer ring */}
            <div
                style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.2)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    border: '2px solid rgba(255, 255, 255, 0.6)',
                    boxShadow: '0 2px 12px rgba(0,0,0,0.25)',
                }}
            >
                {/* Inner dot */}
                <div
                    style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: '#f5f0e8',
                    }}
                />
            </div>
            {/* Label */}
            <span
                style={{
                    position: 'absolute',
                    top: '100%',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    marginTop: 4,
                    whiteSpace: 'nowrap',
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    color: '#f5f0e8',
                    textShadow: '0 1px 4px rgba(0,0,0,0.6)',
                    pointerEvents: 'none',
                }}
            >
                {name}
            </span>
        </motion.div>
    );
}
