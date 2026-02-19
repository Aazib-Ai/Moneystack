import { Box } from '@/components/ui';
import React from 'react';
import Svg, { Defs, LinearGradient, Path, Polyline, Stop } from 'react-native-svg';
import { useUnistyles } from 'react-native-unistyles';

interface SparklineProps {
    data: number[];
    color: string;
    width?: number;
    height?: number;
}

export function Sparkline({ data, color, width = 120, height = 40 }: SparklineProps) {
    const { theme } = useUnistyles();

    if (!data || data.length < 2) return <Box width={width} height={height} />;

    const max = Math.max(...data, 1);
    const min = Math.min(...data);
    const range = max - min || 1;

    // Map data points to SVG coordinates
    const points = data.map((val, i) => {
        const x = (i / (data.length - 1)) * width;
        const y = height - ((val - min) / range) * (height - 4) - 2; // Adding 2px padding top/bottom
        return `${x},${y}`;
    }).join(' ');

    // For the filled area
    const fillPath = `M0,${height} ` +
        data.map((val, i) => {
            const x = (i / (data.length - 1)) * width;
            const y = height - ((val - min) / range) * (height - 4) - 2;
            return `L${x},${y}`;
        }).join(' ') +
        ` L${width},${height} Z`;

    return (
        <Box width={width} height={height}>
            <Svg width={width} height={height}>
                <Defs>
                    <LinearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                        <Stop offset="0" stopColor={color} stopOpacity="0.2" />
                        <Stop offset="1" stopColor={color} stopOpacity="0" />
                    </LinearGradient>
                </Defs>

                {/* Area Fill */}
                <Path d={fillPath} fill="url(#gradient)" />

                {/* Line */}
                <Polyline
                    points={points}
                    fill="none"
                    stroke={color}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </Svg>
        </Box>
    );
}
