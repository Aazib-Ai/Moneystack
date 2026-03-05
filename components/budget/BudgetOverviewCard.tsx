/**
 * BudgetOverviewCard
 * 
 * Top summary card showing income baseline and 50/30/20 segmented bar.
 * Displays period label, income with edit action, and actual vs target percentages.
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
            <Box row align="center" justify="center" mb="md">
                <View style={[styles.periodBadge, { backgroundColor: theme.colors.budgetAccentLight }]}>
                    <Ionicons name="calendar-outline" size={14} color={theme.colors.budgetAccent} />
                    <Text
                        variant="caption"
                        weight="bold"
                        style={{ color: theme.colors.budgetAccent, marginLeft: 4, letterSpacing: 0.5 }}
                    >
                        {data.period.displayLabel.toUpperCase()}
                    </Text>
                </View>
            </Box>

            {/* Income Baseline */}
            <Box row align="center" justify="center" mb="lg">
                <Box align="center">
                    <Text variant="caption" color="tertiary" style={{ marginBottom: 2 }}>Monthly Income</Text>
                    <Pressable onPress={onEditIncome} style={styles.incomeRow}>
                        <Text variant="title" weight="bold" color="textHeading">
                            {formatCurrency(income)}
                        </Text>
                        {onEditIncome && (
                            <View style={[styles.editBadge, { backgroundColor: theme.colors.budgetAccentLight }]}>
                                <Ionicons name="pencil" size={12} color={theme.colors.budgetAccent} />
                            </View>
                        )}
                    </Pressable>
                </Box>
            </Box>

            {/* 50/30/20 Segmented Bar — thicker for visual impact */}
            <Box mb="md">
                <Box row style={styles.segmentedBar}>
                    {/* Needs segment */}
                    <View style={[
                        styles.segment,
                        {
                            width: needsWidth as any,
                            backgroundColor: theme.colors.budgetCalm,
                            borderTopLeftRadius: 10,
                            borderBottomLeftRadius: 10,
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
                            borderTopRightRadius: 10,
                            borderBottomRightRadius: 10,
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
    periodBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 16,
    },
    incomeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    editBadge: {
        width: 24,
        height: 24,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    segmentedBar: {
        height: 18,
        borderRadius: 10,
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
