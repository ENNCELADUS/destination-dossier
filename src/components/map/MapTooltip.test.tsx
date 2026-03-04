import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MapTooltip } from './MapTooltip';

vi.mock('framer-motion', () => ({
    AnimatePresence: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
    motion: {
        div: ({
            children,
            style,
            'data-testid': testId,
            className,
        }: {
            children?: React.ReactNode;
            style?: React.CSSProperties;
            'data-testid'?: string;
            className?: string;
        }) => (
            <div data-testid={testId} className={className} style={style}>
                {children}
            </div>
        ),
    },
}));

afterEach(() => {
    cleanup();
});

describe('MapTooltip', () => {
    const baseProps = {
        name: 'Kyoto',
        subtitle: 'Japan',
        vibeSummary: 'Ancient temples meet modern zen.',
        coverImageUrl: 'https://example.com/kyoto.jpg',
        x: 200,
        y: 300,
        visible: true,
    };

    it('renders the tooltip when visible', () => {
        render(<MapTooltip {...baseProps} />);
        expect(screen.getByTestId('map-tooltip')).toBeInTheDocument();
    });

    it('does not render when not visible', () => {
        render(<MapTooltip {...baseProps} visible={false} />);
        expect(screen.queryByTestId('map-tooltip')).not.toBeInTheDocument();
    });

    it('displays the destination name', () => {
        render(<MapTooltip {...baseProps} />);
        expect(screen.getByTestId('tooltip-name')).toHaveTextContent('Kyoto');
    });

    it('displays the subtitle when provided', () => {
        render(<MapTooltip {...baseProps} />);
        expect(screen.getByTestId('tooltip-subtitle')).toHaveTextContent('Japan');
    });

    it('displays the vibe summary', () => {
        render(<MapTooltip {...baseProps} />);
        expect(screen.getByTestId('tooltip-vibe')).toHaveTextContent(
            'Ancient temples meet modern zen.',
        );
    });

    it('renders the cover image when provided', () => {
        render(<MapTooltip {...baseProps} />);
        expect(screen.getByTestId('tooltip-image')).toBeInTheDocument();
    });

    it('handles missing cover image gracefully', () => {
        render(<MapTooltip {...baseProps} coverImageUrl={undefined} />);
        expect(screen.queryByTestId('tooltip-image')).not.toBeInTheDocument();
        expect(screen.getByTestId('tooltip-name')).toHaveTextContent('Kyoto');
    });

    it('handles missing subtitle and vibe summary gracefully', () => {
        render(
            <MapTooltip
                {...baseProps}
                subtitle={undefined}
                vibeSummary={undefined}
            />,
        );
        expect(screen.queryByTestId('tooltip-subtitle')).not.toBeInTheDocument();
        expect(screen.queryByTestId('tooltip-vibe')).not.toBeInTheDocument();
        expect(screen.getByTestId('tooltip-name')).toHaveTextContent('Kyoto');
    });

    it('positions the tooltip near the cursor', () => {
        render(<MapTooltip {...baseProps} />);
        const tooltip = screen.getByTestId('map-tooltip');
        expect(tooltip.style.position).toBe('fixed');
    });
});
