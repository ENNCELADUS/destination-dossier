import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PageReveal } from './PageReveal';

const { useReducedMotionMock, motionMainMock } = vi.hoisted(() => ({
    useReducedMotionMock: vi.fn(),
    motionMainMock: vi.fn(
        ({
            children,
            initial,
            animate,
            transition,
            ...rest
        }: React.HTMLAttributes<HTMLElement> & {
            initial?: unknown;
            animate?: unknown;
            transition?: unknown;
        }) => {
            void initial;
            void animate;
            void transition;
            return <main {...rest}>{children}</main>;
        },
    ),
}));

vi.mock('framer-motion', () => ({
    motion: {
        main: motionMainMock,
    },
    useReducedMotion: useReducedMotionMock,
}));

describe('PageReveal', () => {
    it('applies entrance motion when reduced motion is not requested', () => {
        useReducedMotionMock.mockReturnValue(false);

        render(<PageReveal>Editorial page</PageReveal>);

        expect(screen.getByText('Editorial page')).toBeInTheDocument();
        expect(motionMainMock).toHaveBeenCalledWith(
            expect.objectContaining({
                initial: { opacity: 0, y: 18 },
                animate: { opacity: 1, y: 0 },
                transition: expect.objectContaining({ duration: 0.45 }),
            }),
            undefined,
        );
    });

    it('disables movement when reduced motion is enabled', () => {
        useReducedMotionMock.mockReturnValue(true);

        render(<PageReveal>Accessible page</PageReveal>);

        expect(motionMainMock).toHaveBeenCalledWith(
            expect.objectContaining({
                initial: false,
                animate: { opacity: 1, y: 0 },
                transition: { duration: 0 },
            }),
            undefined,
        );
    });
});
