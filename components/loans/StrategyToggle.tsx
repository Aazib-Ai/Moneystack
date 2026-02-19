/**
 * Strategy Toggle
 * 
 * Segmented control for Snowball vs Avalanche with explanation
 * and "This month's plan" output.
 */

import { Box, Text } from '@/components/ui';
import { generateStrategyPlan } from '@/services/loanCalculations';
import { LoanWithSummary, StrategyMode, StrategyPlan } from '@/types/loan';
import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface StrategyToggleProps {
    loans: LoanWithSummary[];
    strategyPlan: StrategyPlan;
    onStrategyChange: (mode: StrategyMode) => void;
}

export default function StrategyToggle({ loans, strategyPlan, onStrategyChange }: StrategyToggleProps) {
    const { theme } = useUnistyles();
    const activeLoans = loans.filter(l => l.remainingBalance > 0);

    if (activeLoans.length < 2) return null; // Strategy only useful with 2+ loans

    const plan = generateStrategyPlan(activeLoans, strategyPlan.strategyMode, strategyPlan.extraMonthly);

    return (
        <Box mx="md" mb="md">
            {/* Toggle */}
            <Box
                row
                style={[
                    styles.toggleContainer,
                    {
                        backgroundColor: theme.colors.surface,
                        borderRadius: theme.radii.input,
                        borderColor: theme.colors.border,
                    },
                ]}
            >
                <TouchableOpacity
                    onPress={() => onStrategyChange('snowball')}
                    style={[
                        styles.toggleBtn,
                        strategyPlan.strategyMode === 'snowball' && {
                            backgroundColor: theme.colors.loanAccent,
                        },
                    ]}
                >
                    <Text style={{ fontSize: 14 }}>⛄</Text>
                    <Text
                        variant="caption"
                        weight="bold"
                        ml="xs"
                        style={{
                            color: strategyPlan.strategyMode === 'snowball'
                                ? '#FFFFFF'
                                : theme.colors.tertiary,
                        }}
                    >
                        Snowball
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => onStrategyChange('avalanche')}
                    style={[
                        styles.toggleBtn,
                        strategyPlan.strategyMode === 'avalanche' && {
                            backgroundColor: theme.colors.loanAccent,
                        },
                    ]}
                >
                    <Text style={{ fontSize: 14 }}>🏔️</Text>
                    <Text
                        variant="caption"
                        weight="bold"
                        ml="xs"
                        style={{
                            color: strategyPlan.strategyMode === 'avalanche'
                                ? '#FFFFFF'
                                : theme.colors.tertiary,
                        }}
                    >
                        Avalanche
                    </Text>
                </TouchableOpacity>
            </Box>

            {/* Explanation */}
            <Box
                p="md"
                mt="sm"
                style={[
                    styles.explanationBox,
                    {
                        backgroundColor: theme.colors.loanAccentLight,
                        borderRadius: theme.radii.input,
                    },
                ]}
            >
                <Text variant="caption" style={{ color: theme.colors.loanAccent }}>
                    {strategyPlan.strategyMode === 'snowball'
                        ? '⛄ Snowball: Pay smallest balance first for faster wins.'
                        : '🏔️ Avalanche: Pay highest interest rate first to save the most money.'}
                </Text>
            </Box>

            {/* This Month's Plan */}
            {plan.targetLoan && (
                <Box mt="md">
                    <Text variant="caption" weight="bold" color="tertiary" mb="sm">
                        THIS MONTH&apos;S PLAN
                    </Text>
                    {plan.monthlyPlan.map((item) => (
                        <Box
                            key={item.loanId}
                            row
                            align="center"
                            justify="space-between"
                            py="sm"
                            style={{
                                borderBottomWidth: 1,
                                borderBottomColor: theme.colors.border,
                            }}
                        >
                            <Box row align="center" flex={1}>
                                {item.isTarget && (
                                    <Text style={{ fontSize: 12, marginRight: 4 }}>🎯</Text>
                                )}
                                <Text
                                    variant="body"
                                    weight={item.isTarget ? 'bold' : 'medium'}
                                    color="textHeading"
                                >
                                    {item.loanName}
                                </Text>
                            </Box>
                            <Text
                                variant="body"
                                weight="semibold"
                                style={{
                                    color: item.isTarget
                                        ? theme.colors.loanAccent
                                        : theme.colors.textHeading,
                                }}
                            >
                                PKR {Math.round(item.payment).toLocaleString()}
                            </Text>
                        </Box>
                    ))}
                    <Text variant="caption" color="tertiary" mt="sm">
                        {plan.reason}
                    </Text>
                </Box>
            )}
        </Box>
    );
}

const styles = StyleSheet.create({
    toggleContainer: {
        borderWidth: 1,
        padding: 4,
    },
    toggleBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        borderRadius: 10,
    },
    explanationBox: {
        // Styled inline
    },
});
