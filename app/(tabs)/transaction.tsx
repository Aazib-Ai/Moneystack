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
import { useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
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
    const params = useLocalSearchParams<{ categoryId?: string }>();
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
        categoryId: params.categoryId,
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
            {/* Header - Compact & Integrated */}
            <Box px="lg" pt="md" style={{ paddingTop: insets.top + 8 }}>
                <Text variant="title" weight="bold" color="textHeading" style={{ marginBottom: 12, fontSize: 28, letterSpacing: -0.5 }}>
                    Transactions
                </Text>

                {/* Search Bar - Slimmer height & Higher Contrast */}
                <Box
                    row
                    align="center"
                    px="md"
                    mb="md"
                    style={{
                        height: 48,
                        borderRadius: 50, // Pill Shape (Shape Consistency)
                        backgroundColor: theme.colors.surface,
                        borderWidth: 1,
                        borderColor: theme.colors.border,
                        // Modern Shadow - Crisper
                        shadowColor: theme.colors.shadow,
                        shadowOffset: { width: 0, height: 1 },
                        shadowOpacity: 0.05,
                        shadowRadius: 3,
                        elevation: 1,
                    }}
                >
                    <IconSymbol name="magnifyingglass" size={18} color={theme.colors.textHeading} />
                    <TextInput
                        style={{
                            flex: 1,
                            marginLeft: 10,
                            color: theme.colors.textHeading,
                            fontFamily: theme.typography.fontFamily.medium,
                            fontSize: 16,
                            padding: 0,
                            paddingTop: 2, // Optical centering fix (v6)
                        }}
                        placeholder="Search notes or categories..."
                        placeholderTextColor={theme.colors.textBody} // Directly using textBody for contrast
                        value={searchText}
                        onChangeText={handleSearchChange}
                    />
                    {searchText.length > 0 && (
                        <TouchableOpacity testID="clear-search-button" onPress={() => handleSearchChange('')}>
                            <IconSymbol name="xmark.circle.fill" size={16} color={theme.colors.textBody} />
                        </TouchableOpacity>
                    )}
                </Box>

                {/* Tabs - Compact & Interactive */}
                <Box row gap="sm" pb="sm">
                    {FILTER_OPTIONS.map((option) => {
                        const isActive = activeTab === option.value;
                        return (
                            <TouchableOpacity
                                key={option.value}
                                onPress={() => handleTabChange(option.value)}
                                activeOpacity={0.7}
                                style={{
                                    paddingHorizontal: 16,
                                    paddingVertical: 8,
                                    borderRadius: 50, // Pill Shape (Shape Consistency)
                                    backgroundColor: isActive ? theme.colors.primary : theme.colors.surface,
                                    borderWidth: 1,
                                    borderColor: isActive ? theme.colors.primary : theme.colors.border,
                                }}
                            >
                                <Text
                                    weight="bold"
                                    style={{
                                        color: isActive ? theme.colors.secondary : theme.colors.textBody,
                                        fontSize: 13,
                                    }}
                                >
                                    {option.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </Box>
            </Box>

            {/* List Container */}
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
