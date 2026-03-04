'use client';

import { FILTER_TAG_LABELS } from '@/lib/map-filters';
import type { MapFilterTag } from '@/lib/types';

interface MapSidebarFiltersProps {
    countries: string[];
    selectedCountries: string[];
    selectedTags: MapFilterTag[];
    selectedDestinationName?: string | null;
    onToggleCountry: (country: string) => void;
    onToggleTag: (tag: MapFilterTag) => void;
    onClearSelection: () => void;
}

const TAG_ORDER: MapFilterTag[] = [
    'design-hotel',
    'nature',
    'food',
    'culture',
    'stay',
];

function isActive(value: string, selected: string[]): boolean {
    return selected.some((item) => item.toLowerCase() === value.toLowerCase());
}

export function MapSidebarFilters({
    countries,
    selectedCountries,
    selectedTags,
    selectedDestinationName,
    onToggleCountry,
    onToggleTag,
    onClearSelection,
}: MapSidebarFiltersProps) {
    return (
        <aside
            data-testid="map-sidebar"
            style={{
                position: 'absolute',
                top: 20,
                left: 20,
                zIndex: 30,
                width: 'min(300px, calc(100vw - 40px))',
                maxHeight: 'calc(100vh - 40px)',
                overflowY: 'auto',
                borderRadius: 14,
                padding: 16,
                background: 'rgba(12, 12, 12, 0.78)',
                border: '1px solid rgba(245, 240, 232, 0.16)',
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
                color: '#f5f0e8',
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <h2 style={{ margin: 0, fontSize: 14, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    Filters
                </h2>
                {selectedDestinationName && (
                    <button
                        type="button"
                        data-testid="clear-destination-selection"
                        onClick={onClearSelection}
                        style={{
                            fontSize: 11,
                            color: '#f5f0e8',
                            background: 'rgba(245,240,232,0.1)',
                            border: '1px solid rgba(245,240,232,0.2)',
                            borderRadius: 999,
                            padding: '4px 10px',
                            cursor: 'pointer',
                        }}
                    >
                        Clear city
                    </button>
                )}
            </div>

            {selectedDestinationName && (
                <p data-testid="selected-destination-label" style={{ margin: '10px 0 0', fontSize: 12, opacity: 0.8 }}>
                    Selected city: {selectedDestinationName}
                </p>
            )}

            <section style={{ marginTop: 16 }}>
                <h3 style={{ margin: 0, fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.82 }}>
                    Countries
                </h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                    {countries.map((country) => {
                        const active = isActive(country, selectedCountries);
                        return (
                            <button
                                key={country}
                                type="button"
                                data-testid={`filter-country-${country}`}
                                aria-pressed={active}
                                onClick={() => onToggleCountry(country)}
                                style={{
                                    borderRadius: 999,
                                    padding: '6px 10px',
                                    border: active
                                        ? '1px solid rgba(245,240,232,0.9)'
                                        : '1px solid rgba(245,240,232,0.3)',
                                    background: active
                                        ? 'rgba(245,240,232,0.18)'
                                        : 'rgba(245,240,232,0.06)',
                                    color: '#f5f0e8',
                                    fontSize: 12,
                                    cursor: 'pointer',
                                }}
                            >
                                {country}
                            </button>
                        );
                    })}
                </div>
            </section>

            <section style={{ marginTop: 16 }}>
                <h3 style={{ margin: 0, fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.82 }}>
                    Experience tags
                </h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                    {TAG_ORDER.map((tag) => {
                        const active = selectedTags.includes(tag);
                        return (
                            <button
                                key={tag}
                                type="button"
                                data-testid={`filter-tag-${tag}`}
                                aria-pressed={active}
                                onClick={() => onToggleTag(tag)}
                                style={{
                                    borderRadius: 999,
                                    padding: '6px 10px',
                                    border: active
                                        ? '1px solid rgba(245,240,232,0.9)'
                                        : '1px solid rgba(245,240,232,0.3)',
                                    background: active
                                        ? 'rgba(245,240,232,0.18)'
                                        : 'rgba(245,240,232,0.06)',
                                    color: '#f5f0e8',
                                    fontSize: 12,
                                    cursor: 'pointer',
                                }}
                            >
                                {FILTER_TAG_LABELS[tag]}
                            </button>
                        );
                    })}
                </div>
            </section>
        </aside>
    );
}
