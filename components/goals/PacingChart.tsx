/**
 * Pacing Chart
 * 
 * Simple visual showing ideal vs actual progress for a goal.
 * Uses SVG-like rendering with React Native Views for the chart.
 * Mirrors PayoffChart.tsx pattern.
 */

import { Box, Text } from '@/components/ui';
import { GoalWithProgress } from '@/types/goal';
import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface PacingChartProps {
    goal: GoalWithProgress;
}

export default function PacingChart({ goal }: PacingChartProps) {
    const { theme } = useUnistyles();

    // Generate data points for the chart
    const chartData = useMemo(() => {
        if (!goal.targetDate) return null;

        const startDate = goal.createdAt;
        const endDate = goal.targetDate;
        const now = Date.now();

        const totalDuration = endDate - startDate;
        if (totalDuration <= 0) return null;

        // Calculate positions as percentages
        const nowPercent = Math.min(100, Math.max(0, ((now - startDate) / totalDuration) * 100));
        const actualPercent = goal.progressPercent;
        const idealPercent = Math.min(100, (nowPercent / 100) * 100); // Ideal follows linear time

        return {
            nowPercent,
            actualPercent,
            idealPercent,
        };
    }, [goal]);

    if (!chartData) {
        return (
            <Box mx="md" mt="md" p="lg" bg="surface" style={[styles.chartCard, { borderRadius: theme.radii.card }]}>
                <Text variant="caption" weight="bold" color="tertiary" mb="sm">
                    PACING
                </Text>
                <Text variant="body" color="tertiary" center>
                    Set a target date to see your pacing chart.
                </Text>
            </Box>
        );
    }

    const getStatusColor = () => {
        switch (goal.pacingStatus) {
            case 'ahead': return theme.colors.goalAhead;
            case 'on_track': return theme.colors.goalOnTrack;
            case 'behind': return theme.colors.goalBehind;
        }
    };

    return (
        <Box mx="md" mt="md" p="lg" bg="surface" style={[styles.chartCard, { borderRadius: theme.radii.card, shadowColor: theme.colors.shadow }]}>
            <Text variant="caption" weight="bold" color="tertiary" mb="md">
                PACING CHART
            </Text>

            {/* Visual bar comparison */}
            <Box mb="md">
                {/* Ideal progress */}
                <Box row align="center" mb="sm">
                    <Text variant="caption" color="tertiary" style={styles.label}>Ideal</Text>
                    <Box flex={1} ml="sm">
                        <Box
                            style={[
                                styles.barTrack,
                                { backgroundColor: theme.colors.border },
                            ]}
                        >
                            <View
                                style={[
                                    styles.barFill,
                                    {
                                        backgroundColor: theme.colors.border,
                                        width: `${Math.min(100, chartData.idealPercent)}%`,
                                        opacity: 0.6,
                                    },
                                ]}
                            />
                            {/* Dashed ideal line */}
                            <View
                                style={[
                                    styles.idealMarker,
                                    {
                                        left: `${Math.min(98, chartData.idealPercent)}%`,
                                        backgroundColor: theme.colors.tertiary,
                                    },
                                ]}
                            />
                        </Box>
                    </Box>
                    <Text variant="caption" color="tertiary" ml="sm" style={styles.percent}>
                        {Math.round(chartData.idealPercent)}%
                    </Text>
                </Box>

                {/* Actual progress */}
                <Box row align="center">
                    <Text variant="caption" weight="bold" style={[styles.label, { color: getStatusColor() }]}>Actual</Text>
                    <Box flex={1} ml="sm">
                        <Box
                            style={[
                                styles.barTrack,
                                { backgroundColor: theme.colors.border },
                            ]}
                        >
                            <View
                                style={[
                                    styles.barFill,
                                    {
                                        backgroundColor: getStatusColor(),
                                        width: `${Math.min(100, chartData.actualPercent)}%`,
                                    },
                                ]}
                            />
                        </Box>
                    </Box>
                    <Text variant="caption" weight="bold" ml="sm" style={[styles.percent, { color: getStatusColor() }]}>
                        {chartData.actualPercent}%
                    </Text>
                </Box>
            </Box>

            {/* Time progress indicator */}
            <Box row align="center">
                <Text variant="caption" color="tertiary" style={styles.label}>Time</Text>
                <Box flex={1} ml="sm">
                    <Box
                        style={[
                            styles.timeTrack,
                            { backgroundColor: theme.colors.border },
                        ]}
                    >
                        <View
                            style={[
                                styles.timeFill,
                                {
                                    backgroundColor: theme.colors.goalAccent + '40',
                                    width: `${Math.min(100, chartData.nowPercent)}%`,
                                },
                            ]}
                        />
                    </Box>
                </Box>
                <Text variant="caption" color="tertiary" ml="sm" style={styles.percent}>
                    {Math.round(chartData.nowPercent)}%
                </Text>
            </Box>
        </Box>
    );
}

const styles = StyleSheet.create({
    chartCard: {
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    label: {
        width: 42,
    },
    percent: {
        width: 36,
        textAlign: 'right',
    },
    barTrack: {
        height: 10,
        borderRadius: 5,
        overflow: 'hidden',
        position: 'relative',
    },
    barFill: {
        height: '100%',
        borderRadius: 5,
    },
    idealMarker: {
        position: 'absolute',
        top: 0,
        width: 2,
        height: '100%',
        borderRadius: 1,
    },
    timeTrack: {
        height: 4,
        borderRadius: 2,
        overflow: 'hidden',
    },
    timeFill: {
        height: '100%',
        borderRadius: 2,
    },
});
