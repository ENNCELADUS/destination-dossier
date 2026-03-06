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
    { key: 'vibe', label: 'Vibe' },
    { key: 'sleepQuality', label: 'Sleep Quality' },
];

const VIEWBOX_SIZE = 360;
const CENTER = VIEWBOX_SIZE / 2;
const OUTER_RADIUS = 112;
const LABEL_RADIUS = 146;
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

export function HotelRadarChart({ dimensions }: HotelRadarChartProps) {
    const radiusScale = scaleLinear<number>({
        domain: [0, 10],
        range: [0, OUTER_RADIUS],
    });

    const dataPoints = DIMENSION_LABELS.map(({ key }, index) => toPoint(index, radiusScale(dimensions[key])));

    return (
        <div className="hotel-radar-frame">
            <svg
                viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
                role="img"
                aria-label="Hotel score radar chart"
                data-testid="hotel-radar-chart"
                className="hotel-radar-svg"
            >
                <Group>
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
                                    fontSize={12}
                                    fill="rgba(245,240,232,0.78)"
                                    {...labelProps}
                                >
                                    {label}
                                </Text>
                            </g>
                        );
                    })}

                    <polygon points={toPointsString(dataPoints)} className="hotel-radar-shape" />

                    {dataPoints.map((point, index) => (
                        <circle
                            key={DIMENSION_LABELS[index].key}
                            cx={point.x}
                            cy={point.y}
                            r={4}
                            className="hotel-radar-dot"
                        />
                    ))}
                </Group>
            </svg>
        </div>
    );
}
