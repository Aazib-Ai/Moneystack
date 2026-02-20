/**
 * Budget Hub Screen
 * 
 * A premium, dedicated hub for managing budgets and bills.
 * Displays the 50/30/20 summary and lists all categorized budgets.
 */

import { BudgetCategoryCard } from '@/components/budget/BudgetCategoryCard';
import { CategoryBudgetSheet } from '@/components/budget/CategoryBudgetSheet';
import { Box, Text } from '@/components/ui';
import { useBills } from '@/hooks/useBills';
import { useBudget } from '@/hooks/useBudget';
import { useCategories } from '@/hooks/useCategories';
import { useTransactions } from '@/hooks/useTransactions';
import { CategoryBudgetSetting } from '@/types/budget';
import { Category } from '@/types/category';
import { calculateCategoryState, calculatePeriodSnapshot } from '@/utils/budget/targetCalculations';
import { getCurrentPeriodBoundaries } from '@/utils/budget/periodCalculations';
import { formatCurrency } from '@/utils/currency';
import { Ionicons } from '@expo/vector-icons';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useRouter } from 'expo-router';
import React, { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

export default function BudgetHubScreen() {
    const { theme } = useUnistyles();
    const router = useRouter();
    const insets = useSafeAreaInsets();

    // Hooks
    const { config, periods, categorySettings, updateCategorySetting, isLoading: isBudgetLoading } = useBudget();
    const { bills, isLoading: isBillsLoading } = useBills();
    const { categories, isLoading: isCategoriesLoading } = useCategories();

    // Simplistic transaction fetching (in reality we fetch only current period)
    const { transactions, isLoading: isTxLoading } = useTransactions();

    const isLoading = isBudgetLoading || isBillsLoading || isCategoriesLoading || isTxLoading;

    // References and State for Budget Sheet
    const budgetSheetRef = useRef<BottomSheetModal>(null);
    const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

    // Derived state for current period
    const currentPeriodBoundaries = useMemo(() => getCurrentPeriodBoundaries(config), [config]);

    // Mocking an active Period obj since we don't have periods creation UI yet
    const currentPeriod = useMemo(() => periods[0] || {
        id: 'temp-period',
        ...currentPeriodBoundaries,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        syncStatus: 'pending',
    }, [periods, currentPeriodBoundaries]);

    const snapshot = useMemo(() => {
        if (!config || !currentPeriod) return null;
        return calculatePeriodSnapshot(config, currentPeriod, transactions, categories);
    }, [config, currentPeriod, transactions, categories]);

    const handleCategoryPress = (category: Category) => {
        setSelectedCategory(category);
        budgetSheetRef.current?.present();
    };

    const handleSaveBudgetSetting = (settingParams: Partial<CategoryBudgetSetting>) => {
        if (selectedCategory) {
            updateCategorySetting(selectedCategory.id, settingParams);
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            {/* Header */}
            <Box row justify="space-between" align="center" px="lg" pb="md" style={{ paddingTop: insets.top + 8 }}>
                <Box row align="center" gap="md">
                    <Pressable onPress={() => router.back()} hitSlop={8}>
                        <Ionicons name="arrow-back" size={24} color={theme.colors.textHeading} />
                    </Pressable>
                    <Text variant="heading" weight="bold">
                        Budget & Bills
                    </Text>
                </Box>
            </Box>

            {isLoading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                </View>
            ) : (
                <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>

                    {/* 50/30/20 Overview Card */}
                    {snapshot && (
                        <Box bg="surface" p="lg" mb="md" style={{ borderRadius: theme.radii.card, marginHorizontal: 16 }}>
                            <Text variant="subheading" weight="bold" mb="sm">Overview ({currentPeriodBoundaries.displayLabel})</Text>

                            <Box row justify="space-between" align="center" mb="md">
                                <Text variant="body" color="tertiary">Income</Text>
                                <Text variant="subheading" weight="bold" color="income">
                                    {formatCurrency(snapshot.totalIncome, config?.currency || 'PKR')}
                                </Text>
                            </Box>

                            <Box gap="sm">
                                <Box row justify="space-between" align="center">
                                    <Text variant="body" color="tertiary">Needs ({config?.needTargetPercent}%)</Text>
                                    <Text variant="body" weight="medium">
                                        {formatCurrency(snapshot.totalActualNeeds, config?.currency || 'PKR')} / {formatCurrency(snapshot.totalBudgetedNeeds, config?.currency || 'PKR')}
                                    </Text>
                                </Box>
                                <Box row justify="space-between" align="center">
                                    <Text variant="body" color="tertiary">Wants ({config?.wantTargetPercent}%)</Text>
                                    <Text variant="body" weight="medium">
                                        {formatCurrency(snapshot.totalActualWants, config?.currency || 'PKR')} / {formatCurrency(snapshot.totalBudgetedWants, config?.currency || 'PKR')}
                                    </Text>
                                </Box>
                                <Box row justify="space-between" align="center">
                                    <Text variant="body" color="tertiary">Savings / Debt ({config?.excludeTargetPercent}%)</Text>
                                    <Text variant="body" weight="medium">
                                        {formatCurrency(snapshot.totalActualExclude, config?.currency || 'PKR')} / {formatCurrency(snapshot.totalBudgetedExclude, config?.currency || 'PKR')}
                                    </Text>
                                </Box>
                            </Box>
                        </Box>
                    )}

                    <Text variant="heading" weight="bold" px="lg" mb="sm">Category Budgets</Text>

                    {categories.filter(c => c.type === 'expense').map(category => {
                        const setting = categorySettings.find(cs => cs.categoryId === category.id);
                        const state = setting ? calculateCategoryState(currentPeriod, setting, snapshot?.totalIncome || 0, bills, transactions, 0) : undefined;

                        return (
                            <BudgetCategoryCard
                                key={category.id}
                                category={category}
                                setting={setting}
                                state={state}
                                onPress={handleCategoryPress}
                            />
                        );
                    })}

                </ScrollView>
            )}

            <CategoryBudgetSheet
                ref={budgetSheetRef}
                category={selectedCategory}
                initialSetting={selectedCategory ? categorySettings.find(cs => cs.categoryId === selectedCategory.id) : undefined}
                onSave={handleSaveBudgetSetting}
                onClose={() => budgetSheetRef.current?.dismiss()}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 40,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
