/**
 * BudgetCategoryCard
 * 
 * Per-category budget card with progress bar, status badge,
 * and rollover indicator. Supports compact mode for unbudgeted categories.
 */

import { Box, Text } from '@/components/ui';
import { CategoryBudgetSummary } from '@/types/budget';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import BudgetProgressBar from './BudgetProgressBar';

interface BudgetCategoryCardProps {
    summary: CategoryBudgetSummary;
    onPress?: (summary: CategoryBudgetSummary) => void;
    compact?: boolean; // For unbudgeted categories — smaller, simpler card
}

export default function BudgetCategoryCard({ summary, onPress, compact }: BudgetCategoryCardProps) {
    const { theme } = useUnistyles();

    const formatCurrency = (amount: number) => `PKR ${Math.round(amount).toLocaleString()}`;

    const getStatusColor = () => {
        switch (summary.status) {
            case 'under': return theme.colors.budgetCalm;
            case 'approaching': return theme.colors.budgetWarn;
            case 'over': return theme.colors.budgetOver;
        }
    };

    const getStatusBgColor = () => {
        switch (summary.status) {
            case 'under': return theme.colors.budgetCalmLight;
            case 'approaching': return theme.colors.budgetWarnLight;
            case 'over': return theme.colors.budgetOverLight;
        }
    };

    const getStatusLabel = () => {
        switch (summary.status) {
            case 'under': return 'On Track';
            case 'approaching': return 'Approaching';
            case 'over': return 'Over Budget';
        }
    };

    // Use category color for icon background, fallback to accent
    const iconBgColor = summary.categoryColor
        ? summary.categoryColor + '20'
        : theme.colors.budgetAccentLight;

    // Compact mode for unbudgeted categories — tap to set a target
    if (compact) {
        return (
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => onPress?.(summary)}
            >
                <Box
                    row
                    align="center"
                    p="md"
                    mb="xs"
                    mx="md"
                    bg="surface"
                    style={[
                        styles.compactCard,
                        {
                            borderRadius: theme.radii.input,
                            borderWidth: 1,
                            borderColor: theme.colors.border,
                        },
                    ]}
                >
                    <Box
                        center
                        style={[
                            styles.compactIconBox,
                            { backgroundColor: iconBgColor },
                        ]}
                    >
                        <Text style={{ fontSize: 18 }}>{summary.categoryIcon || '📦'}</Text>
                    </Box>

                    <Box flex={1} ml="sm">
                        <Text variant="body" weight="semibold" color="textHeading">
                            {summary.categoryName}
                        </Text>
                        <Text variant="caption" color="tertiary" style={{ textTransform: 'capitalize' }}>
                            {summary.budgetRule} • {summary.actualSpent > 0 ? `${formatCurrency(summary.actualSpent)} spent` : 'No spending yet'}
                        </Text>
                    </Box>

                    <Box
                        style={[
                            styles.setTargetPill,
                            {
                                backgroundColor: theme.colors.primary,
                                borderRadius: theme.radii.button,
                            },
                        ]}
                    >
                        <Text variant="caption" weight="bold" style={{ color: theme.colors.secondary, fontSize: 11 }}>
                            Set Target
                        </Text>
                    </Box>
                </Box>
            </TouchableOpacity>
        );
    }

    // Full card for budgeted categories
    return (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => onPress?.(summary)}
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
                            { backgroundColor: iconBgColor },
                        ]}
                    >
                        <Text style={{ fontSize: 22 }}>{summary.categoryIcon || '📦'}</Text>
                    </Box>

                    <Box flex={1} ml="md">
                        <Box row align="center">
                            <Text variant="subheading" weight="bold" color="textHeading" style={{ flex: 1 }}>
                                {summary.categoryName}
                            </Text>
                            {summary.effectiveBudget > 0 && (
                                <View style={[styles.statusBadge, { backgroundColor: getStatusBgColor() }]}>
                                    <Text
                                        variant="caption"
                                        weight="bold"
                                        style={{ color: getStatusColor(), fontSize: 11 }}
                                    >
                                        {getStatusLabel()}
                                    </Text>
                                </View>
                            )}
                        </Box>
                        <Text variant="caption" color="tertiary" style={{ textTransform: 'capitalize' }}>
                            {summary.budgetRule} • {summary.mode === 'off' ? 'No cap' : summary.mode.replace('_', ' ')}
                        </Text>
                    </Box>
                </Box>

                {/* Amounts row */}
                {summary.effectiveBudget > 0 && (
                    <>
                        <Box row justify="space-between" mb="sm">
                            <Box>
                                <Text variant="caption" color="tertiary">Spent</Text>
                                <Text variant="subheading" weight="bold" style={{ color: getStatusColor() }}>
                                    {formatCurrency(summary.actualSpent)}
                                </Text>
                            </Box>
                            <Box style={styles.rightAlign}>
                                <Text variant="caption" color="tertiary">Budget</Text>
                                <Text variant="subheading" weight="semibold" color="textHeading">
                                    {formatCurrency(summary.effectiveBudget)}
                                </Text>
                            </Box>
                        </Box>

                        {/* Progress bar */}
                        <Box mb="sm">
                            <Box row justify="space-between" mb="xs">
                                <Text variant="caption" color="tertiary">
                                    {summary.percentUsed}% used
                                </Text>
                                <Text variant="caption" color="tertiary">
                                    {formatCurrency(Math.max(0, summary.remainingAmount))} left
                                </Text>
                            </Box>
                            <BudgetProgressBar
                                spent={summary.actualSpent}
                                budget={summary.budgetedAmount}
                                rollover={summary.rolledOverAmount}
                                size="md"
                            />
                        </Box>

                        {/* Context message — gentle tone per Budget.md §8 */}
                        <Text variant="caption" color="tertiary" style={{ marginTop: 2, lineHeight: 16 }}>
                            {summary.status === 'over'
                                ? `You're over by ${formatCurrency(summary.actualSpent - summary.effectiveBudget)}. Try reducing next month.`
                                : summary.status === 'approaching'
                                    ? `Almost there — ${formatCurrency(Math.max(0, summary.remainingAmount))} left to spend.`
                                    : `You've spent ${formatCurrency(summary.actualSpent)} of your ${formatCurrency(summary.effectiveBudget)} budget.`
                            }
                        </Text>

                        {/* Rollover indicator */}
                        {summary.rolloverEnabled && summary.rolledOverAmount > 0 && (
                            <Box
                                row
                                align="center"
                                mt="sm"
                                style={[styles.rolloverPill, { backgroundColor: theme.colors.budgetSaved + '15' }]}
                            >
                                <Text style={{ fontSize: 12, marginRight: 4 }}>✨</Text>
                                <Text
                                    variant="caption"
                                    weight="semibold"
                                    style={{ color: theme.colors.budgetSaved }}
                                >
                                    +{formatCurrency(summary.rolledOverAmount)} rolled over
                                </Text>
                            </Box>
                        )}

                        {/* Problem category emphasis */}
                        {summary.priority === 'problem_category' && (
                            <Box
                                row
                                align="center"
                                mt="xs"
                                style={[styles.problemPill, { backgroundColor: theme.colors.budgetWarnLight }]}
                            >
                                <Text style={{ fontSize: 12, marginRight: 4 }}>⚡</Text>
                                <Text
                                    variant="caption"
                                    weight="semibold"
                                    style={{ color: theme.colors.budgetWarn }}
                                >
                                    Problem category — strict cap active
                                </Text>
                            </Box>
                        )}
                    </>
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
    compactCard: {
        // Minimal card for unbudgeted categories
    },
    iconBox: {
        width: 44,
        height: 44,
        borderRadius: 14,
    },
    compactIconBox: {
        width: 36,
        height: 36,
        borderRadius: 10,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
    },
    setTargetPill: {
        paddingHorizontal: 10,
        paddingVertical: 5,
    },
    rightAlign: {
        alignItems: 'flex-end' as const,
    },
    rolloverPill: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
        alignSelf: 'flex-start' as const,
    },
    problemPill: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
        alignSelf: 'flex-start' as const,
    },
});
