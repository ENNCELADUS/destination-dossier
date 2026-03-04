'use client';

import type { DestinationOption } from './atlas-map-helpers';

interface MapDestinationListProps {
    destinations: DestinationOption[];
    selectedDestinationSlug: string | null;
    selectedDestinationName: string | null;
    onSelectDestination: (slug: string) => void;
    onOpenSelectedDestination: () => void;
}

export function MapDestinationList({
    destinations,
    selectedDestinationSlug,
    selectedDestinationName,
    onSelectDestination,
    onOpenSelectedDestination,
}: MapDestinationListProps) {
    return (
        <aside
            aria-label="Destination navigation"
            data-testid="destination-navigation"
            style={{
                position: 'absolute',
                right: 20,
                top: 20,
                zIndex: 30,
                width: 'min(280px, calc(100vw - 40px))',
                maxHeight: 'calc(100vh - 40px)',
                overflowY: 'auto',
                borderRadius: 14,
                padding: 14,
                background: 'rgba(12, 12, 12, 0.78)',
                border: '1px solid rgba(245, 240, 232, 0.16)',
                color: '#f5f0e8',
            }}
        >
            <h2 style={{ margin: 0, fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Destinations
            </h2>
            <div style={{ marginTop: 10, display: 'grid', gap: 8 }}>
                {destinations.map((destination) => {
                    const active = destination.slug === selectedDestinationSlug;
                    return (
                        <button
                            key={destination.slug}
                            type="button"
                            aria-label={destination.name}
                            aria-pressed={active}
                            onClick={() => onSelectDestination(destination.slug)}
                            style={{
                                textAlign: 'left',
                                borderRadius: 10,
                                padding: '8px 10px',
                                border: active
                                    ? '1px solid rgba(245,240,232,0.9)'
                                    : '1px solid rgba(245,240,232,0.24)',
                                background: active
                                    ? 'rgba(245,240,232,0.18)'
                                    : 'rgba(245,240,232,0.06)',
                                color: '#f5f0e8',
                                cursor: 'pointer',
                            }}
                        >
                            {destination.name}
                            <span style={{ opacity: 0.7 }}> {destination.country}</span>
                        </button>
                    );
                })}
                {destinations.length === 0 ? (
                    <p style={{ margin: 0, fontSize: 12, opacity: 0.75 }}>
                        No destinations available for selected filters.
                    </p>
                ) : null}
            </div>
            {selectedDestinationSlug && selectedDestinationName ? (
                <button
                    type="button"
                    onClick={onOpenSelectedDestination}
                    style={{
                        marginTop: 12,
                        width: '100%',
                        borderRadius: 999,
                        padding: '8px 10px',
                        border: '1px solid rgba(245,240,232,0.7)',
                        background: 'rgba(245,240,232,0.2)',
                        color: '#f5f0e8',
                        cursor: 'pointer',
                    }}
                >
                    Open {selectedDestinationName} dossier
                </button>
            ) : null}
        </aside>
    );
}
