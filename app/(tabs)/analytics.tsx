import {
    DonutCenter,
    DonutChart,
    EmptyState,
    InfoPanel,
    PeriodSelector
} from '@/components/expense-breakdown';
import { Box, ScreenHeader, Text } from '@/components/ui';
import { useExpenseBreakdownData } from '@/hooks/useExpenseBreakdownData';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

export default function AnalyticsScreen() {
    const { theme } = useUnistyles();
    const insets = useSafeAreaInsets();

    // 1. Period State
    const now = new Date();
    const [month, setMonth] = useState(now.getMonth());
    const [year, setYear] = useState(now.getFullYear());

    // 2. Selection State
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

    // 3. Data Hook
    const {
        totalExpenses,
        isEmpty,
        categoryData
    } = useExpenseBreakdownData(month, year);

    const selectedCategory = selectedCategoryId
        ? categoryData.find(c => c.id === selectedCategoryId) || null
        : null;

    const handlePeriodChange = (newMonth: number, newYear: number) => {
        setMonth(newMonth);
        setYear(newYear);
        setSelectedCategoryId(null); // Clear selection on month change
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            {/* Header */}
            <Box px="lg" pt="md" style={{ paddingTop: insets.top + 8 }}>
                <Text variant="title" weight="bold" color="textHeading" style={{ marginBottom: 20 }}>
                    Analytics
                </Text>
            </Box>

            {/* Period Selection */}
            <PeriodSelector
                month={month}
                year={year}
                onPeriodChange={handlePeriodChange}
            />

            {isEmpty ? (
                <EmptyState />
            ) : (
                <View style={{ flex: 1 }}>
                    {/* Visualization Area */}
                    <Box center py="lg" style={{ minHeight: 320 }}>
                        <DonutChart
                            data={categoryData}
                            selectedCategoryId={selectedCategoryId}
                            onSelectCategory={(cat) => setSelectedCategoryId(cat?.id || null)}
                        />
                        <DonutCenter
                            totalAmount={totalExpenses}
                            selectedCategory={selectedCategory}
                        />
                    </Box>

                    {/* Detail Panel */}
                    {selectedCategory && (
                        <InfoPanel category={selectedCategory} />
                    )}

                    {!selectedCategory && (
                        <Box flex={1} center px="xl">
                            <Text variant="body" color="textBody" center>
                                Tap a category slice to see detailed spending analysis and trends.
                            </Text>
                        </Box>
                    )}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});

