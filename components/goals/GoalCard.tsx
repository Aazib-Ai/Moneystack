/**
 * Goal Card (Bento Box Edition)
 * 
 * Individual goal card shown in the goals overview.
 * Supports compact and full-width layouts for masonry grid.
 * Includes fluid Reanimated progress bar and Haptics.
 */

import { Box, Text } from '@/components/ui';
import { GoalWithProgress } from '@/types/goal';
import * as Haptics from 'expo-haptics';
import React, { useEffect } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withTiming
} from 'react-native-reanimated';
import { useUnistyles } from 'react-native-unistyles';

interface GoalCardProps {
    goal: GoalWithProgress;
    onPress: (goal: GoalWithProgress) => void;
    isCompact?: boolean;
}

export default function GoalCard({ goal, onPress, isCompact = false }: GoalCardProps) {
    const { theme } = useUnistyles();
    const progressWidth = useSharedValue(0);

    useEffect(() => {
        // Animate the progress bar when the component mounts or updates
        progressWidth.value = withTiming(Math.min(100, goal.progressPercent), {
            duration: 1200,
            easing: Easing.out(Easing.cubic),
        });
    }, [goal.progressPercent]);

    const formatCurrency = (amount: number) => {
        return `RS ${Math.round(amount).toLocaleString()}`;
    };

    const getStatusColor = () => {
        switch (goal.pacingStatus) {
            case 'ahead': return theme.colors.goalAhead;
            case 'on_track': return theme.colors.goalOnTrack;
            case 'behind': return theme.colors.goalBehind;
        }
    };

    const getTimelineHint = () => {
        if (!goal.targetDate) return 'No deadline';
        if (goal.remainingMonths <= 0) return 'Past due';
        if (goal.remainingMonths === 1) return '1 mo left';
        return `${goal.remainingMonths} mo left`;
    };

    const getProgressBarColor = () => {
        if (goal.status === 'completed') return theme.colors.goalCompleted;
        return theme.colors.primary;
    };

    const handlePress = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress(goal);
    };

    const animatedProgressStyle = useAnimatedStyle(() => {
        return {
            width: `${progressWidth.value}%`,
        };
    });

    const isCompleted = goal.status === 'completed';

    return (
        <TouchableOpacity
            activeOpacity={0.8}
            onPress={handlePress}
            style={styles.touchable}
        >
            <Box
                p="lg"
                bg="surface"
                style={[
                    styles.card,
                    {
                        borderRadius: theme.radii.card,
                        borderColor: theme.colors.border,
                        borderWidth: 1,
                        minHeight: isCompact ? 180 : 160,
                        justifyContent: 'space-between',
                    },
                ]}
            >
                <Box>
                    {/* Top Header */}
                    <Box row align="center" justify="space-between" mb="sm">
                        <Box
                            center
                            style={[
                                styles.iconBox,
                                { backgroundColor: (isCompleted ? theme.colors.goalCompleted : theme.colors.primary) + '15' },
                            ]}
                        >
                            <Text style={{ fontSize: 24 }}>{goal.icon || '🎯'}</Text>
                        </Box>

                        {/* Status Chip */}
                        {goal.status === 'active' && goal.targetDate && (
                            <Box
                                style={[
                                    styles.statusBadge,
                                    { backgroundColor: getStatusColor() + '15' },
                                ]}
                            >
                                <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
                                <Text
                                    variant="caption"
                                    weight="bold"
                                    style={{ color: getStatusColor(), marginLeft: 4, fontSize: 10 }}
                                >
                                    {goal.pacingStatus === 'on_track' ? 'ON TRACK' : goal.pacingStatus.toUpperCase()}
                                </Text>
                            </Box>
                        )}
                        {isCompleted && (
                            <Box
                                style={[
                                    styles.statusBadge,
                                    { backgroundColor: theme.colors.goalCompleted + '15' },
                                ]}
                            >
                                <Text
                                    variant="caption"
                                    weight="bold"
                                    style={{ color: theme.colors.goalCompleted, fontSize: 10 }}
                                >
                                    ✓ DONE
                                </Text>
                            </Box>
                        )}
                    </Box>

                    {/* Name & Target */}
                    <Text variant="subheading" weight="bold" color="textHeading" numberOfLines={1}>
                        {goal.name}
                    </Text>
                    <Text variant="caption" color="tertiary" mt="xxs">
                        Target: {formatCurrency(goal.targetAmount)}
                    </Text>
                </Box>

                {/* Progress & Bottom Area */}
                <Box mt="md">
                    <Box row align="flex-end" justify="space-between" mb="xs">
                        <Text variant="body" weight="bold" color="textHeading">
                            {formatCurrency(goal.fundedAmount)}
                        </Text>
                        {!isCompact && (
                            <Text variant="caption" weight="medium" color="tertiary">
                                {goal.progressPercent.toFixed(0)}%
                            </Text>
                        )}
                    </Box>

                    <Box
                        style={[
                            styles.progressTrack,
                            { backgroundColor: theme.colors.border },
                        ]}
                    >
                        <Animated.View
                            style={[
                                styles.progressFill,
                                { backgroundColor: getProgressBarColor() },
                                animatedProgressStyle,
                            ]}
                        />
                    </Box>

                    <Box row justify="space-between" mt="sm">
                        <Text variant="caption" color="tertiary" style={{ fontSize: 11 }}>
                            {getTimelineHint()}
                        </Text>
                        {isCompact && (
                            <Text variant="caption" weight="medium" color="tertiary" style={{ fontSize: 11 }}>
                                {goal.progressPercent.toFixed(0)}%
                            </Text>
                        )}
                    </Box>
                </Box>
            </Box>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    touchable: {
        flex: 1,
    },
    card: {
        flex: 1,
        // Using light border instead of heavy shadows for Bento look
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 2,
    },
    iconBox: {
        width: 48,
        height: 48,
        borderRadius: 16,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    progressTrack: {
        height: 8,
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 4,
    },
});
