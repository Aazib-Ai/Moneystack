/**
 * Transaction Page
 *
 * Displays a paginated list of transactions with filtering and search.
 * Design: Neo-bank Minimalist (Clean, High Contrast, Minimal Lime)
 */

import { TransactionList } from '@/components/transactions';
import { Box, IconSymbol, Text } from '@/components/ui';
import { useInfiniteTransactions } from '@/hooks/useInfiniteTransactions';
import { TransactionType } from '@/types/transaction';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

const FILTER_OPTIONS: { label: string; value: TransactionType | 'all' }[] = [
    { label: 'All', value: 'all' },
    { label: 'Income', value: 'income' },
    { label: 'Expense', value: 'expense' },
];

export default function TransactionPage() {
    const { theme } = useUnistyles();
    const insets = useSafeAreaInsets();
    const [activeTab, setActiveTab] = useState<TransactionType | 'all'>('all');
    const [searchText, setSearchText] = useState('');

    const {
        transactions,
        isLoading,
        isRefreshing,
        isLoadingMore,
        loadMore,
        refresh,
        updateFilter,
    } = useInfiniteTransactions({
        type: activeTab === 'all' ? undefined : activeTab,
        searchQuery: searchText || undefined,
    });

    const handleSearchChange = (text: string) => {
        setSearchText(text);
        updateFilter({ searchQuery: text || undefined });
    };

    const handleTabChange = (tab: TransactionType | 'all') => {
        setActiveTab(tab);
        updateFilter({ type: tab === 'all' ? undefined : tab });
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            {/* Header - Clean, White/Black, No Lime Background */}
            <Box px="lg" pt="lg" pb="sm" style={{ paddingTop: insets.top + (theme.spacing.lg || 24) }}>
                <Text variant="title" weight="bold" color="textHeading" style={{ marginBottom: 24, fontSize: 32 }}>
                    Transactions
                </Text>

                {/* Search Bar - Modern with soft shadow and better spacing */}
                <Box
                    row
                    align="center"
                    px="md"
                    mb="lg"
                    style={{
                        height: 56,
                        borderRadius: 20,
                        backgroundColor: theme.colors.surface,
                        // Soft Shadow
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.03,
                        shadowRadius: 10,
                        elevation: 2,
                    }}
                >
                    <IconSymbol name="magnifyingglass" size={22} color={theme.colors.textBody} />
                    <TextInput
                        style={{
                            flex: 1,
                            marginLeft: 12,
                            color: theme.colors.textHeading,
                            fontFamily: theme.typography.fontFamily.medium,
                            fontSize: 16,
                        }}
                        placeholder="Search transactions..."
                        placeholderTextColor={theme.colors.textBody}
                        value={searchText}
                        onChangeText={handleSearchChange}
                    />
                    {searchText.length > 0 && (
                        <TouchableOpacity onPress={() => handleSearchChange('')}>
                            <IconSymbol name="xmark.circle.fill" size={20} color={theme.colors.textBody} />
                        </TouchableOpacity>
                    )}
                </Box>

                {/* Filters - Matching the pill design with Lime active state */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 12, paddingBottom: 12 }}
                >
                    {FILTER_OPTIONS.map((option) => {
                        const isActive = activeTab === option.value;
                        return (
                            <TouchableOpacity
                                key={option.value}
                                onPress={() => handleTabChange(option.value)}
                                activeOpacity={0.8}
                                style={{
                                    paddingHorizontal: 28,
                                    paddingVertical: 12,
                                    borderRadius: 99,
                                    backgroundColor: isActive ? theme.colors.primary : 'transparent',
                                    // Subtle border if inactive to match image structure
                                    borderWidth: isActive ? 0 : 0,
                                }}
                            >
                                <Text
                                    weight="bold"
                                    style={{
                                        color: isActive ? theme.colors.secondary : theme.colors.textBody,
                                        fontSize: 16,
                                    }}
                                >
                                    {option.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            </Box>

            {/* List - Clean, no extra padding */}
            <Box flex={1}>
                <TransactionList
                    transactions={transactions}
                    isLoading={isLoading}
                    isRefreshing={isRefreshing}
                    isLoadingMore={isLoadingMore}
                    onRefresh={refresh}
                    onLoadMore={loadMore}
                />
            </Box>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});
