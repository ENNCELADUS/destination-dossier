import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { PortableTextRenderer } from './PortableTextRenderer';

describe('PortableTextRenderer', () => {
    afterEach(() => {
        cleanup();
    });
    it('renders a simple paragraph block', () => {
        const value = [
            {
                _key: 'block-1',
                _type: 'block' as const,
                style: 'normal' as const,
                children: [{ _key: 'span-1', _type: 'span' as const, text: 'Hello world', marks: [] }],
                markDefs: [],
            },
        ];

        render(<PortableTextRenderer value={value} />);

        expect(screen.getByText('Hello world')).toBeInTheDocument();
        expect(screen.getByTestId('editorial-content')).toBeInTheDocument();
    });

    it('renders heading blocks', () => {
        const value = [
            {
                _key: 'h2-1',
                _type: 'block' as const,
                style: 'h2' as const,
                children: [{ _key: 'span-1', _type: 'span' as const, text: 'Chapter Title', marks: [] }],
                markDefs: [],
            },
            {
                _key: 'h3-1',
                _type: 'block' as const,
                style: 'h3' as const,
                children: [{ _key: 'span-2', _type: 'span' as const, text: 'Sub Heading', marks: [] }],
                markDefs: [],
            },
        ];

        render(<PortableTextRenderer value={value} />);

        expect(screen.getByRole('heading', { level: 2, name: 'Chapter Title' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 3, name: 'Sub Heading' })).toBeInTheDocument();
    });

    it('renders nothing when given null', () => {
        const { container } = render(<PortableTextRenderer value={null} />);
        expect(container.innerHTML).toBe('');
    });

    it('renders nothing when given empty array', () => {
        const { container } = render(<PortableTextRenderer value={[]} />);
        expect(container.innerHTML).toBe('');
    });

    it('applies custom className', () => {
        const value = [
            {
                _key: 'block-1',
                _type: 'block' as const,
                style: 'normal' as const,
                children: [{ _key: 'span-1', _type: 'span' as const, text: 'Test', marks: [] }],
                markDefs: [],
            },
        ];

        render(<PortableTextRenderer value={value} className="custom-class" />);

        const wrapper = screen.getByTestId('editorial-content');
        expect(wrapper.className).toContain('custom-class');
    });

    it('renders safe external links', () => {
        const value = [
            {
                _key: 'block-link-safe',
                _type: 'block' as const,
                style: 'normal' as const,
                children: [
                    {
                        _key: 'span-link-safe',
                        _type: 'span' as const,
                        text: 'Read more',
                        marks: ['safe-link'],
                    },
                ],
                markDefs: [{ _key: 'safe-link', _type: 'link', href: 'https://example.com/story' }],
            },
        ];

        render(<PortableTextRenderer value={value} />);

        expect(screen.getByRole('link', { name: 'Read more' })).toHaveAttribute(
            'href',
            'https://example.com/story',
        );
    });

    it('renders unsafe javascript links as plain text', () => {
        const value = [
            {
                _key: 'block-link-unsafe',
                _type: 'block' as const,
                style: 'normal' as const,
                children: [
                    {
                        _key: 'span-link-unsafe',
                        _type: 'span' as const,
                        text: 'Do not click',
                        marks: ['unsafe-link'],
                    },
                ],
                markDefs: [{ _key: 'unsafe-link', _type: 'link', href: 'javascript:alert(1)' }],
            },
        ];

        render(<PortableTextRenderer value={value} />);

        expect(screen.getByText('Do not click')).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Do not click' })).not.toBeInTheDocument();
    });
});
