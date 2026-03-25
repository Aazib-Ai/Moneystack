import React from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

interface DebtSparklineProps {
    data: number[];
    width: number;
    height: number;
    color: string;
    strokeWidth?: number;
}

export const DebtSparkline: React.FC<DebtSparklineProps> = ({
    data,
    width,
    height,
    color,
    strokeWidth = 3
}) => {
    if (!data || data.length < 2) return null;

    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;

    // Use zero horizontal padding so the chart bleeds cleanly to the edges
    const padding = strokeWidth + 2;
    const drawHeight = height - padding * 2;
    const drawWidth = width;

    const points = data.map((val, i) => {
        const x = (i / (data.length - 1)) * drawWidth;
        const y = padding + drawHeight - ((val - min) / range) * drawHeight;
        return { x, y };
    });

    // Create a smooth bezier curve path
    let d = `M ${points[0].x},${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];

        // Horizontal tension for a smooth flowing organic curve
        const cp1x = prev.x + (curr.x - prev.x) / 3;
        const cp1y = prev.y;
        const cp2x = curr.x - (curr.x - prev.x) / 3;
        const cp2y = curr.y;

        d += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${curr.x},${curr.y}`;
    }

    // Close the path for the filled area
    const areaD = `${d} L ${drawWidth},${height} L 0,${height} Z`;

    return (
        <View style={{ width, height, overflow: 'hidden' }}>
            <Svg width={width} height={height}>
                <Defs>
                    <LinearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                        <Stop offset="0%" stopColor={color} stopOpacity="0.5" />
                        <Stop offset="100%" stopColor={color} stopOpacity="0.05" />
                    </LinearGradient>
                </Defs>

                <Path
                    d={areaD}
                    fill="url(#gradient)"
                />

                <Path
                    d={d}
                    fill="none"
                    stroke={color}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </Svg>
        </View>
    );
};
