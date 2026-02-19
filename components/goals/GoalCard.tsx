/**
 * Goal Card
 * 
 * Individual goal card shown in the goals overview.
 * Displays name, icon, progress bar, funded/target amounts, status badge,
 * timeline hint, and funding source pill.
 * Mirrors LoanCard.tsx pattern.
 */

import { Box, Text } from '@/components/ui';
import { GoalWithProgress } from '@/types/goal';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface GoalCardProps {
    goal: GoalWithProgress;
    onPress: (goal: GoalWithProgress) => void;
}

export default function GoalCard({ goal, onPress }: GoalCardProps) {
    const { theme } = useUnistyles();

    const formatCurrency = (amount: number) => {
        return `PKR ${Math.round(amount).toLocaleString()}`;
    };

    const getStatusColor = () => {
        switch (goal.pacingStatus) {
            case 'ahead': return theme.colors.goalAhead;
            case 'on_track': return theme.colors.goalOnTrack;
            case 'behind': return theme.colors.goalBehind;
        }
    };

    const getStatusLabel = () => {
        switch (goal.pacingStatus) {
            case 'ahead': return 'Ahead';
            case 'on_track': return 'On Track';
            case 'behind': return 'Behind';
        }
    };

    const getTimelineHint = () => {
        if (!goal.targetDate) return 'No deadline';
        if (goal.remainingMonths <= 0) return 'Past due';
        if (goal.remainingMonths === 1) return '1 month left';
        return `${goal.remainingMonths} months left`;
    };

    const getProgressBarColor = () => {
        if (goal.status === 'completed') return theme.colors.goalCompleted;
        return theme.colors.goalAccent;
    };

    const sourcePill = goal.type === 'savings'
        ? `${goal.fundingSourceName} (envelope)`
        : goal.fundingSourceName;

    return (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => onPress(goal)}
        >
            <Box
                p="lg"
                mb="sm"
                mx="md"
                bg="surface"
                style={[
                    styles.card,
                    {
                        borderRadius: theme.radii.card,
                        shadowColor: theme.colors.shadow,
                    },
                ]}
            >
                {/* Top row: Icon + Name + Status Badge */}
                <Box row align="center" mb="sm">
                    <Box
                        center
                        style={[
                            styles.iconBox,
                            { backgroundColor: theme.colors.goalAccentLight },
                        ]}
                    >
                        <Text style={{ fontSize: 22 }}>{goal.icon || '🎯'}</Text>
                    </Box>

                    <Box flex={1} ml="md">
                        <Box row align="center">
                            <Text variant="subheading" weight="bold" color="textHeading" style={{ flex: 1 }}>
                                {goal.name}
                            </Text>
                            {goal.status === 'active' && goal.targetDate && (
                                <Box
                                    style={[
                                        styles.statusBadge,
                                        { backgroundColor: getStatusColor() + '20' },
                                    ]}
                                >
                                    <Text
                                        variant="caption"
                                        weight="bold"
                                        style={{ color: getStatusColor() }}
                                    >
                                        {getStatusLabel()}
                                    </Text>
                                </Box>
                            )}
                            {goal.status === 'completed' && (
                                <Box
                                    style={[
                                        styles.statusBadge,
                                        { backgroundColor: theme.colors.goalCompleted + '20' },
                                    ]}
                                >
                                    <Text
                                        variant="caption"
                                        weight="bold"
                                        style={{ color: theme.colors.goalCompleted }}
                                    >
                                        ✓ Done
                                    </Text>
                                </Box>
                            )}
                        </Box>
                        <Text variant="caption" color="tertiary">{sourcePill}</Text>
                    </Box>
                </Box>

                {/* Amounts row */}
                <Box row justify="space-between" mb="md">
                    <Box>
                        <Text variant="caption" color="tertiary">
                            {goal.type === 'savings' ? 'Saved' : 'Paid Off'}
                        </Text>
                        <Text variant="subheading" weight="bold" color="textHeading">
                            {formatCurrency(goal.fundedAmount)}
                        </Text>
                    </Box>
                    <Box style={styles.rightAlign}>
                        <Text variant="caption" color="tertiary">Target</Text>
                        <Text variant="subheading" weight="semibold" color="textHeading">
                            {formatCurrency(goal.targetAmount)}
                        </Text>
                    </Box>
                </Box>

                {/* Progress bar */}
                <Box mb="sm">
                    <Box row justify="space-between" mb="xs">
                        <Text variant="caption" color="tertiary">
                            {goal.progressPercent}% funded
                        </Text>
                        <Text variant="caption" color="tertiary">
                            {getTimelineHint()}
                        </Text>
                    </Box>
                    <Box
                        style={[
                            styles.progressTrack,
                            { backgroundColor: theme.colors.border },
                        ]}
                    >
                        <View
                            style={[
                                styles.progressFill,
                                {
                                    backgroundColor: getProgressBarColor(),
                                    width: `${Math.min(100, goal.progressPercent)}%`,
                                },
                            ]}
                        />
                    </Box>
                </Box>

                {/* Required monthly (if has target date and is active) */}
                {goal.status === 'active' && goal.targetDate && goal.requiredMonthly > 0 && (
                    <Box
                        row
                        align="center"
                        style={[
                            styles.pacePill,
                            { backgroundColor: theme.colors.goalAccentLight },
                        ]}
                    >
                        <Text style={{ fontSize: 12, marginRight: 4 }}>📅</Text>
                        <Text
                            variant="caption"
                            weight="semibold"
                            style={{ color: theme.colors.goalAccent }}
                        >
                            {formatCurrency(Math.round(goal.requiredMonthly))}/month to stay on track
                        </Text>
                    </Box>
                )}
            </Box>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    iconBox: {
        width: 44,
        height: 44,
        borderRadius: 14,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
    },
    rightAlign: {
        alignItems: 'flex-end',
    },
    progressTrack: {
        height: 6,
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 3,
    },
    pacePill: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
});
