import { useId } from 'react';
import { Group } from '@visx/group';
import { scaleLinear } from '@visx/scale';
import { Text } from '@visx/text';
import type { HotelScoreDimensions } from '@/lib/types';

interface HotelRadarChartProps {
    dimensions: HotelScoreDimensions;
}

const DIMENSION_LABELS: Array<{
    key: keyof HotelScoreDimensions;
    label: string;
}> = [
    { key: 'design', label: 'Design' },
    { key: 'service', label: 'Service' },
    { key: 'location', label: 'Location' },
    { key: 'food', label: 'Food' },
    { key: 'value', label: 'Value' },
    { key: 'amenities', label: 'Amenities' },
    { key: 'view', label: 'View' },
    { key: 'sleepQuality', label: 'Sleep Quality' },
];

const VIEWBOX_SIZE = 440;
const CENTER = VIEWBOX_SIZE / 2;
const OUTER_RADIUS = 128;
const LABEL_RADIUS = 166;
const HALO_RADIUS = 146;
const GRID_LEVELS = [2, 4, 6, 8, 10];

type Point = {
    x: number;
    y: number;
};

function toPoint(index: number, radius: number): Point {
    const angle = -Math.PI / 2 + (Math.PI * 2 * index) / DIMENSION_LABELS.length;

    return {
        x: CENTER + Math.cos(angle) * radius,
        y: CENTER + Math.sin(angle) * radius,
    };
}

function toPointsString(points: Point[]): string {
    return points.map((point) => `${point.x},${point.y}`).join(' ');
}

function getLabelProps(point: Point) {
    const dx = point.x - CENTER;
    const dy = point.y - CENTER;

    return {
        textAnchor:
            Math.abs(dx) < 6 ? ('middle' as const) : dx > 0 ? ('start' as const) : ('end' as const),
        verticalAnchor:
            Math.abs(dy) < 6 ? ('middle' as const) : dy > 0 ? ('start' as const) : ('end' as const),
    };
}

function getStrongestDimension(dimensions: HotelScoreDimensions): string {
    const strongest = DIMENSION_LABELS.reduce(
        (best, dimension) => {
            const value = dimensions[dimension.key];

            if (value > best.value) {
                return { label: dimension.label, value };
            }

            return best;
        },
        {
            label: DIMENSION_LABELS[0].label,
            value: dimensions[DIMENSION_LABELS[0].key],
        },
    );

    return strongest.label;
}

export function HotelRadarChart({ dimensions }: HotelRadarChartProps) {
    const gradientId = useId().replace(/:/g, '');
    const radiusScale = scaleLinear<number>({
        domain: [0, 10],
        range: [0, OUTER_RADIUS],
    });
    const strongestDimension = getStrongestDimension(dimensions);
    const dataPoints = DIMENSION_LABELS.map(({ key }, index) => toPoint(index, radiusScale(dimensions[key])));

    return (
        <figure className="hotel-radar-frame" data-testid="hotel-radar-frame">
            <div className="hotel-radar-stage">
                <svg
                    viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
                    role="img"
                    aria-label="Hotel score radar chart"
                    data-testid="hotel-radar-chart"
                    className="hotel-radar-svg"
                >
                    <defs>
                        <radialGradient id={`${gradientId}-halo`} cx="50%" cy="45%" r="62%">
                            <stop offset="0%" stopColor="#c9aa7a" stopOpacity="0.16" />
                            <stop offset="100%" stopColor="#c9aa7a" stopOpacity="0" />
                        </radialGradient>
                        <linearGradient id={`${gradientId}-shape`} x1="20%" y1="10%" x2="80%" y2="90%">
                            <stop offset="0%" stopColor="#e9d4b0" stopOpacity="0.34" />
                            <stop offset="100%" stopColor="#a88454" stopOpacity="0.18" />
                        </linearGradient>
                    </defs>
                    <Group>
                        <circle
                            cx={CENTER}
                            cy={CENTER}
                            r={HALO_RADIUS}
                            fill={`url(#${gradientId}-halo)`}
                            className="hotel-radar-halo"
                        />

                        {GRID_LEVELS.map((level) => {
                            const gridPoints = DIMENSION_LABELS.map((_, index) =>
                                toPoint(index, radiusScale(level)),
                            );

                            return (
                                <polygon
                                    key={level}
                                    points={toPointsString(gridPoints)}
                                    className="hotel-radar-grid"
                                />
                            );
                        })}

                        {DIMENSION_LABELS.map(({ label }, index) => {
                            const axisPoint = toPoint(index, OUTER_RADIUS);
                            const labelPoint = toPoint(index, LABEL_RADIUS);
                            const labelProps = getLabelProps(labelPoint);

                            return (
                                <g key={label}>
                                    <line
                                        x1={CENTER}
                                        y1={CENTER}
                                        x2={axisPoint.x}
                                        y2={axisPoint.y}
                                        className="hotel-radar-axis"
                                    />
                                    <Text
                                        x={labelPoint.x}
                                        y={labelPoint.y}
                                        fontSize={11.5}
                                        className="hotel-radar-label"
                                        {...labelProps}
                                    >
                                        {label}
                                    </Text>
                                </g>
                            );
                        })}

                        <polygon
                            points={toPointsString(dataPoints)}
                            className="hotel-radar-shape"
                            fill={`url(#${gradientId}-shape)`}
                        />

                        <circle cx={CENTER} cy={CENTER} r={10} className="hotel-radar-core" />

                        {dataPoints.map((point, index) => (
                            <circle
                                key={DIMENSION_LABELS[index].key}
                                cx={point.x}
                                cy={point.y}
                                r={6}
                                className="hotel-radar-dot"
                            />
                        ))}
                    </Group>
                </svg>
            </div>

            <figcaption className="hotel-radar-frame__footer">
                <div className="hotel-radar-note">
                    <span className="hotel-radar-note__label">Strongest note</span>
                    <strong>{strongestDimension}</strong>
                </div>
                <div className="hotel-radar-note">
                    <span className="hotel-radar-note__label">Scale</span>
                    <strong>0 low · 10 exceptional</strong>
                </div>
            </figcaption>
        </figure>
    );
}
