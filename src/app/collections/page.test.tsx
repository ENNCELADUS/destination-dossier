import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';

const { fetchMock } = vi.hoisted(() => ({
    fetchMock: vi.fn(),
}));

vi.mock('@/sanity/client', () => ({
    client: {
        fetch: fetchMock,
    },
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

// Mock next/link
vi.mock('next/link', () => ({
    default: ({ children, href, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
        <a href={href} {...rest}>{children}</a>
    ),
}));

import CollectionsPage from './page';

describe('Collections index page', () => {
    beforeEach(() => {
        fetchMock.mockReset();
    });

    afterEach(() => {
        cleanup();
    });

    it('renders a grid of collections', async () => {
        fetchMock.mockResolvedValue([
            {
                _id: 'col-1',
                title: 'Minimalist Retreats',
                slug: 'minimalist-retreats',
                description: 'The most serene design hotels.',
                coverImageUrl: null,
                placeCount: 1,
            },
            {
                _id: 'col-2',
                title: 'Top Breakfasts',
                slug: 'top-breakfasts',
                description: 'Hotels with unforgettable morning spreads.',
                coverImageUrl: null,
                placeCount: 0,
            },
        ]);

        const ui = await CollectionsPage();
        render(ui);

        expect(screen.getByText('The Collections')).toBeInTheDocument();
        expect(screen.getByText('Minimalist Retreats')).toBeInTheDocument();
        expect(screen.getByText('Top Breakfasts')).toBeInTheDocument();
        expect(screen.getByText('1 place')).toBeInTheDocument();
        expect(screen.getAllByTestId('collection-card')).toHaveLength(2);
    });

    it('renders empty state when no collections exist', async () => {
        fetchMock.mockResolvedValue([]);

        const ui = await CollectionsPage();
        render(ui);

        expect(screen.getByText(/Collections are being curated/)).toBeInTheDocument();
    });

    it('handles Sanity fetch failure gracefully', async () => {
        fetchMock.mockRejectedValue(new Error('Network error'));

        const ui = await CollectionsPage();
        render(ui);

        expect(screen.getByText(/Collections are being curated/)).toBeInTheDocument();
    });
});
