/**
 * What-If Simulator
 * 
 * Interactive sliders/inputs for extra payments with real-time
 * impact calculation (interest saved, time saved).
 */

import { Box, Text } from '@/components/ui';
import { calculateExtraPaymentImpact } from '@/services/loanCalculations';
import { LoanWithSummary, WhatIfResult } from '@/types/loan';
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

    return (
        <Box mx="md" mb="md">
            <Text variant="subheading" weight="bold" color="textHeading" mb="sm">
                💡 What If...
            </Text>
            <Text variant="caption" color="tertiary" mb="md">
                See how extra payments accelerate your payoff
            </Text>

            {/* Input fields */}
            <Box p="lg" bg="surface" mb="md" style={{ borderRadius: theme.radii.card }}>
                {/* Extra Monthly */}
                <Box mb="md">
                    <Text variant="caption" weight="semibold" color="tertiary" mb="xs">
                        EXTRA PER MONTH
                    </Text>
                    <Box
                        row
                        align="center"
                        style={[styles.inputContainer, { backgroundColor: theme.colors.background, borderRadius: theme.radii.input, borderColor: theme.colors.border }]}
                    >
                        <Text variant="body" color="tertiary" style={{ marginRight: 8 }}>PKR</Text>
                        <TextInput
                            value={extraMonthly}
                            onChangeText={setExtraMonthly}
                            keyboardType="numeric"
                            placeholder="0"
                            placeholderTextColor={theme.colors.tertiary + '66'}
                            style={[styles.input, { color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.medium }]}
                        />
                    </Box>
                </Box>

                {/* Extra Yearly */}
                <Box mb="md">
                    <Text variant="caption" weight="semibold" color="tertiary" mb="xs">
                        EXTRA YEARLY (E.G., BONUS)
                    </Text>
                    <Box
                        row
                        align="center"
                        style={[styles.inputContainer, { backgroundColor: theme.colors.background, borderRadius: theme.radii.input, borderColor: theme.colors.border }]}
                    >
                        <Text variant="body" color="tertiary" style={{ marginRight: 8 }}>PKR</Text>
                        <TextInput
                            value={extraYearly}
                            onChangeText={setExtraYearly}
                            keyboardType="numeric"
                            placeholder="0"
                            placeholderTextColor={theme.colors.tertiary + '66'}
                            style={[styles.input, { color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.medium }]}
                        />
                    </Box>
                </Box>

                {/* One-Time */}
                <Box>
                    <Text variant="caption" weight="semibold" color="tertiary" mb="xs">
                        ONE-TIME LUMP SUM
                    </Text>
                    <Box
                        row
                        align="center"
                        style={[styles.inputContainer, { backgroundColor: theme.colors.background, borderRadius: theme.radii.input, borderColor: theme.colors.border }]}
                    >
                        <Text variant="body" color="tertiary" style={{ marginRight: 8 }}>PKR</Text>
                        <TextInput
                            value={oneTimeExtra}
                            onChangeText={setOneTimeExtra}
                            keyboardType="numeric"
                            placeholder="0"
                            placeholderTextColor={theme.colors.tertiary + '66'}
                            style={[styles.input, { color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.medium }]}
                        />
                    </Box>
                </Box>
            </Box>

            {/* Impact Results */}
            {result && (
                <Box
                    p="lg"
                    bg="surface"
                    style={{ borderRadius: theme.radii.card }}
                >
                    <Text variant="caption" weight="bold" color="tertiary" mb="md">
                        IMPACT
                    </Text>

                    <Box row justify="space-between" mb="md">
                        <Box flex={1} mr="md">
                            <Text variant="caption" color="tertiary">Interest Saved</Text>
                            <Text variant="subheading" weight="bold" style={{ color: theme.colors.loanPayoff }}>
                                PKR {Math.round(result.interestSaved).toLocaleString()}
                            </Text>
                        </Box>
                        <Box flex={1}>
                            <Text variant="caption" color="tertiary">Time Saved</Text>
                            <Text variant="subheading" weight="bold" style={{ color: theme.colors.loanPayoff }}>
                                {result.timeSavedMonths} months
                            </Text>
                        </Box>
                    </Box>

                    <Box
                        row
                        justify="space-between"
                        pt="md"
                        style={{ borderTopWidth: 1, borderTopColor: theme.colors.border }}
                    >
                        <Box flex={1} mr="md">
                            <Text variant="caption" color="tertiary">Original Payoff</Text>
                            <Text variant="body" weight="semibold" color="textHeading">
                                {formatDate(result.originalPayoffDate)}
                            </Text>
                        </Box>
                        <Box flex={1}>
                            <Text variant="caption" color="tertiary">New Payoff</Text>
                            <Text
                                variant="body"
                                weight="bold"
                                style={{ color: theme.colors.loanPayoff }}
                            >
                                {formatDate(result.newPayoffDate)} 🎉
                            </Text>
                        </Box>
                    </Box>
                </Box>
            )}
        </Box>
    );
}

const styles = StyleSheet.create({
    inputContainer: {
        borderWidth: 1,
        paddingHorizontal: 16,
        height: 46,
    },
    input: {
        flex: 1,
        fontSize: 16,
        height: 46,
    },
});
