import { Box, Text } from '@/components/ui';
import { Transaction } from '@/types/transaction';
import { groupTransactionsByDate } from '@/utils/transactionGrouping';
import { FlashList } from '@shopify/flash-list';
import React, { useMemo } from 'react';
import { ActivityIndicator, RefreshControl } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import { TransactionItem } from './TransactionItem';

interface TransactionListProps {
    transactions: Transaction[];
    isLoading: boolean;
    isRefreshing: boolean;
    isLoadingMore: boolean;
    onRefresh: () => void;
    onLoadMore: () => void;
    onTransactionPress?: (transaction: Transaction) => void;
}

export function TransactionList({
    transactions,
    isLoading,
    isRefreshing,
    isLoadingMore,
    onRefresh,
    onLoadMore,
    onTransactionPress,
}: TransactionListProps) {
    const { theme } = useUnistyles();

    const data = useMemo(() => groupTransactionsByDate(transactions), [transactions]);

    const renderItem = ({ item }: { item: string | Transaction }) => {
        if (typeof item === 'string') {
            // sticky header or simple header
            return (
                <Box px="xs" pt="md" pb="sm">
                    <Text variant="subheading" weight="bold" color="textBody" style={{ opacity: 0.8 }}>
                        {item}
                    </Text>
                </Box>
            );
        }
        return <TransactionItem transaction={item} onPress={onTransactionPress} />;
    };

    const getItemType = (item: string | Transaction) => {
        return typeof item === 'string' ? 'sectionHeader' : 'row';
    };

    const ListEmptyComponent = () => {
        if (isLoading) {
            return (
                <Box center py="xl">
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                </Box>
            );
        }
        return (
            <Box center py="xl">
                <Text variant="body" color="textBody">No transactions found.</Text>
            </Box>
        );
    };

    const ListFooterComponent = () => {
        if (!isLoadingMore) return <Box style={{ height: 40 }} />;
        return (
            <Box center py="md">
                <ActivityIndicator size="small" color={theme.colors.primary} />
            </Box>
        );
    };

    return (
        <FlashList
            data={data}
            renderItem={renderItem}
            getItemType={getItemType}
            estimatedItemSize={80}
            keyExtractor={(item, index) => typeof item === 'string' ? item : item.id}
            contentContainerStyle={{ paddingHorizontal: theme.spacing.md, paddingBottom: theme.spacing.xl }}
            onEndReached={onLoadMore}
            onEndReachedThreshold={0.5}
            ListEmptyComponent={ListEmptyComponent}
            ListFooterComponent={ListFooterComponent}
            refreshControl={
                <RefreshControl
                    refreshing={isRefreshing}
                    onRefresh={onRefresh}
                    tintColor={theme.colors.primary}
                />
            }
        />
    );
}
