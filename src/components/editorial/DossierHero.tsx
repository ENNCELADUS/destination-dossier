'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';

interface DossierHeroProps {
    name: string;
    country: string;
    tagline: string;
    heroImageUrl?: string | null;
    heroImageAlt?: string | null;
}

export function DossierHero({ name, country, tagline, heroImageUrl, heroImageAlt }: DossierHeroProps) {
    const sectionStyle: React.CSSProperties = {
        minHeight: '80vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #1a1816 0%, #0f0f0f 100%)',
    };

    return (
        <section style={sectionStyle} data-testid="dossier-hero">
            {heroImageUrl ? (
                <>
                    <Image
                        src={heroImageUrl}
                        alt={heroImageAlt ?? ''}
                        fill
                        priority
                        sizes="100vw"
                        style={{ objectFit: 'cover' }}
                    />
                    <div
                        aria-hidden="true"
                        style={{
                            position: 'absolute',
                            inset: 0,
                            background:
                                'linear-gradient(to top, rgba(15,15,15,0.92) 0%, rgba(15,15,15,0.55) 40%, rgba(15,15,15,0.15) 100%)',
                        }}
                    />
                </>
            ) : null}

            <div
                style={{
                    position: 'relative',
                    zIndex: 1,
                    maxWidth: '960px',
                    margin: '0 auto',
                    width: '100%',
                    padding: 'clamp(40px, 7vw, 96px) clamp(24px, 5vw, 64px)',
                    paddingBottom: 'clamp(48px, 6vw, 80px)',
                }}
            >
                <motion.p
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 0.8, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    style={{
                        letterSpacing: '0.14em',
                        textTransform: 'uppercase',
                        fontSize: '0.75rem',
                        fontWeight: 500,
                        marginBottom: '8px',
                    }}
                >
                    {country}
                </motion.p>

                <motion.h1
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.2 }}
                    style={{
                        fontSize: 'clamp(2.6rem, 8vw, 5rem)',
                        fontWeight: 300,
                        letterSpacing: '-0.02em',
                        lineHeight: 1.05,
                    }}
                >
                    {name}
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 0.88, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.45 }}
                    style={{
                        marginTop: '16px',
                        maxWidth: 640,
                        fontSize: '1.1rem',
                        lineHeight: 1.65,
                        fontWeight: 300,
                    }}
                >
                    {tagline}
                </motion.p>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.45 }}
                    transition={{ duration: 1, delay: 1.2 }}
                    style={{
                        marginTop: '32px',
                        fontSize: '0.75rem',
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase',
                    }}
                    aria-hidden="true"
                >
                    ↓ Scroll to explore
                </motion.div>
            </div>
        </section>
    );
}

export function DossierHeroFade() {
    return <div className="dossier-hero-fade" aria-hidden="true" />;
}
