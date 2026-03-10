import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, within } from '@testing-library/react';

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

// Mock framer-motion to avoid animation issues in tests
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
    const {
        initial,
        animate,
        exit,
        transition,
        whileInView,
        whileHover,
        viewport,
        ...rest
    } = props;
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
        main: ({ children, ...rest }: MotionHtmlProps<HTMLElement>) => (
            <main {...stripMotionProps<HTMLElement>(rest)}>{children}</main>
        ),
        p: ({ children, ...rest }: MotionHtmlProps<HTMLParagraphElement>) => (
            <p {...stripMotionProps<HTMLParagraphElement>(rest)}>{children}</p>
        ),
        h1: ({ children, ...rest }: MotionHtmlProps<HTMLHeadingElement>) => (
            <h1 {...stripMotionProps<HTMLHeadingElement>(rest)}>{children}</h1>
        ),
        div: ({ children, ...rest }: MotionHtmlProps<HTMLDivElement>) => (
            <div {...stripMotionProps<HTMLDivElement>(rest)}>{children}</div>
        ),
        article: ({ children, ...rest }: MotionHtmlProps<HTMLElement>) => (
            <article {...stripMotionProps<HTMLElement>(rest)}>{children}</article>
        ),
    },
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    useReducedMotion: () => false,
}));

import DestinationPage, { generateMetadata } from './page';

describe('Destination dossier page', () => {
    let consoleErrorSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
        fetchMock.mockReset();
        notFoundMock.mockClear();
        consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        cleanup();
        consoleErrorSpy.mockRestore();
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
            heroImageUrl: 'https://cdn.example.com/kyoto-hero.jpg',
            heroImageAlt: 'Kyoto skyline at dusk',
            curatedCorners: [
                {
                    _key: 'corner-1',
                    title: 'Kamo River Sunrise',
                    description: 'A peaceful riverside walk before crowds arrive.',
                },
            ],
            places: [
                { _id: 'place-1', title: 'Aman Kyoto', type: 'HOTEL', slug: 'aman-kyoto', priceTier: 4 },
                { _id: 'place-2', title: 'Nishiki Market', type: 'EXPERIENCE' },
            ],
        });

        const ui = await DestinationPage({ params: Promise.resolve({ slug: 'kyoto' }) });
        render(ui);

        expect(fetchMock).toHaveBeenCalledWith(expect.any(String), { slug: 'kyoto' });
        expect(screen.getByText('Kyoto')).toBeInTheDocument();
        expect(screen.getByText('Quiet temples and modern design.')).toBeInTheDocument();
        expect(screen.getByText(/Autumn/)).toBeInTheDocument();
        expect(screen.getByText('Kamo River Sunrise')).toBeInTheDocument();
        expect(screen.getByText('Aman Kyoto')).toBeInTheDocument();
        expect(screen.getByText('Nishiki Market')).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 2, name: 'Vibe & Season' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 2, name: 'Curated Corners' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 2, name: 'Where to Stay' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 2, name: 'More Places' })).toBeInTheDocument();
        expect(screen.getByRole('img', { name: 'Kyoto skyline at dusk' })).toBeInTheDocument();
    });

    it('renders vibe and season as one editorial block with two paragraphs', async () => {
        fetchMock.mockResolvedValue({
            _id: 'dest-1',
            name: 'Changsha',
            country: 'China',
            slug: 'changsha',
            vibeSummary: '适合寻找极致味蕾刺激与深夜活力的夜猫子。',
            bestSeason: '秋季（10月-11月）是最适合感受湘江退水与岳麓山红叶的时候。',
            curatedCorners: [],
            places: [],
        });

        const ui = await DestinationPage({ params: Promise.resolve({ slug: 'changsha' }) });
        render(ui);

        const vibeSeasonCard = screen.getByTestId('vibe-season-card');
        const paragraphs = vibeSeasonCard.querySelectorAll('p');

        expect(vibeSeasonCard).toBeInTheDocument();
        expect(paragraphs).toHaveLength(2);
        expect(within(vibeSeasonCard).getByText('适合寻找极致味蕾刺激与深夜活力的夜猫子。')).toBeInTheDocument();
        expect(within(vibeSeasonCard).getByText(/秋季（10月-11月）/)).toBeInTheDocument();
        expect(screen.queryByText('Best Season')).not.toBeInTheDocument();
    });

    it('does not leak framer-motion props to DOM in tests', async () => {
        fetchMock.mockResolvedValue({
            _id: 'dest-1',
            name: 'Kyoto',
            country: 'Japan',
            slug: 'kyoto',
            curatedCorners: [],
            places: [{ _id: 'place-1', title: 'Aman Kyoto', type: 'HOTEL', slug: 'aman-kyoto', priceTier: 4 }],
        });

        const ui = await DestinationPage({ params: Promise.resolve({ slug: 'kyoto' }) });
        render(ui);

        const consoleOutput = consoleErrorSpy.mock.calls
            .map((args: unknown[]) => args.join(' '))
            .join('\n');
        expect(consoleOutput).not.toContain('React does not recognize the `whileInView` prop');
        expect(consoleOutput).not.toContain('React does not recognize the `whileHover` prop');
    });

    it('renders price tier badge for hotels', async () => {
        fetchMock.mockResolvedValue({
            _id: 'dest-1',
            name: 'Tokyo',
            country: 'Japan',
            slug: 'tokyo',
            curatedCorners: [],
            places: [
                { _id: 'place-1', title: 'Park Hyatt', type: 'HOTEL', slug: 'park-hyatt-tokyo', priceTier: 4 },
            ],
        });

        const ui = await DestinationPage({ params: Promise.resolve({ slug: 'tokyo' }) });
        render(ui);

        const badges = screen.getAllByTestId('price-tier-badge');
        expect(badges).toHaveLength(1);
        expect(badges[0]).toHaveTextContent('¥¥¥¥');
    });

    it('links hotel cards to hotel detail pages when slugs are available', async () => {
        fetchMock.mockResolvedValue({
            _id: 'dest-3',
            name: 'Kyoto',
            country: 'Japan',
            slug: 'kyoto',
            curatedCorners: [],
            places: [
                { _id: 'place-1', title: 'Aman Kyoto', type: 'HOTEL', slug: 'aman-kyoto', priceTier: 4 },
            ],
        });

        const ui = await DestinationPage({ params: Promise.resolve({ slug: 'kyoto' }) });
        render(ui);

        expect(screen.getByRole('link', { name: /Aman Kyoto/i })).toHaveAttribute(
            'href',
            '/hotels/aman-kyoto',
        );
    });

    it('renders Portable Text overview section', async () => {
        fetchMock.mockResolvedValue({
            _id: 'dest-1',
            name: 'Osaka',
            country: 'Japan',
            slug: 'osaka',
            overview: [
                {
                    _key: 'block-1',
                    _type: 'block',
                    style: 'normal',
                    children: [{ _key: 'span-1', _type: 'span', text: 'Osaka editorial content', marks: [] }],
                    markDefs: [],
                },
            ],
            curatedCorners: [],
            places: [],
        });

        const ui = await DestinationPage({ params: Promise.resolve({ slug: 'osaka' }) });
        render(ui);

        expect(screen.getByTestId('editorial-content')).toBeInTheDocument();
        expect(screen.getByText('Osaka editorial content')).toBeInTheDocument();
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

        const ui = await DestinationPage({ params: Promise.resolve({ slug: 'osaka' }) });
        render(ui);

        // Tagline fallback appears in the DossierHero
        expect(screen.getByText('Editorial notes coming soon.')).toBeInTheDocument();
        // Season fallback appears in the vibe section
        expect(screen.getByText(/Season details will be added soon/)).toBeInTheDocument();
        expect(screen.getByText('No curated corners yet.')).toBeInTheDocument();
        expect(screen.getByText('No stays listed yet.')).toBeInTheDocument();
    });

    it('calls notFound for unknown destination slug', async () => {
        fetchMock.mockResolvedValue(null);

        await expect(DestinationPage({ params: Promise.resolve({ slug: 'unknown' }) })).rejects.toThrow('NEXT_NOT_FOUND');
        expect(notFoundMock).toHaveBeenCalledTimes(1);
    });

    it('falls back to runtime artifact when Sanity has no matching destination', async () => {
        fetchMock.mockResolvedValue(null);

        const ui = await DestinationPage({ params: Promise.resolve({ slug: 'changsha' }) });
        render(ui);

        expect(screen.getByText('Changsha')).toBeInTheDocument();
        expect(notFoundMock).not.toHaveBeenCalled();
    });

    it('builds destination metadata from Sanity content', async () => {
        fetchMock.mockResolvedValue({
            _id: 'dest-1',
            name: 'Kyoto',
            country: 'Japan',
            slug: 'kyoto',
            tagline: 'Quiet temples and modern design.',
            vibeSummary: 'Best for calm mornings and slow evenings.',
            bestSeason: 'Autumn',
            curatedCorners: [],
            places: [],
        });

        const metadata = await generateMetadata({ params: Promise.resolve({ slug: 'kyoto' }) });

        expect(metadata.title).toBe('Kyoto');
        expect(metadata.description).toContain('Quiet temples and modern design.');
        expect(metadata.alternates?.canonical).toBe('/destinations/kyoto');
        expect(metadata.openGraph?.images).toEqual([]);
    });

    it('falls back to runtime metadata when Sanity has no destination match', async () => {
        fetchMock.mockResolvedValue(null);

        const metadata = await generateMetadata({ params: Promise.resolve({ slug: 'changsha' }) });

        expect(metadata.title).toBe('Changsha');
        expect(metadata.description).toContain('长沙');
        expect(metadata.alternates?.canonical).toBe('/destinations/changsha');
    });

    it('renders a visual closure footer at the bottom of the page', async () => {
        fetchMock.mockResolvedValue({
            _id: 'dest-1',
            name: 'Kyoto',
            country: 'Japan',
            slug: 'kyoto',
            curatedCorners: [],
            places: [],
        });

        const ui = await DestinationPage({ params: Promise.resolve({ slug: 'kyoto' }) });
        render(ui);

        const footer = screen.getByTestId('dossier-footer');
        expect(footer).toBeInTheDocument();
        expect(footer).toHaveTextContent(/Curated Coordinates/i);
    });
});
