import type { HotelWorthItIndex } from '@/lib/types';

interface WorthItBadgeProps {
    value: HotelWorthItIndex;
}

const VALUE_LABELS: Record<HotelWorthItIndex, string> = {
    yes: 'Yes',
    maybe: 'Maybe',
    no: 'No',
};

export function WorthItBadge({ value }: WorthItBadgeProps) {
    return (
        <div className={`worth-it-badge worth-it-badge--${value}`}>
            <span className="worth-it-badge__eyebrow">Worth it?</span>
            <strong className="worth-it-badge__value">{VALUE_LABELS[value]}</strong>
        </div>
    );
}
