/**
 * BudgetOverviewCard
 * 
 * Top summary card showing income baseline and 50/30/20 segmented bar.
 * Displays period label, income, and actual vs target percentages.
 */

import { Box, Text } from '@/components/ui';
import { BudgetOverviewData } from '@/types/budget';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface BudgetOverviewCardProps {
    data: BudgetOverviewData;
    onEditIncome?: () => void;
}

export default function BudgetOverviewCard({ data, onEditIncome }: BudgetOverviewCardProps) {
    const { theme } = useUnistyles();

    const income = data.incomeBaseline;
    const formatCurrency = (amount: number) => `PKR ${Math.round(amount).toLocaleString()}`;

    // Compute actual percentages
    const totalSpent = data.totalActualNeeds + data.totalActualWants + data.totalActualExclude;
    const needsPercent = income > 0 ? Math.round((data.totalActualNeeds / income) * 100) : 0;
    const wantsPercent = income > 0 ? Math.round((data.totalActualWants / income) * 100) : 0;
    const savingsPercent = income > 0 ? Math.max(0, 100 - needsPercent - wantsPercent) : 0;

    // Target bar widths
    const needsWidth = `${data.config.needTargetPercent}%`;
    const wantsWidth = `${data.config.wantTargetPercent}%`;
    const savingsWidth = `${data.config.excludeTargetPercent}%`;

    return (
        <Box
            mx="md"
            mt="md"
            mb="md"
            p="lg"
            bg="surface"
            style={[styles.card, { borderRadius: theme.radii.card, shadowColor: theme.colors.shadow }]}
        >
            {/* Period Label */}
            <Box row align="center" justify="center" mb="sm">
                <Text variant="caption" weight="bold" color="tertiary" style={{ letterSpacing: 1 }}>
                    {data.period.displayLabel.toUpperCase()}
                </Text>
            </Box>

            {/* Income Baseline */}
            <Box row align="center" justify="center" mb="md">
                <Box align="center">
                    <Text variant="caption" color="tertiary">Monthly Income</Text>
                    <Box row align="center" style={{ gap: 6 }}>
                        <Text variant="title" weight="bold" color="textHeading">
                            {formatCurrency(income)}
                        </Text>
                        {onEditIncome && (
                            <Pressable onPress={onEditIncome} hitSlop={8}>
                                <Ionicons name="pencil-outline" size={16} color={theme.colors.textBody} />
                            </Pressable>
                        )}
                    </Box>
                </Box>
            </Box>

            {/* 50/30/20 Segmented Bar */}
            <Box mb="md">
                <Box row style={styles.segmentedBar}>
                    {/* Needs segment */}
                    <View style={[
                        styles.segment,
                        {
                            width: needsWidth as any,
                            backgroundColor: theme.colors.budgetCalm,
                            borderTopLeftRadius: 6,
                            borderBottomLeftRadius: 6,
                        },
                    ]} />
                    {/* Wants segment */}
                    <View style={[
                        styles.segment,
                        {
                            width: wantsWidth as any,
                            backgroundColor: theme.colors.budgetAccent,
                        },
                    ]} />
                    {/* Savings segment */}
                    <View style={[
                        styles.segment,
                        {
                            width: savingsWidth as any,
                            backgroundColor: theme.colors.budgetSaved,
                            borderTopRightRadius: 6,
                            borderBottomRightRadius: 6,
                        },
                    ]} />
                </Box>
            </Box>

            {/* Labels row */}
            <Box row justify="space-between">
                <Box align="center" flex={1}>
                    <Box row align="center" style={{ gap: 4 }}>
                        <View style={[styles.dot, { backgroundColor: theme.colors.budgetCalm }]} />
                        <Text variant="caption" weight="semibold" color="textBody">Needs</Text>
                    </Box>
                    <Text variant="caption" color="tertiary">
                        {needsPercent}% of {data.config.needTargetPercent}%
                    </Text>
                </Box>
                <Box align="center" flex={1}>
                    <Box row align="center" style={{ gap: 4 }}>
                        <View style={[styles.dot, { backgroundColor: theme.colors.budgetAccent }]} />
                        <Text variant="caption" weight="semibold" color="textBody">Wants</Text>
                    </Box>
                    <Text variant="caption" color="tertiary">
                        {wantsPercent}% of {data.config.wantTargetPercent}%
                    </Text>
                </Box>
                <Box align="center" flex={1}>
                    <Box row align="center" style={{ gap: 4 }}>
                        <View style={[styles.dot, { backgroundColor: theme.colors.budgetSaved }]} />
                        <Text variant="caption" weight="semibold" color="textBody">Savings</Text>
                    </Box>
                    <Text variant="caption" color="tertiary">
                        {savingsPercent}% of {data.config.excludeTargetPercent}%
                    </Text>
                </Box>
            </Box>
        </Box>
    );
}

const styles = StyleSheet.create({
    card: {
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
        elevation: 3,
    },
    segmentedBar: {
        height: 12,
        borderRadius: 6,
        overflow: 'hidden',
    },
    segment: {
        height: '100%',
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
});
