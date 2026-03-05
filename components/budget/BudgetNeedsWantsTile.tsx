/**
 * BudgetNeedsWantsTile
 * 
 * Compact tile showing group-level budget progress (Needs, Wants, or Bills).
 * Includes progress bar, accent border, and amounts.
 */

import { Box, Text } from '@/components/ui';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import BudgetProgressBar from './BudgetProgressBar';

interface BudgetNeedsWantsTileProps {
    label: string;
    emoji: string;
    budgetAmount: number;
    actualAmount: number;
    accentColor: string;
    accentBgColor: string;
    categoryCount?: number;
    onPress?: () => void;
}

export default function BudgetNeedsWantsTile({
    label,
    emoji,
    budgetAmount,
    actualAmount,
    accentColor,
    accentBgColor,
    categoryCount,
    onPress,
}: BudgetNeedsWantsTileProps) {
    const { theme } = useUnistyles();

    const formatCurrency = (amount: number) => `PKR ${Math.round(amount).toLocaleString()}`;
    const percentUsed = budgetAmount > 0 ? Math.round((actualAmount / budgetAmount) * 100) : 0;
    const isOver = actualAmount > budgetAmount;

    const Wrapper = onPress ? TouchableOpacity : View;

    return (
        <Wrapper
            activeOpacity={0.7}
            onPress={onPress}
            style={[
                styles.tile,
                {
                    backgroundColor: theme.colors.surface,
                    borderRadius: theme.radii.card,
                    shadowColor: theme.colors.shadow,
                    borderLeftWidth: 3,
                    borderLeftColor: accentColor,
                },
            ]}
        >
            {/* Header row: emoji + label + count */}
            <Box row align="center" mb="sm">
                <Box
                    center
                    style={[styles.iconBox, { backgroundColor: accentBgColor }]}
                >
                    <Text style={{ fontSize: 18 }}>{emoji}</Text>
                </Box>
                <Box ml="sm" flex={1}>
                    <Text variant="body" weight="bold" color="textHeading">{label}</Text>
                    {categoryCount !== undefined && (
                        <Text variant="caption" color="tertiary">{categoryCount} categories</Text>
                    )}
                </Box>
            </Box>

            {/* Spent amount — prominent */}
            <Text variant="subheading" weight="bold" style={{ color: accentColor, marginBottom: 2 }}>
                {formatCurrency(actualAmount)}
            </Text>
            <Text variant="caption" color="tertiary" style={{ marginBottom: 8 }}>
                of {formatCurrency(budgetAmount)}
            </Text>

            {/* Progress bar */}
            <BudgetProgressBar spent={actualAmount} budget={budgetAmount} size="sm" />

            {/* Percent pill */}
            <Box row mt="sm" justify="flex-end">
                <Box
                    style={[
                        styles.percentPill,
                        {
                            backgroundColor: isOver
                                ? theme.colors.budgetOverLight
                                : percentUsed >= 80
                                    ? theme.colors.budgetWarnLight
                                    : theme.colors.budgetCalmLight,
                        },
                    ]}
                >
                    <Text
                        variant="caption"
                        weight="bold"
                        style={{
                            color: isOver
                                ? theme.colors.budgetOver
                                : percentUsed >= 80
                                    ? theme.colors.budgetWarn
                                    : theme.colors.budgetCalm,
                            fontSize: 11,
                        }}
                    >
                        {percentUsed}% used
                    </Text>
                </Box>
            </Box>
        </Wrapper>
    );
}

const styles = StyleSheet.create({
    tile: {
        padding: 16,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 2,
    },
    iconBox: {
        width: 36,
        height: 36,
        borderRadius: 10,
    },
    percentPill: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
});
