import { Box, Text } from '@/components/ui';
import { Transaction } from '@/types/transaction';
import { DailyGroup, groupTransactionsByDate } from '@/utils/transactionGrouping';
import { FlashList } from '@shopify/flash-list';
import React, { Fragment, useMemo } from 'react';
import { ActivityIndicator, RefreshControl, View } from 'react-native';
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

    const renderItem = ({ item }: { item: DailyGroup }) => {
        return (
            <Box mb="sm">
                {/* Date Header - Anchor for the transactions below (Law of Proximity) */}
                <Box px="xs" pb="sm" pt="md">
                    <Text weight="bold" color="textHeading" style={{ fontSize: 18, letterSpacing: -0.3 }}>
                        {item.dateLabel}
                    </Text>
                </Box>

                {/* Transactions flow naturally on background */}
                <Box>
                    {item.transactions.map((tx, index) => (
                        <Fragment key={tx.id}>
                            <TransactionItem
                                transaction={tx}
                                onPress={onTransactionPress}
                            />
                            {/* Modern Inset Divider - Preserves icon flow */}
                            {index < item.transactions.length - 1 && (
                                <View
                                    style={{
                                        height: 1,
                                        backgroundColor: theme.colors.textBody,
                                        marginLeft: 64, // Inset to clear icon container
                                        marginRight: 16,
                                        opacity: 0.2
                                    }}
                                />
                            )}
                        </Fragment>
                    ))}
                </Box>
            </Box>
        );
    };

    const ListEmptyComponent = () => {
        if (isLoading) {
            return (
                <Box center py="xl" testID="transactions-loading">
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                </Box>
            );
        }
        return (
            <Box center py="xl" testID="transactions-list-empty">
                <Text variant="body" color="textBody">No transactions found.</Text>
            </Box>
        );
    };

    const ListFooterComponent = () => {
        if (!isLoadingMore) return <Box style={{ height: 40 }} />;
        return (
            <Box center py="md" testID="transactions-loading-more">
                <ActivityIndicator size="small" color={theme.colors.primary} />
            </Box>
        );
    };

    return (
        <FlashList
            data={data}
            renderItem={renderItem}
            estimatedItemSize={200} // Increased for groups
            keyExtractor={(item) => item.dateLabel}
            contentContainerStyle={{
                paddingHorizontal: theme.spacing.md,
                paddingTop: theme.spacing.md,
                paddingBottom: theme.spacing.xl
            }}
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
