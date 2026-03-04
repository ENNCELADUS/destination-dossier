import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

const { fetchMock, notFoundMock } = vi.hoisted(() => ({
    fetchMock: vi.fn(),
    notFoundMock: vi.fn(() => {
        throw new Error('NEXT_NOT_FOUND');
    }),
}));

vi.mock('@/sanity/client', () => ({
    client: {
        fetch: fetchMock,
    },
}));

vi.mock('next/navigation', () => ({
    notFound: notFoundMock,
}));

import DestinationPage from './page';

describe('Destination dossier page', () => {
    beforeEach(() => {
        fetchMock.mockReset();
        notFoundMock.mockClear();
    });

    it('renders destination editorial content and place lists', async () => {
        fetchMock.mockResolvedValue({
            _id: 'dest-1',
            name: 'Kyoto',
            country: 'Japan',
            slug: 'kyoto',
            tagline: 'Quiet temples and modern design.',
            vibeSummary: 'Best for calm mornings and slow evenings.',
            bestSeason: 'Autumn',
            curatedCorners: [
                {
                    _key: 'corner-1',
                    title: 'Kamo River Sunrise',
                    description: 'A peaceful riverside walk before crowds arrive.',
                },
            ],
            places: [
                { _id: 'place-1', title: 'Aman Kyoto', type: 'HOTEL' },
                { _id: 'place-2', title: 'Nishiki Market', type: 'EXPERIENCE' },
            ],
        });

        const ui = await DestinationPage({ params: { slug: 'kyoto' } });
        render(ui);

        expect(fetchMock).toHaveBeenCalledWith(expect.any(String), { slug: 'kyoto' });
        expect(screen.getByRole('heading', { name: 'Kyoto' })).toBeInTheDocument();
        expect(screen.getByText('Quiet temples and modern design.')).toBeInTheDocument();
        expect(screen.getByText('Autumn')).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Curated Corners' })).toBeInTheDocument();
        expect(screen.getByText('Kamo River Sunrise')).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Where to Stay' })).toBeInTheDocument();
        expect(screen.getByText('Aman Kyoto')).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'More Places' })).toBeInTheDocument();
        expect(screen.getByText('Nishiki Market')).toBeInTheDocument();
    });

    it('renders fallbacks for missing optional editorial fields', async () => {
        fetchMock.mockResolvedValue({
            _id: 'dest-2',
            name: 'Osaka',
            country: 'Japan',
            slug: 'osaka',
            tagline: null,
            vibeSummary: null,
            bestSeason: null,
            curatedCorners: [],
            places: [],
        });

        const ui = await DestinationPage({ params: { slug: 'osaka' } });
        render(ui);

        expect(screen.getByText('Editorial notes coming soon.')).toBeInTheDocument();
        expect(screen.getByText('Season details will be added soon.')).toBeInTheDocument();
        expect(screen.getByText('No curated corners yet.')).toBeInTheDocument();
        expect(screen.getByText('No stays listed yet.')).toBeInTheDocument();
    });

    it('calls notFound for unknown destination slug', async () => {
        fetchMock.mockResolvedValue(null);

        await expect(DestinationPage({ params: { slug: 'unknown' } })).rejects.toThrow('NEXT_NOT_FOUND');
        expect(notFoundMock).toHaveBeenCalledTimes(1);
    });

    it('falls back to runtime artifact when Sanity has no matching destination', async () => {
        fetchMock.mockResolvedValue(null);

        const ui = await DestinationPage({ params: { slug: 'changsha' } });
        render(ui);

        expect(screen.getByRole('heading', { name: 'Changsha' })).toBeInTheDocument();
        expect(notFoundMock).not.toHaveBeenCalled();
    });
});
