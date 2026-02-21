/**
 * BillCard
 * 
 * Individual bill row showing name, amount, recurrence, and status.
 * System-locked bills show a lock icon and cannot be edited.
 */

import { Box, Text } from '@/components/ui';
import { Bill } from '@/types/budget';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface BillCardProps {
    bill: Bill;
    onPress?: (bill: Bill) => void;
}

export default function BillCard({ bill, onPress }: BillCardProps) {
    const { theme } = useUnistyles();

    const formatCurrency = (amount: number) => `PKR ${Math.round(amount).toLocaleString()}`;

    const getRecurrenceLabel = () => {
        switch (bill.recurrence) {
            case 'monthly': return 'Monthly';
            case 'weekly': return 'Weekly';
            case 'yearly': return 'Yearly';
            default: return 'Custom';
        }
    };

    const isPaid = !!bill.paidTransactionId;
    const isOverdue = !isPaid && bill.periodAnchorDate < Date.now();

    return (
        <TouchableOpacity
            activeOpacity={bill.isSystemLocked ? 1 : 0.7}
            onPress={() => !bill.isSystemLocked && onPress?.(bill)}
            disabled={bill.isSystemLocked && !onPress}
        >
            <Box
                row
                align="center"
                p="md"
                mb="xs"
                style={[
                    styles.row,
                    {
                        backgroundColor: theme.colors.surface,
                        borderRadius: theme.radii.input,
                    },
                ]}
            >
                {/* Icon */}
                <Box
                    center
                    style={[
                        styles.iconBox,
                        {
                            backgroundColor: bill.isSystemLocked
                                ? theme.colors.budgetAccentLight
                                : theme.colors.budgetCalmLight,
                        },
                    ]}
                >
                    <Text style={{ fontSize: 16 }}>
                        {bill.isSystemLocked ? '🔒' : '📄'}
                    </Text>
                </Box>

                {/* Name + recurrence */}
                <Box flex={1} ml="sm">
                    <Text variant="body" weight="semibold" color="textHeading" numberOfLines={1}>
                        {bill.name}
                    </Text>
                    <Box row align="center" style={{ gap: 6 }}>
                        <Text variant="caption" color="tertiary">{getRecurrenceLabel()}</Text>
                        {bill.linkedLoanId && (
                            <Text variant="caption" style={{ color: theme.colors.loanAccent }}>• EMI</Text>
                        )}
                        {bill.linkedGoalId && (
                            <Text variant="caption" style={{ color: theme.colors.goalAccent }}>• Goal</Text>
                        )}
                    </Box>
                </Box>

                {/* Amount + status */}
                <Box align="flex-end">
                    <Text variant="body" weight="bold" color="textHeading">
                        {formatCurrency(bill.amount)}
                    </Text>
                    <View style={[
                        styles.statusChip,
                        {
                            backgroundColor: isPaid
                                ? theme.colors.budgetSaved + '20'
                                : isOverdue
                                    ? theme.colors.budgetOverLight
                                    : theme.colors.budgetCalmLight,
                        },
                    ]}>
                        <Text
                            variant="caption"
                            weight="bold"
                            style={{
                                fontSize: 10,
                                color: isPaid
                                    ? theme.colors.budgetSaved
                                    : isOverdue
                                        ? theme.colors.budgetOver
                                        : theme.colors.budgetCalm,
                            }}
                        >
                            {isPaid ? '✓ Paid' : isOverdue ? 'Overdue' : 'Upcoming'}
                        </Text>
                    </View>
                </Box>
            </Box>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    row: {
        borderWidth: 0,
    },
    iconBox: {
        width: 36,
        height: 36,
        borderRadius: 10,
    },
    statusChip: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        marginTop: 2,
    },
});
