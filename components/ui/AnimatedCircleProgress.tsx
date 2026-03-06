import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedProps,
    useSharedValue,
    withTiming
} from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface AnimatedCircleProgressProps {
    progress: number; // 0 to 100
    size?: number;
    strokeWidth?: number;
    color?: string;
    emptyColor?: string;
    duration?: number;
    children?: React.ReactNode;
    useGradient?: boolean;
    gradientColors?: [string, string];
}

export function AnimatedCircleProgress({
    progress,
    size = 120,
    strokeWidth = 12,
    color,
    emptyColor,
    duration = 1500,
    children,
    useGradient = false,
    gradientColors,
}: AnimatedCircleProgressProps) {
    const radius = (size - strokeWidth) / 2;
    const center = size / 2;
    const circumference = radius * 2 * Math.PI;

    // We animate the stroke-dashoffset from circumference (0%) to actual percentage
    const animatedProgress = useSharedValue(0);

    useEffect(() => {
        // Use an easing that feels natural and smooth
        animatedProgress.value = withTiming(Math.min(Math.max(progress, 0), 100), {
            duration,
            easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        });
    }, [progress, duration]);

    const animatedProps = useAnimatedProps(() => {
        const strokeDashoffset =
            circumference - (circumference * animatedProgress.value) / 100;
        return {
            strokeDashoffset,
        };
    });

    return (
        <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
                {useGradient && (
                    <Defs>
                        <LinearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <Stop offset="0%" stopColor={gradientColors?.[0] || color} />
                            <Stop offset="100%" stopColor={gradientColors?.[1] || color} />
                        </LinearGradient>
                    </Defs>
                )}
                {/* Background Circle */}
                <Circle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={emptyColor}
                    strokeWidth={strokeWidth}
                    fill="none"
                />
                {/* Foreground Animated Circle */}
                <AnimatedCircle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={useGradient ? "url(#gradient)" : color}
                    strokeWidth={strokeWidth}
                    fill="none"
                    strokeDasharray={circumference}
                    animatedProps={animatedProps}
                    strokeLinecap="round"
                />
            </Svg>
            <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
                {children}
            </View>
        </View>
    );
}
