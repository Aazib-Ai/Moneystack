/**
 * What-If Simulator
 * 
 * Interactive sliders/inputs for extra payments with real-time
 * impact calculation (interest saved, time saved).
 * Gamified and visually impactful UI.
 */

import { Box, Text } from '@/components/ui';
import { calculateExtraPaymentImpact } from '@/services/loanCalculations';
import { LoanWithSummary, WhatIfResult } from '@/types/loan';
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface WhatIfSimulatorProps {
    loan: LoanWithSummary;
}

export default function WhatIfSimulator({ loan }: WhatIfSimulatorProps) {
    const { theme } = useUnistyles();
    const [extraMonthly, setExtraMonthly] = useState('');
    const [extraYearly, setExtraYearly] = useState('');
    const [oneTimeExtra, setOneTimeExtra] = useState('');

    const result: WhatIfResult | null = useMemo(() => {
        const monthly = parseFloat(extraMonthly) || 0;
        const yearly = parseFloat(extraYearly) || 0;
        const oneTime = parseFloat(oneTimeExtra) || 0;

        if (monthly === 0 && yearly === 0 && oneTime === 0) return null;

        return calculateExtraPaymentImpact(loan, monthly, yearly, oneTime);
    }, [loan, extraMonthly, extraYearly, oneTimeExtra]);

    const formatDate = (timestamp: number) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            month: 'short',
            year: 'numeric',
        });
    };

    const hasImpact = result && (result.interestSaved > 0 || result.timeSavedMonths > 0);

    return (
        <Box mx="md" mb="xl">
            <Box row align="center" mb="md">
                <Box
                    center
                    style={{
                        width: 32,
                        height: 32,
                        borderRadius: 16,
                        backgroundColor: theme.colors.primary + '20',
                        marginRight: 10,
                    }}
                >
                    <Ionicons name="rocket" size={16} color={theme.colors.primary} />
                </Box>
                <Box>
                    <Text variant="subheading" weight="bold" color="textHeading">
                        Speed Up Payoff
                    </Text>
                    <Text variant="caption" color="tertiary">
                        Simulate the impact of extra payments
                    </Text>
                </Box>
            </Box>

            <Box p="lg" bg="surface" style={{ borderRadius: theme.radii.card, borderWidth: 1, borderColor: theme.colors.border }}>

                {/* Inputs Container */}
                <Box mb={hasImpact ? "lg" : undefined}>
                    {/* Extra Monthly */}
                    <Box mb="md">
                        <Text variant="caption" weight="bold" color="tertiary" mb="xs" style={{ letterSpacing: 0.5 }}>
                            EXTRA PER MONTH
                        </Text>
                        <Box
                            row
                            align="center"
                            style={[
                                styles.inputContainer,
                                { backgroundColor: theme.colors.background, borderRadius: theme.radii.input, borderColor: theme.colors.border }
                            ]}
                        >
                            <Text variant="body" weight="semibold" color="tertiary" style={{ marginRight: 8 }}>PKR</Text>
                            <TextInput
                                value={extraMonthly}
                                onChangeText={setExtraMonthly}
                                keyboardType="numeric"
                                placeholder="0"
                                placeholderTextColor={theme.colors.tertiary + '66'}
                                style={[styles.input, { color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.bold }]}
                            />
                        </Box>
                    </Box>

                    {/* One-Time */}
                    <Box mb="md">
                        <Text variant="caption" weight="bold" color="tertiary" mb="xs" style={{ letterSpacing: 0.5 }}>
                            ONE-TIME LUMP SUM
                        </Text>
                        <Box
                            row
                            align="center"
                            style={[
                                styles.inputContainer,
                                { backgroundColor: theme.colors.background, borderRadius: theme.radii.input, borderColor: theme.colors.border }
                            ]}
                        >
                            <Text variant="body" weight="semibold" color="tertiary" style={{ marginRight: 8 }}>PKR</Text>
                            <TextInput
                                value={oneTimeExtra}
                                onChangeText={setOneTimeExtra}
                                keyboardType="numeric"
                                placeholder="0"
                                placeholderTextColor={theme.colors.tertiary + '66'}
                                style={[styles.input, { color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.bold }]}
                            />
                        </Box>
                    </Box>

                    {/* Extra Yearly */}
                    <Box>
                        <Text variant="caption" weight="bold" color="tertiary" mb="xs" style={{ letterSpacing: 0.5 }}>
                            EXTRA YEARLY (E.G., BONUS)
                        </Text>
                        <Box
                            row
                            align="center"
                            style={[
                                styles.inputContainer,
                                { backgroundColor: theme.colors.background, borderRadius: theme.radii.input, borderColor: theme.colors.border }
                            ]}
                        >
                            <Text variant="body" weight="semibold" color="tertiary" style={{ marginRight: 8 }}>PKR</Text>
                            <TextInput
                                value={extraYearly}
                                onChangeText={setExtraYearly}
                                keyboardType="numeric"
                                placeholder="0"
                                placeholderTextColor={theme.colors.tertiary + '66'}
                                style={[styles.input, { color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.bold }]}
                            />
                        </Box>
                    </Box>
                </Box>

                {/* Gamified Impact Results */}
                {hasImpact && (
                    <Box
                        pt="lg"
                        style={{ borderTopWidth: 1, borderTopColor: theme.colors.border }}
                    >
                        <Box row align="center" mb="lg">
                            <Ionicons name="trophy" size={20} color={theme.colors.income} style={{ marginRight: 8 }} />
                            <Text variant="subheading" weight="bold" color="textHeading">
                                Your Reward
                            </Text>
                        </Box>

                        <Box row justify="space-between" mb="lg">
                            <Box flex={1} mr="md"
                                style={{
                                    backgroundColor: theme.colors.income + '15',
                                    padding: 12,
                                    borderRadius: 12,
                                    borderWidth: 1,
                                    borderColor: theme.colors.income + '30'
                                }}
                            >
                                <Text variant="caption" color="tertiary" mb="xs">Interest Saved</Text>
                                <Text variant="heading" weight="bold" style={{ color: theme.colors.income }}>
                                    PKR {Math.round(result.interestSaved).toLocaleString()}
                                </Text>
                            </Box>
                            <Box flex={1}
                                style={{
                                    backgroundColor: theme.colors.primary + '15',
                                    padding: 12,
                                    borderRadius: 12,
                                    borderWidth: 1,
                                    borderColor: theme.colors.primary + '30'
                                }}
                            >
                                <Text variant="caption" color="tertiary" mb="xs">Time Saved</Text>
                                <Text variant="heading" weight="bold" style={{ color: theme.colors.primary }}>
                                    {result.timeSavedMonths} mo
                                </Text>
                            </Box>
                        </Box>

                        <Box row justify="space-between" align="center">
                            <Box flex={1}>
                                <Text variant="caption" color="tertiary" mb="xs">Original Payoff</Text>
                                <Text variant="body" weight="semibold" color="tertiary" style={{ textDecorationLine: 'line-through' }}>
                                    {formatDate(result.originalPayoffDate)}
                                </Text>
                            </Box>
                            <Box flex={1} style={{ alignItems: 'flex-end' }}>
                                <Text variant="caption" color="tertiary" mb="xs">New Freedom Date</Text>
                                <Text
                                    variant="subheading"
                                    weight="bold"
                                    style={{ color: theme.colors.income }}
                                >
                                    {formatDate(result.newPayoffDate)} 🎉
                                </Text>
                            </Box>
                        </Box>
                    </Box>
                )}
            </Box>
        </Box>
    );
}

const styles = StyleSheet.create({
    inputContainer: {
        borderWidth: 1,
        paddingHorizontal: 16,
        height: 52,
    },
    input: {
        flex: 1,
        fontSize: 18,
        height: 52,
    },
});
