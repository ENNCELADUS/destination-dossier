import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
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

// Mock framer-motion
type MotionHtmlProps<T extends HTMLElement> = React.HTMLAttributes<T> & {
    initial?: unknown;
    animate?: unknown;
    exit?: unknown;
    transition?: unknown;
    whileInView?: unknown;
    whileHover?: unknown;
    viewport?: unknown;
};

function stripMotionProps<T extends HTMLElement>(
    props: MotionHtmlProps<T>,
): React.HTMLAttributes<T> {
    const { initial, animate, exit, transition, whileInView, whileHover, viewport, ...rest } = props;
    void initial;
    void animate;
    void exit;
    void transition;
    void whileInView;
    void whileHover;
    void viewport;
    return rest;
}

vi.mock('framer-motion', () => ({
    motion: {
        main: (props: MotionHtmlProps<HTMLElement>) => (
            <main {...stripMotionProps<HTMLElement>(props)} />
        ),
        article: (props: MotionHtmlProps<HTMLElement>) => (
            <article {...stripMotionProps<HTMLElement>(props)} />
        ),
    },
    useReducedMotion: () => false,
}));

import CollectionDetailPage, { generateMetadata } from './page';

describe('Collection detail page', () => {
    beforeEach(() => {
        fetchMock.mockReset();
        notFoundMock.mockClear();
    });

    afterEach(() => {
        cleanup();
    });

    it('renders collection with its places', async () => {
        fetchMock.mockResolvedValue({
            _id: 'col-1',
            title: 'Minimalist Retreats',
            slug: 'minimalist-retreats',
            description: 'The most serene design hotels.',
            coverImageUrl: null,
            mediaGallery: [],
            places: [
                { _id: 'p1', title: 'Aman Kyoto', type: 'HOTEL', slug: 'aman-kyoto' },
                { _id: 'p2', title: 'Beniya Mukayu', type: 'HOTEL' },
            ],
        });

        const ui = await CollectionDetailPage({ params: Promise.resolve({ slug: 'minimalist-retreats' }) });
        render(ui);

        expect(screen.getByText('Minimalist Retreats')).toBeInTheDocument();
        expect(screen.getByText('The most serene design hotels.')).toBeInTheDocument();
        expect(screen.getByText('Aman Kyoto')).toBeInTheDocument();
        expect(screen.getByText('Beniya Mukayu')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: /Aman Kyoto/i })).toHaveAttribute('href', '/hotels/aman-kyoto');
    });

    it('renders a mixed media gallery with Sanity images and Mux videos', async () => {
        fetchMock.mockResolvedValue({
            _id: 'col-1',
            title: 'Minimalist Retreats',
            slug: 'minimalist-retreats',
            description: 'The most serene design hotels.',
            coverImageUrl: 'https://cdn.example.com/cover.jpg',
            mediaGallery: [
                {
                    _key: 'media-1',
                    mediaType: 'image',
                    imageUrl: 'https://cdn.example.com/gallery-1.jpg',
                    alt: 'Stone bath with a mountain view',
                    caption: 'An onsen framed by cedar and mist.',
                },
                {
                    _key: 'media-2',
                    mediaType: 'muxVideo',
                    muxPlaybackId: 'mux-playback-123',
                    posterImageUrl: 'https://cdn.example.com/poster.jpg',
                    alt: 'Walkthrough video poster',
                    caption: 'A short walkthrough of the arrival sequence.',
                },
            ],
            places: [],
        });

        const ui = await CollectionDetailPage({ params: Promise.resolve({ slug: 'minimalist-retreats' }) });
        render(ui);

        expect(screen.getByRole('heading', { level: 2, name: 'Gallery' })).toBeInTheDocument();
        expect(screen.getByRole('img', { name: 'Stone bath with a mountain view' })).toBeInTheDocument();
        expect(screen.getByText('An onsen framed by cedar and mist.')).toBeInTheDocument();
        expect(screen.getByTestId('collection-video-mux-playback-123')).toHaveAttribute(
            'src',
            'https://player.mux.com/mux-playback-123',
        );
        expect(screen.getByText('A short walkthrough of the arrival sequence.')).toBeInTheDocument();
    });

    it('falls back to the cover image when no gallery items are available', async () => {
        fetchMock.mockResolvedValue({
            _id: 'col-1',
            title: 'Minimalist Retreats',
            slug: 'minimalist-retreats',
            description: 'The most serene design hotels.',
            coverImageUrl: 'https://cdn.example.com/cover.jpg',
            mediaGallery: [],
            places: [],
        });

        const ui = await CollectionDetailPage({ params: Promise.resolve({ slug: 'minimalist-retreats' }) });
        render(ui);

        expect(screen.getByRole('img', { name: 'Minimalist Retreats cover image' })).toBeInTheDocument();
        expect(screen.getByText('Collection cover image')).toBeInTheDocument();
    });

    it('calls notFound for unknown collection slug', async () => {
        fetchMock.mockResolvedValue(null);

        await expect(
            CollectionDetailPage({ params: Promise.resolve({ slug: 'nonexistent' }) })
        ).rejects.toThrow('NEXT_NOT_FOUND');
        expect(notFoundMock).toHaveBeenCalledTimes(1);
    });

    it('renders empty state when collection has no places', async () => {
        fetchMock.mockResolvedValue({
            _id: 'col-3',
            title: 'Empty Collection',
            slug: 'empty',
            description: 'Nothing here yet.',
            coverImageUrl: null,
            mediaGallery: [],
            places: [],
        });

        const ui = await CollectionDetailPage({ params: Promise.resolve({ slug: 'empty' }) });
        render(ui);

        expect(screen.getByText(/No places in this collection yet/)).toBeInTheDocument();
    });

    it('builds collection metadata from editorial content', async () => {
        fetchMock.mockResolvedValue({
            _id: 'col-1',
            title: 'Minimalist Retreats',
            slug: 'minimalist-retreats',
            description: 'The most serene design hotels.',
            coverImageUrl: 'https://cdn.example.com/cover.jpg',
            mediaGallery: [],
            places: [],
        });

        const metadata = await generateMetadata({ params: Promise.resolve({ slug: 'minimalist-retreats' }) });

        expect(metadata.title).toBe('Minimalist Retreats');
        expect(metadata.description).toContain('serene design hotels');
        expect(metadata.alternates?.canonical).toBe('/collections/minimalist-retreats');
        expect(metadata.openGraph?.images).toEqual(['https://cdn.example.com/cover.jpg']);
    });
});
