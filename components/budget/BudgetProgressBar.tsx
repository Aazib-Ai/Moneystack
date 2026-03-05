/**
 * BudgetProgressBar
 * 
 * Reusable animated progress bar with color transitions:
 * calm (< 80%) → warn (80–100%) → over (> 100%)
 */

import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface BudgetProgressBarProps {
    spent: number;
    budget: number;
    rollover?: number;
    size?: 'sm' | 'md' | 'lg' | 'xl';
}

export default function BudgetProgressBar({
    spent,
    budget,
    rollover = 0,
    size = 'md',
}: BudgetProgressBarProps) {
    const { theme } = useUnistyles();
    const animatedWidth = useRef(new Animated.Value(0)).current;

    const effectiveBudget = budget + rollover;
    const percentUsed = effectiveBudget > 0 ? Math.min((spent / effectiveBudget) * 100, 100) : 0;
    const isOver = spent > effectiveBudget;
    const isApproaching = !isOver && percentUsed >= 80;

    // Animate the width
    useEffect(() => {
        Animated.spring(animatedWidth, {
            toValue: percentUsed,
            tension: 40,
            friction: 12,
            useNativeDriver: false,
        }).start();
    }, [percentUsed, animatedWidth]);

    const getBarColor = (): string => {
        if (isOver) return theme.colors.budgetOver;
        if (isApproaching) return theme.colors.budgetWarn;
        return theme.colors.budgetCalm;
    };

    const heights = { sm: 6, md: 8, lg: 12, xl: 16 };
    const trackHeight = heights[size];

    // Compute rollover visual segment
    const rolloverPercent = effectiveBudget > 0
        ? Math.min((rollover / effectiveBudget) * 100, 100)
        : 0;

    return (
        <View style={[styles.track, { height: trackHeight, borderRadius: trackHeight / 2, backgroundColor: theme.colors.border }]}>
            {/* Main progress fill */}
            <Animated.View
                style={[
                    styles.fill,
                    {
                        height: trackHeight,
                        borderRadius: trackHeight / 2,
                        backgroundColor: getBarColor(),
                        width: animatedWidth.interpolate({
                            inputRange: [0, 100],
                            outputRange: ['0%', '100%'],
                        }),
                    },
                ]}
            />
            {/* Rollover indicator */}
            {rollover > 0 && rolloverPercent > 0 && (
                <View
                    style={[
                        styles.rolloverIndicator,
                        {
                            left: `${100 - rolloverPercent}%`,
                            height: trackHeight,
                            backgroundColor: theme.colors.budgetSaved + '40',
                        },
                    ]}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    track: {
        width: '100%',
        overflow: 'hidden',
        position: 'relative',
    },
    fill: {
        position: 'absolute',
        left: 0,
        top: 0,
    },
    rolloverIndicator: {
        position: 'absolute',
        top: 0,
        width: 2,
        borderRadius: 1,
    },
});
