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
import { SafeAreaView, ScrollView, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

const FILTER_OPTIONS: { label: string; value: TransactionType | 'all' }[] = [
    { label: 'All', value: 'all' },
    { label: 'Income', value: 'income' },
    { label: 'Expense', value: 'expense' },
];

export default function TransactionPage() {
    const { theme } = useUnistyles();
    const [activeTab, setActiveTab] = useState<TransactionType | 'all'>('all');
    const [searchText, setSearchText] = useState('');

    const {
        transactions,
        isLoading,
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
        <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
            {/* Header - Clean, White/Black, No Lime Background */}
            <Box px="lg" pt="lg" pb="sm">
                <Text variant="title" weight="bold" color="textHeading" style={{ marginBottom: 20 }}>
                    Transactions
                </Text>

                {/* Search Bar - Minimal Grey Fill */}
                <Box
                    row
                    align="center"
                    px="md"
                    mb="lg"
                    style={{
                        height: 50,
                        borderRadius: 16,
                        backgroundColor: theme.colors.surface, // Light grey surface
                        // No border for cleaner look
                    }}
                >
                    <IconSymbol name="magnifyingglass" size={20} color={theme.colors.textBody} />
                    <TextInput
                        style={{
                            flex: 1,
                            marginLeft: 12,
                            color: theme.colors.textHeading,
                            fontFamily: theme.typography.fontFamily.medium,
                            fontSize: 16,
                        }}
                        placeholder="Search transactions..."
                        placeholderTextColor={theme.colors.textBody} // Muted placeholder
                        value={searchText}
                        onChangeText={handleSearchChange}
                    />
                    {searchText.length > 0 && (
                        <TouchableOpacity onPress={() => handleSearchChange('')}>
                            <IconSymbol name="xmark.circle.fill" size={20} color={theme.colors.textBody} />
                        </TouchableOpacity>
                    )}
                </Box>

                {/* Filters - Minimal Text Tabs or Subtle Chips */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 12, paddingBottom: 8 }}
                >
                    {FILTER_OPTIONS.map((option) => {
                        const isActive = activeTab === option.value;
                        return (
                            <TouchableOpacity
                                key={option.value}
                                onPress={() => handleTabChange(option.value)}
                                style={{
                                    paddingHorizontal: 24,
                                    paddingVertical: 10,
                                    borderRadius: 99, // Pill shape
                                    backgroundColor: isActive ? theme.colors.primary : 'transparent', // Lime ONLY for active pill
                                }}
                            >
                                <Text
                                    weight="bold"
                                    style={{
                                        // If active (Lime bg) -> Black text
                                        // If inactive -> Grey text
                                        color: isActive ? theme.colors.secondary : theme.colors.textBody,
                                        fontSize: 15,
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
                    isLoadingMore={isLoadingMore}
                    onRefresh={refresh}
                    onLoadMore={loadMore}
                />
            </Box>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});
