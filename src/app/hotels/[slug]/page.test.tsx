import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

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

vi.mock('next/link', () => ({
    default: ({ children, href, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
        <a href={href} {...rest}>{children}</a>
    ),
}));

vi.mock('framer-motion', () => ({
    motion: {
        main: ({ children, ...rest }: React.HTMLAttributes<HTMLElement>) => <main {...rest}>{children}</main>,
        section: ({ children, ...rest }: React.HTMLAttributes<HTMLElement>) => <section {...rest}>{children}</section>,
        article: ({ children, ...rest }: React.HTMLAttributes<HTMLElement>) => <article {...rest}>{children}</article>,
        div: ({ children, ...rest }: React.HTMLAttributes<HTMLDivElement>) => <div {...rest}>{children}</div>,
    },
    useReducedMotion: () => false,
}));

import HotelDetailPage, { generateMetadata } from './page';

describe('Hotel detail page', () => {
    beforeEach(() => {
        fetchMock.mockReset();
        notFoundMock.mockReset();
    });

    afterEach(() => {
        cleanup();
    });

    it('renders the hotel scorecard sections', async () => {
        fetchMock.mockResolvedValue({
            _id: 'hotel-1',
            title: 'Aman Kyoto',
            slug: 'aman-kyoto',
            type: 'HOTEL',
            coverImageUrl: 'https://cdn.example.com/aman-cover.jpg',
            gallery: [
                { _key: 'gallery-1', url: 'https://cdn.example.com/aman-room.jpg' },
                { _key: 'gallery-2', url: 'https://cdn.example.com/aman-bath.jpg' },
            ],
            description: [
                {
                    _key: 'block-1',
                    _type: 'block',
                    style: 'normal',
                    children: [{ _key: 'span-1', _type: 'span', text: 'Forest-edge stillness with exacting service.', marks: [] }],
                    markDefs: [],
                },
            ],
            priceTier: 5,
            stayDateLabel: 'April 2025',
            destination: {
                name: 'Kyoto',
                slug: 'kyoto',
                country: 'Japan',
            },
            scorecard: {
                dimensions: {
                    design: 9.5,
                    service: 9,
                    location: 8.5,
                    food: 9,
                    value: 7.5,
                    amenities: 8,
                    view: 9.5,
                    sleepQuality: 9,
                },
                pros: ['Exceptional arrival sequence', 'Strong breakfast', 'Silent rooms'],
                cons: ['Remote from central Kyoto'],
                worthItIndex: 'yes',
                verdict: 'Yes, if you want a resort reset rather than a city-base hotel.',
            },
        });

        const ui = await HotelDetailPage({ params: Promise.resolve({ slug: 'aman-kyoto' }) });
        render(ui);

        expect(screen.getByRole('heading', { level: 1, name: 'Aman Kyoto' })).toBeInTheDocument();
        expect(screen.getByText('At a Glance')).toBeInTheDocument();
        expect(screen.getByText('Scorecard')).toBeInTheDocument();
        expect(screen.getByText('Breakdown')).toBeInTheDocument();
        expect(screen.getByText('Gallery')).toBeInTheDocument();
        expect(screen.getByText('Dates')).toBeInTheDocument();
        expect(screen.getByText('April 2025')).toBeInTheDocument();
        expect(screen.getByText('¥¥¥¥¥')).toBeInTheDocument();
        expect(screen.getByText('Worth it?')).toBeInTheDocument();
        expect(screen.getByText('Yes')).toBeInTheDocument();
        expect(screen.getByText('Exceptional arrival sequence')).toBeInTheDocument();
        expect(screen.getByText('Remote from central Kyoto')).toBeInTheDocument();
        expect(screen.getByText('Forest-edge stillness with exacting service.')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: /Kyoto/i })).toHaveAttribute('href', '/destinations/kyoto');
        expect(screen.getByTestId('hotel-radar-chart')).toBeInTheDocument();
        expect(screen.getByRole('img', { name: 'Aman Kyoto detail 1' })).toBeInTheDocument();
    });

    it('calls notFound when the hotel slug does not resolve', async () => {
        fetchMock.mockResolvedValue(null);

        await expect(HotelDetailPage({ params: Promise.resolve({ slug: 'missing-hotel' }) })).rejects.toThrow('NEXT_NOT_FOUND');
        expect(notFoundMock).toHaveBeenCalledTimes(1);
    });

    it('maps legacy boolean worthItIndex values to the badge labels', async () => {
        fetchMock.mockResolvedValue({
            _id: 'hotel-legacy',
            title: 'Aman Kyoto',
            slug: 'aman-kyoto',
            type: 'HOTEL',
            gallery: [],
            description: [],
            priceTier: 4,
            stayDateLabel: 'April 2025',
            destination: {
                name: 'Kyoto',
                slug: 'kyoto',
                country: 'Japan',
            },
            scorecard: {
                dimensions: {
                    design: 10,
                    service: 9,
                    location: 8,
                    food: 9,
                    value: 7,
                    amenities: 8,
                    view: 10,
                    sleepQuality: 9,
                },
                pros: [],
                cons: [],
                worthItIndex: true,
                verdict: 'Still worth the trip.',
            },
        });

        const ui = await HotelDetailPage({ params: Promise.resolve({ slug: 'aman-kyoto' }) });
        render(ui);

        expect(screen.getByText('Yes')).toBeInTheDocument();
    });

    it('lets fetch failures surface instead of converting them to notFound', async () => {
        fetchMock.mockRejectedValue(new Error('Sanity unavailable'));

        await expect(HotelDetailPage({ params: Promise.resolve({ slug: 'aman-kyoto' }) })).rejects.toThrow('Sanity unavailable');
        expect(notFoundMock).not.toHaveBeenCalled();
    });

    it('builds hotel metadata from the scorecard entry', async () => {
        fetchMock.mockResolvedValue({
            _id: 'hotel-1',
            title: 'Aman Kyoto',
            slug: 'aman-kyoto',
            type: 'HOTEL',
            coverImageUrl: 'https://cdn.example.com/aman-cover.jpg',
            gallery: [],
            description: [],
            destination: {
                name: 'Kyoto',
                slug: 'kyoto',
                country: 'Japan',
            },
            scorecard: {
                dimensions: {
                    design: 10,
                    service: 9,
                    location: 8,
                    food: 9,
                    value: 7,
                    amenities: 8,
                    view: 10,
                    sleepQuality: 9,
                },
                pros: [],
                cons: [],
                worthItIndex: 'yes',
                verdict: 'Yes, if you want a resort reset rather than a city-base hotel.',
            },
        });

        const metadata = await generateMetadata({ params: Promise.resolve({ slug: 'aman-kyoto' }) });

        expect(metadata.title).toBe('Aman Kyoto');
        expect(metadata.description).toContain('Kyoto');
        expect(metadata.alternates?.canonical).toBe('/hotels/aman-kyoto');
        expect(metadata.openGraph?.images).toEqual(['https://cdn.example.com/aman-cover.jpg']);
    });

    it('renders scorecards backed by legacy vibe data', async () => {
        fetchMock.mockResolvedValue({
            _id: 'hotel-legacy-vibe',
            title: 'Aman Kyoto',
            slug: 'aman-kyoto',
            type: 'HOTEL',
            gallery: [],
            description: [],
            destination: {
                name: 'Kyoto',
                slug: 'kyoto',
                country: 'Japan',
            },
            scorecard: {
                dimensions: {
                    design: 10,
                    service: 9,
                    location: 8,
                    food: 9,
                    value: 7,
                    amenities: 8,
                    vibe: 10,
                    sleepQuality: 9,
                },
                pros: ['Strong breakfast'],
                cons: [],
                worthItIndex: 'yes',
                verdict: 'Legacy scorecards should still render.',
            },
        });

        const ui = await HotelDetailPage({ params: Promise.resolve({ slug: 'aman-kyoto' }) });
        render(ui);

        expect(screen.getByText('Legacy scorecards should still render.')).toBeInTheDocument();
        expect(screen.getByTestId('hotel-radar-chart')).toBeInTheDocument();
    });
});
