import { CategoryBreakdown } from '@/hooks/useExpenseBreakdownData';
import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { useUnistyles } from 'react-native-unistyles';

interface DonutChartProps {
    data: CategoryBreakdown[];
    onSelectCategory: (category: CategoryBreakdown | null) => void;
    selectedCategoryId: string | null;
    size?: number;
    strokeWidth?: number;
}

export function DonutChart({
    data,
    onSelectCategory,
    selectedCategoryId,
    size = 280,
    strokeWidth = 40,
}: DonutChartProps) {
    const { theme } = useUnistyles();
    const radius = (size - strokeWidth) / 2;
    const center = size / 2;

    // Helper functions for SVG Arc paths
    const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
        const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
        return {
            x: centerX + (radius * Math.cos(angleInRadians)),
            y: centerY + (radius * Math.sin(angleInRadians))
        };
    };

    const describeArc = (x: number, y: number, radius: number, startAngle: number, endAngle: number) => {
        const start = polarToCartesian(x, y, radius, endAngle);
        const end = polarToCartesian(x, y, radius, startAngle);
        const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
        return [
            "M", start.x, start.y,
            "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y
        ].join(" ");
    };

    let cumulativeAngle = 0;

    return (
        <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={size} height={size} role="img">
                <G>
                    {data.map((item, index) => {
                        const angle = (item.percentage / 100) * 360;
                        const startAngle = cumulativeAngle;
                        const endAngle = cumulativeAngle + angle;
                        cumulativeAngle += angle;

                        const isSelected = selectedCategoryId === item.id;
                        const hasSelection = selectedCategoryId !== null;
                        const opacity = hasSelection && !isSelected ? 0.3 : 1;

                        // Edge case: 100% spending or very close
                        if (item.percentage >= 99.9) {
                            return (
                                <Circle
                                    key={item.id}
                                    cx={center}
                                    cy={center}
                                    r={radius}
                                    stroke={item.color}
                                    strokeWidth={strokeWidth}
                                    fill="none"
                                    onPress={() => onSelectCategory(isSelected ? null : item)}
                                />
                            );
                        }

                        return (
                            <G key={item.id}>
                                {/* Background stroke gap separator (v7 visual tweak) */}
                                <Path
                                    d={describeArc(center, center, radius, startAngle, endAngle)}
                                    fill="none"
                                    stroke={theme.colors.background}
                                    strokeWidth={strokeWidth + 2}
                                />
                                <Path
                                    d={describeArc(center, center, radius, startAngle, endAngle)}
                                    fill="none"
                                    stroke={item.color}
                                    strokeWidth={strokeWidth}
                                    strokeOpacity={opacity}
                                    onPress={() => onSelectCategory(isSelected ? null : item)}
                                />
                            </G>
                        );
                    })}
                </G>
            </Svg>
        </View>
    );
}
