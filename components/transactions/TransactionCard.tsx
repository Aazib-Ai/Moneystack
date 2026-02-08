/**
 * TransactionCard
 * 
 * Individual transaction display card.
 */

import { Box, Text } from '@/components/ui';
import { Transaction } from '@/types/transaction';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface TransactionCardProps {
    transaction: Transaction;
}

export const TransactionCard: React.FC<TransactionCardProps> = ({ transaction }) => {
    const { theme } = useUnistyles();
    const isIncome = transaction.type === 'income';

    // Format date
    const date = new Date(transaction.date);
    const timeStr = date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });

    // Format amount with currency
    const amountStr = `${transaction.currency} ${transaction.amount.toLocaleString()}`;

    return (
        <Box
            row
            justify="space-between"
            align="center"
            py="md"
            px="lg"
            bg="surface"
            style={{
                borderRadius: theme.radii.input,
                marginBottom: theme.spacing.sm,
            }}
        >
            {/* Left: Icon and Details */}
            <Box row align="center" gap="md" style={{ flex: 1 }}>
                <Box
                    center
                    style={{
                        width: 48,
                        height: 48,
                        borderRadius: 24,
                        backgroundColor: isIncome
                            ? 'rgba(163, 230, 53, 0.1)'
                            : 'rgba(0, 0, 0, 0.05)',
                    }}
                >
                    <Ionicons
                        name={isIncome ? 'arrow-down' : 'arrow-up'}
                        size={24}
                        color={isIncome ? theme.colors.primary : theme.colors.error}
                    />
                </Box>

                <Box style={{ flex: 1 }}>
                    <Text variant="subheading" weight="semibold" color="textHeading">
                        {transaction.note || (isIncome ? 'Income' : 'Expense')}
                    </Text>
                    <Box row align="center" gap="xs" mt="xs">
                        <Text variant="caption" color="tertiary">
                            {timeStr}
                        </Text>
                        {transaction.syncStatus === 'pending' && (
                            <>
                                <Text variant="caption" color="tertiary">
                                    •
                                </Text>
                                <Ionicons
                                    name="cloud-upload-outline"
                                    size={12}
                                    color={theme.colors.tertiary}
                                />
                            </>
                        )}
                    </Box>
                </Box>
            </Box>

            {/* Right: Amount */}
            <Text
                variant="subheading"
                weight="bold"
                style={{
                    color: isIncome ? theme.colors.primary : theme.colors.error,
                }}
            >
                {isIncome ? '+' : '-'}{` ${amountStr}`}
            </Text>
        </Box>
    );
};

const styles = StyleSheet.create({});
