import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HotelRadarChart } from './HotelRadarChart';

describe('HotelRadarChart', () => {
    it('renders the full eight-dimension scorecard with editorial framing copy', () => {
        render(
            <HotelRadarChart
                dimensions={{
                    design: 9,
                    service: 8,
                    location: 8.5,
                    food: 7.5,
                    value: 7,
                    amenities: 8,
                    view: 9,
                    sleepQuality: 8.5,
                }}
            />,
        );

        expect(screen.getByTestId('hotel-radar-frame')).toBeInTheDocument();
        expect(screen.getByText('Location')).toBeInTheDocument();
        expect(screen.getByText('Sleep Quality')).toBeInTheDocument();
        expect(screen.getByText('Scale')).toBeInTheDocument();
        expect(screen.getByText('0 low · 10 exceptional')).toBeInTheDocument();
        expect(screen.getByTestId('hotel-radar-chart')).toBeInTheDocument();
    });
});
