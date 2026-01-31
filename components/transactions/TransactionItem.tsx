import { Box, Text } from '@/components/ui';
import { Transaction } from '@/types/transaction';
import { getCategoryStyle } from '@/utils/categoryIcons';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { TouchableOpacity } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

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
    const amountColor = isExpense ? '#d32f2f' : '#388e3c';

    // Helper for amounts
    const formattedAmount = transaction.amount.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

    return (
        <TouchableOpacity
            onPress={() => onPress?.(transaction)}
            activeOpacity={0.7}
            style={{ marginBottom: 16 }}
        >
            <Box
                row
                align="center"
                justify="space-between"
                p="md"
                style={{
                    backgroundColor: theme.colors.surface,
                    borderRadius: 24, // Soft premium roundness matching image
                    // Soft Shadow
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.04,
                    shadowRadius: 12,
                    elevation: 3,
                }}
            >
                {/* Left: Icon and Details */}
                <Box row align="center" gap="md" style={{ flex: 1 }}>
                    <Box
                        center
                        style={{
                            width: 52,
                            height: 52,
                            borderRadius: 16,
                            backgroundColor: catStyle.bgColor,
                        }}
                    >
                        <Ionicons
                            name={catStyle.icon as any}
                            size={26}
                            color={catStyle.color}
                        />
                    </Box>

                    <Box style={{ flex: 1 }}>
                        <Text
                            variant="subheading"
                            weight="bold"
                            color="textHeading"
                            numberOfLines={1}
                            style={{ fontSize: 17, marginBottom: 2 }}
                        >
                            {transaction.note || catStyle.label}
                        </Text>
                        <Text variant="caption" color="textBody" weight="medium">
                            {catStyle.label}
                        </Text>
                    </Box>
                </Box>

                {/* Right: Amount */}
                <Box align="flex-end">
                    <Text
                        variant="heading"
                        weight="bold"
                        style={{
                            color: amountColor,
                            fontSize: 18,
                            letterSpacing: -0.5,
                        }}
                    >
                        {isExpense ? '-' : '+'}
                        {transaction.currency === 'USD' ? '$' : transaction.currency + ' '}
                        {formattedAmount}
                    </Text>
                </Box>
            </Box>
        </TouchableOpacity>
    );
}
