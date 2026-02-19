/**
 * Payoff Chart
 * 
 * Horizontal bar chart showing remaining balance per loan.
 * Simple, native RN implementation without charting library.
 */

import { Box, Text } from '@/components/ui';
import { LoanWithSummary } from '@/types/loan';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface PayoffChartProps {
    loans: LoanWithSummary[];
}

const BAR_COLORS = [
    '#7C5CFC', '#4ECDC4', '#FF6B6B', '#F7DC6F', '#45B7D1', '#96CEB4', '#DDA0DD',
];

export default function PayoffChart({ loans }: PayoffChartProps) {
    const { theme } = useUnistyles();
    const activeLoans = loans.filter(l => l.remainingBalance > 0);

    if (activeLoans.length === 0) return null;

    const maxBalance = Math.max(...activeLoans.map(l => l.remainingBalance));

    return (
        <Box mx="md" mb="md" p="lg" bg="surface" style={{ borderRadius: theme.radii.card }}>
            <Text variant="caption" weight="bold" color="tertiary" mb="md">
                REMAINING BALANCE
            </Text>

            {activeLoans.map((loan, index) => {
                const widthPercent = maxBalance > 0 ? (loan.remainingBalance / maxBalance) * 100 : 0;
                const color = BAR_COLORS[index % BAR_COLORS.length];

                return (
                    <Box key={loan.id} mb="md">
                        <Box row justify="space-between" mb="xs">
                            <Box row align="center">
                                <Text style={{ fontSize: 14 }}>{loan.icon}</Text>
                                <Text variant="caption" weight="semibold" color="textHeading" ml="xs">
                                    {loan.name}
                                </Text>
                            </Box>
                            <Text variant="caption" weight="bold" color="textHeading">
                                PKR {Math.round(loan.remainingBalance).toLocaleString()}
                            </Text>
                        </Box>
                        <Box style={[styles.barTrack, { backgroundColor: theme.colors.border }]}>
                            <View
                                style={[
                                    styles.barFill,
                                    {
                                        backgroundColor: color,
                                        width: `${Math.max(2, widthPercent)}%`,
                                    },
                                ]}
                            />
                        </Box>
                    </Box>
                );
            })}

            {/* Total */}
            <Box
                row
                justify="space-between"
                pt="md"
                style={{ borderTopWidth: 1, borderTopColor: theme.colors.border }}
            >
                <Text variant="body" weight="bold" color="textHeading">
                    Total Debt
                </Text>
                <Text variant="body" weight="bold" style={{ color: theme.colors.expense }}>
                    PKR {Math.round(activeLoans.reduce((sum, l) => sum + l.remainingBalance, 0)).toLocaleString()}
                </Text>
            </Box>
        </Box>
    );
}

const styles = StyleSheet.create({
    barTrack: {
        height: 8,
        borderRadius: 4,
        overflow: 'hidden',
    },
    barFill: {
        height: '100%',
        borderRadius: 4,
    },
});
