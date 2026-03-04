import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { DestinationMarker } from './DestinationMarker';

// Mock framer-motion to render plain divs in tests
vi.mock('framer-motion', () => ({
    motion: {
        div: ({
            children,
            onClick,
            onKeyDown,
            className,
            role,
            tabIndex,
            'aria-label': ariaLabel,
            'data-testid': testId,
        }: {
            children?: React.ReactNode;
            onClick?: React.MouseEventHandler;
            onKeyDown?: React.KeyboardEventHandler;
            className?: string;
            role?: string;
            tabIndex?: number;
            'aria-label'?: string;
            'data-testid'?: string;
        }) => (
            <div
                onClick={onClick}
                onKeyDown={onKeyDown}
                className={className}
                role={role}
                tabIndex={tabIndex}
                aria-label={ariaLabel}
                data-testid={testId}
            >
                {children}
            </div>
        ),
    },
    AnimatePresence: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
}));

afterEach(() => {
    cleanup();
});

describe('DestinationMarker', () => {
    const defaultProps = {
        name: 'Kyoto',
        slug: 'kyoto',
        onClick: vi.fn(),
    };

    it('renders the destination name', () => {
        render(<DestinationMarker {...defaultProps} />);
        expect(screen.getByText('Kyoto')).toBeInTheDocument();
    });

    it('calls onClick with slug when clicked', () => {
        const onClick = vi.fn();
        render(<DestinationMarker {...defaultProps} onClick={onClick} />);

        fireEvent.click(screen.getByRole('button'));
        expect(onClick).toHaveBeenCalledTimes(1);
        expect(onClick).toHaveBeenCalledWith('kyoto');
    });

    it('has an accessible button role and label', () => {
        render(<DestinationMarker {...defaultProps} />);

        const button = screen.getByRole('button');
        expect(button).toHaveAttribute('aria-label', 'Navigate to Kyoto');
    });

    it('renders with the marker test id', () => {
        render(<DestinationMarker {...defaultProps} />);
        expect(screen.getByTestId('destination-marker-kyoto')).toBeInTheDocument();
    });

    it('supports keyboard activation with Enter', () => {
        const onClick = vi.fn();
        render(<DestinationMarker {...defaultProps} onClick={onClick} />);

        fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' });
        expect(onClick).toHaveBeenCalledWith('kyoto');
    });

    it('is focusable via tab navigation', () => {
        render(<DestinationMarker {...defaultProps} />);
        expect(screen.getByRole('button')).toHaveAttribute('tabIndex', '0');
    });
});
