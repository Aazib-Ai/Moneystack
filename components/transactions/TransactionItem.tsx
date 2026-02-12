import { Box, Text } from '@/components/ui';
import { Transaction } from '@/types/transaction';
import { getCategoryStyle } from '@/utils/categoryIcons';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { TouchableOpacity } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import { isEmoji } from '../../utils/icon';

interface TransactionItemProps {
    transaction: Transaction;
    onPress?: (transaction: Transaction) => void;
}

export function TransactionItem({ transaction, onPress }: TransactionItemProps) {
    const { theme } = useUnistyles();

    const isExpense = transaction.type === 'expense';
    const catStyle = getCategoryStyle(transaction.categoryId, transaction.note);

    // Color Logic matching the image:
    // Expenses: Deep Red (-$XXX.XX)
    // Income: Deep Green (+$XXX.XX)
    const amountColor = isExpense ? theme.colors.expense : theme.colors.income;

    // Helper for amounts
    const formattedAmount = transaction.amount.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

    return (
        <TouchableOpacity
            onPress={() => onPress?.(transaction)}
            activeOpacity={0.7}
            style={{ width: '100%' }}
        >
            <Box
                row
                align="center"
                justify="space-between"
                py="md"
                px="sm"
            >
                {/* Left: Icon and Details */}
                <Box row align="center" gap="md" style={{ flex: 1 }}>
                    {/* Icon Container - Sleeker circular design for list row */}
                    <Box
                        center
                        style={{
                            width: 44,
                            height: 44,
                            borderRadius: 14,
                            backgroundColor: catStyle.bgColor,
                            overflow: 'visible', // Ensure emojis aren't clipped
                        }}
                    >
                        {isEmoji(catStyle.icon as string) ? (
                            <Text style={{
                                fontSize: 20,
                                includeFontPadding: false,
                                textAlignVertical: 'center',
                                textAlign: 'center',
                                lineHeight: 28,
                            }}>
                                {catStyle.icon}
                            </Text>
                        ) : (
                            <Ionicons
                                name={catStyle.icon as any}
                                size={20}
                                color={catStyle.color}
                            />
                        )}
                    </Box>

                    {/* Minor 1px shift for vertical centering calibration */}
                    <Box style={{ flex: 1, marginTop: 1 }}>
                        <Text
                            weight="bold" // Sharp black title
                            color="textHeading"
                            numberOfLines={1}
                            style={{
                                fontSize: 16,
                                marginBottom: 1,
                                letterSpacing: -0.2,
                                textTransform: 'capitalize', // Auto-Capitalization (v6)
                            }}
                        >
                            {transaction.note || catStyle.label}
                        </Text>
                        <Text
                            variant="caption"
                            color="textBody"
                            weight="medium"
                            style={{ textTransform: 'capitalize' }} // Consistency (v7)
                        >
                            {catStyle.label}
                        </Text>
                    </Box>
                </Box>

                {/* Right: Amount - Visual Hierarchy (v6: Tight Syntax) */}
                <Box row align="center" justify="flex-end">
                    <Text
                        style={{
                            color: theme.colors.textBody,
                            fontSize: 12,
                            marginRight: 4, // PKR +121.00 gap (approx 4px)
                            fontFamily: theme.typography.fontFamily.medium,
                            marginBottom: -1, // Visual alignment
                        }}
                    >
                        {transaction.currency === 'USD' ? '$' : transaction.currency}
                    </Text>
                    <Text
                        weight="bold"
                        style={{
                            color: amountColor,
                            fontSize: 17,
                            letterSpacing: -0.4,
                        }}
                    >
                        {isExpense ? '-' : '+'}{formattedAmount}
                    </Text>
                </Box>
            </Box>
        </TouchableOpacity>
    );
}
