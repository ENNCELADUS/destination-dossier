import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MapSidebarFilters } from './MapSidebarFilters';
import type { MapFilterTag } from '@/lib/types';

afterEach(() => {
    cleanup();
});

describe('MapSidebarFilters', () => {
    it('renders country and tag filter controls', () => {
        render(
            <MapSidebarFilters
                countries={['France', 'Japan']}
                selectedCountries={[]}
                selectedTags={[]}
                onToggleCountry={vi.fn()}
                onToggleTag={vi.fn()}
                onClearSelection={vi.fn()}
            />,
        );

        expect(screen.getByTestId('map-sidebar')).toBeInTheDocument();
        expect(screen.getByTestId('filter-country-France')).toBeInTheDocument();
        expect(screen.getByTestId('filter-country-Japan')).toBeInTheDocument();
        expect(screen.getByTestId('filter-tag-design-hotel')).toBeInTheDocument();
        expect(screen.getByTestId('filter-tag-nature')).toBeInTheDocument();
    });

    it('invokes callbacks on filter interactions', () => {
        const onToggleCountry = vi.fn();
        const onToggleTag = vi.fn();

        render(
            <MapSidebarFilters
                countries={['France']}
                selectedCountries={[]}
                selectedTags={[]}
                onToggleCountry={onToggleCountry}
                onToggleTag={onToggleTag}
                onClearSelection={vi.fn()}
            />,
        );

        fireEvent.click(screen.getByTestId('filter-country-France'));
        fireEvent.click(screen.getByTestId('filter-tag-culture'));

        expect(onToggleCountry).toHaveBeenCalledWith('France');
        expect(onToggleTag).toHaveBeenCalledWith('culture');
    });

    it('shows selection label and clear control for selected destination', () => {
        const onClearSelection = vi.fn();

        render(
            <MapSidebarFilters
                countries={['Japan']}
                selectedCountries={['Japan']}
                selectedTags={['stay' as MapFilterTag]}
                selectedDestinationName="Kyoto"
                onToggleCountry={vi.fn()}
                onToggleTag={vi.fn()}
                onClearSelection={onClearSelection}
            />,
        );

        expect(screen.getByTestId('selected-destination-label')).toHaveTextContent(
            'Selected city: Kyoto',
        );

        fireEvent.click(screen.getByTestId('clear-destination-selection'));
        expect(onClearSelection).toHaveBeenCalled();
    });
});
