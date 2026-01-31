/**
 * TransactionList
 * 
 * Grouped transaction list with date sections.
 */

import { Box, Text } from '@/components/ui';
import { Transaction } from '@/types/transaction';
import React from 'react';
import { FlatList, RefreshControl, StyleSheet } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import { TransactionCard } from './TransactionCard';

interface TransactionListProps {
    transactions: Transaction[];
    onRefresh?: () => void;
    refreshing?: boolean;
}

interface GroupedTransaction {
    date: string;
    dateLabel: string;
    transactions: Transaction[];
    total: number;
}

export const TransactionList: React.FC<TransactionListProps> = ({
    transactions,
    onRefresh,
    refreshing = false,
}) => {
    const { theme } = useUnistyles();

    // Group transactions by date
    const groupedTransactions = React.useMemo(() => {
        const groups: Record<string, GroupedTransaction> = {};

        transactions.forEach((tx) => {
            const date = new Date(tx.date);
            const dateKey = date.toISOString().split('T')[0]; // YYYY-MM-DD

            if (!groups[dateKey]) {
                groups[dateKey] = {
                    date: dateKey,
                    dateLabel: formatDateLabel(date),
                    transactions: [],
                    total: 0,
                };
            }

            groups[dateKey].transactions.push(tx);

            // Calculate daily total (income - expense)
            const amount = tx.type === 'income' ? tx.amount : -tx.amount;
            groups[dateKey].total += amount;
        });

        // Convert to array and sort by date (newest first)
        return Object.values(groups).sort((a, b) => b.date.localeCompare(a.date));
    }, [transactions]);

    // Format date label (Today, Yesterday, etc.)
    function formatDateLabel(date: Date): string {
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        const dateStr = date.toISOString().split('T')[0];
        const todayStr = today.toISOString().split('T')[0];
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        if (dateStr === todayStr) return 'Today';
        if (dateStr === yesterdayStr) return 'Yesterday';

        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
        });
    }

    // Render empty state
    if (transactions.length === 0) {
        return (
            <Box center style={{ flex: 1, paddingTop: 80 }}>
                <Text variant="heading" color="tertiary" style={{ marginBottom: 8 }}>
                    No transactions yet
                </Text>
                <Text variant="body" color="tertiary">
                    Tap the + button to add your first transaction
                </Text>
            </Box>
        );
    }

    return (
        <FlatList
            data={groupedTransactions}
            keyExtractor={(item) => item.date}
            renderItem={({ item }) => (
                <Box mb="lg">
                    {/* Date Header */}
                    <Box row justify="space-between" align="center" mb="md" px="lg">
                        <Text variant="subheading" weight="semibold" color="textHeading">
                            {item.dateLabel}
                        </Text>
                        <Text
                            variant="body"
                            weight="medium"
                            style={{
                                color:
                                    item.total >= 0
                                        ? theme.colors.primary
                                        : theme.colors.error,
                            }}
                        >
                            {item.total >= 0 ? '+' : ''}
                            {item.total.toLocaleString()}
                        </Text>
                    </Box>

                    {/* Transactions for this date */}
                    <Box px="lg">
                        {item.transactions.map((tx) => (
                            <TransactionCard key={tx.id} transaction={tx} />
                        ))}
                    </Box>
                </Box>
            )}
            refreshControl={
                onRefresh ? (
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={theme.colors.primary}
                    />
                ) : undefined
            }
            contentContainerStyle={styles.contentContainer}
        />
    );
};

const styles = StyleSheet.create({
    contentContainer: {
        paddingTop: 16,
        paddingBottom: 100, // Space for FAB
    },
});
