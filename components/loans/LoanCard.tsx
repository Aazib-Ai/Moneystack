/**
 * Loan Card
 * 
 * Individual loan card shown in the portfolio overview.
 * Displays name, icon, balance, APR badge, next due date, EMI, and progress bar.
 */

import { Box, Text } from '@/components/ui';
import { LoanWithSummary } from '@/types/loan';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface LoanCardProps {
    loan: LoanWithSummary;
    onPress: (loan: LoanWithSummary) => void;
    isTarget?: boolean;
}

export default function LoanCard({ loan, onPress, isTarget }: LoanCardProps) {
    const { theme } = useUnistyles();

    const formatDate = (timestamp?: number) => {
        if (!timestamp) return 'N/A';
        return new Date(timestamp).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
        });
    };

    const formatCurrency = (amount: number) => {
        return `PKR ${Math.round(amount).toLocaleString()}`;
    };

    return (
        <TouchableOpacity
            testID="loan-card"
            activeOpacity={0.7}
            onPress={() => onPress(loan)}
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
                        borderLeftColor: isTarget ? theme.colors.loanAccent : 'transparent',
                        borderLeftWidth: isTarget ? 3 : 0,
                    },
                ]}
            >
                {/* Top row: Icon + Name + APR Badge */}
                <Box row align="center" mb="sm">
                    <Box
                        center
                        style={[
                            styles.iconBox,
                            { backgroundColor: theme.colors.loanAccentLight },
                        ]}
                    >
                        <Text style={{ fontSize: 22 }}>{loan.icon || '💰'}</Text>
                    </Box>

                    <Box flex={1} ml="md">
                        <Box row align="center">
                            <Text variant="subheading" weight="bold" color="textHeading" style={{ flex: 1 }}>
                                {loan.name}
                            </Text>
                            <Box
                                style={[
                                    styles.aprBadge,
                                    {
                                        backgroundColor: loan.interestRate >= 15
                                            ? theme.colors.loanWarning + '20'
                                            : theme.colors.loanAccentLight,
                                    },
                                ]}
                            >
                                <Text
                                    variant="caption"
                                    weight="bold"
                                    style={{
                                        color: loan.interestRate >= 15
                                            ? theme.colors.loanWarning
                                            : theme.colors.loanAccent,
                                    }}
                                >
                                    {loan.interestRate}% APR
                                </Text>
                            </Box>
                        </Box>
                        {loan.lender && (
                            <Text variant="caption" color="tertiary">{loan.lender}</Text>
                        )}
                    </Box>
                </Box>

                {/* Balance and EMI row */}
                <Box row justify="space-between" mb="md">
                    <Box>
                        <Text variant="caption" color="tertiary">Remaining</Text>
                        <Text variant="subheading" weight="bold" color="textHeading">
                            {formatCurrency(loan.remainingBalance)}
                        </Text>
                    </Box>
                    <Box style={styles.rightAlign}>
                        <Text variant="caption" color="tertiary">EMI</Text>
                        <Text variant="subheading" weight="semibold" color="textHeading">
                            {formatCurrency(loan.emi)}
                        </Text>
                    </Box>
                </Box>

                {/* Progress bar */}
                <Box mb="sm">
                    <Box row justify="space-between" mb="xs">
                        <Text variant="caption" color="tertiary">
                            {loan.progressPercent}% paid
                        </Text>
                        <Text variant="caption" color="tertiary">
                            Due {formatDate(loan.nextDueDate)}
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
                                    backgroundColor: theme.colors.loanPayoff,
                                    width: `${Math.min(100, loan.progressPercent)}%`,
                                },
                            ]}
                        />
                    </Box>
                </Box>

                {/* Target badge */}
                {isTarget && (
                    <Box
                        row
                        align="center"
                        style={[
                            styles.targetBadge,
                            { backgroundColor: theme.colors.loanAccent + '15' },
                        ]}
                    >
                        <Text style={{ fontSize: 12, marginRight: 4 }}>🎯</Text>
                        <Text
                            variant="caption"
                            weight="bold"
                            style={{ color: theme.colors.loanAccent }}
                        >
                            Target Loan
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
    aprBadge: {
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
    targetBadge: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
});
