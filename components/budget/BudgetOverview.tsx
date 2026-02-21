/**
 * BudgetOverview
 * 
 * Main orchestrator component for the Budget Hub screen.
 * Uses useBudget() hook and renders all budget sub-components.
 * Manages sheet state for setup, category detail, and bill editing.
 * Pattern: mirrors LoanOverview.tsx orchestration.
 */

import { Box, Text } from '@/components/ui';
import { useBudget } from '@/hooks/useBudget';
import { Bill, CategoryBudgetSummary } from '@/types/budget';
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

import AddEditBillSheet from './AddEditBillSheet';
import BillCard from './BillCard';
import BudgetCategoryCard from './BudgetCategoryCard';
import BudgetNeedsWantsTile from './BudgetNeedsWantsTile';
import BudgetOverviewCard from './BudgetOverviewCard';
import BudgetSetupSheet from './BudgetSetupSheet';
import CategoryBudgetDetailSheet from './CategoryBudgetDetailSheet';
import EmptyBudgetState from './EmptyBudgetState';

export default function BudgetOverview() {
    const { theme } = useUnistyles();
    const {
        overview,
        config,
        isLoading,
        isFirstTime,
        updateConfig,
        setIncomeOverride,
        upsertCategoryBudget,
        createBill,
        updateBill,
        deleteBill,
        refresh,
    } = useBudget();

    const [showSetupSheet, setShowSetupSheet] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<CategoryBudgetSummary | null>(null);
    const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
    const [showBillSheet, setShowBillSheet] = useState(false);
    const [billCategoryId, setBillCategoryId] = useState<string | undefined>();

    const handleCategoryPress = useCallback((summary: CategoryBudgetSummary) => {
        setSelectedCategory(summary);
    }, []);

    const handleBillPress = useCallback((bill: Bill) => {
        setSelectedBill(bill);
        setShowBillSheet(true);
    }, []);

    const handleAddBill = useCallback((categoryId?: string) => {
        setSelectedBill(null);
        setBillCategoryId(categoryId);
        setShowBillSheet(true);
    }, []);

    if (isLoading) {
        return (
            <Box center p="xxl">
                <Text variant="body" color="tertiary">Loading budget...</Text>
            </Box>
        );
    }

    if (isFirstTime) {
        return (
            <>
                <EmptyBudgetState onSetup={() => setShowSetupSheet(true)} />
                <BudgetSetupSheet
                    visible={showSetupSheet}
                    onClose={() => setShowSetupSheet(false)}
                    onComplete={async () => {
                        setShowSetupSheet(false);
                        await refresh();
                    }}
                />
            </>
        );
    }

    if (!overview) {
        return (
            <Box center p="xxl">
                <Text variant="body" color="tertiary">Unable to load budget data</Text>
            </Box>
        );
    }

    // Separate budgeted vs unbudgeted categories
    const budgetedNeeds = overview.needsSummaries.filter(s => s.mode !== 'off');
    const budgetedWants = overview.wantsSummaries.filter(s => s.mode !== 'off');
    const allBudgeted = [...budgetedNeeds, ...budgetedWants];

    return (
        <>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Overview Card: Income + 50/30/20 Bar */}
                <BudgetOverviewCard
                    data={overview}
                    onEditIncome={() => {
                        // TODO: open income edit sheet
                    }}
                />

                {/* Needs & Wants Tiles */}
                <Box row mx="md" mb="md" style={{ gap: 12 }}>
                    <Box flex={1}>
                        <BudgetNeedsWantsTile
                            label="Needs"
                            emoji="🏠"
                            budgetAmount={overview.needTargetAmount}
                            actualAmount={overview.totalActualNeeds}
                            accentColor={theme.colors.budgetCalm}
                            accentBgColor={theme.colors.budgetCalmLight}
                            categoryCount={overview.needsSummaries.length}
                        />
                    </Box>
                    <Box flex={1}>
                        <BudgetNeedsWantsTile
                            label="Wants"
                            emoji="🎯"
                            budgetAmount={overview.wantTargetAmount}
                            actualAmount={overview.totalActualWants}
                            accentColor={theme.colors.budgetAccent}
                            accentBgColor={theme.colors.budgetAccentLight}
                            categoryCount={overview.wantsSummaries.length}
                        />
                    </Box>
                </Box>

                {/* Bills Summary Tile */}
                {overview.bills.length > 0 && (
                    <Box mx="md" mb="md">
                        <BudgetNeedsWantsTile
                            label="Bills & Obligations"
                            emoji="📋"
                            budgetAmount={overview.totalBillsAmount}
                            actualAmount={overview.totalBillsAmount * (overview.billsPaid / Math.max(1, overview.bills.length))}
                            accentColor={theme.colors.budgetSaved}
                            accentBgColor={theme.colors.budgetSaved + '15'}
                            categoryCount={overview.bills.length}
                        />
                    </Box>
                )}

                {/* Problem Categories */}
                {overview.problemCategories.length > 0 && (
                    <Box mb="md">
                        <Box row justify="space-between" align="center" mx="md" mb="sm">
                            <Text variant="caption" weight="bold" color="tertiary" style={{ letterSpacing: 1 }}>
                                ⚡ PROBLEM CATEGORIES
                            </Text>
                        </Box>
                        {overview.problemCategories.map((summary) => (
                            <BudgetCategoryCard
                                key={summary.categoryId}
                                summary={summary}
                                onPress={handleCategoryPress}
                            />
                        ))}
                    </Box>
                )}

                {/* All Budgeted Categories */}
                {allBudgeted.length > 0 && (
                    <Box mb="md">
                        <Box row justify="space-between" align="center" mx="md" mb="sm">
                            <Text variant="caption" weight="bold" color="tertiary" style={{ letterSpacing: 1 }}>
                                BUDGETED CATEGORIES
                            </Text>
                        </Box>
                        {allBudgeted
                            .filter(s => s.priority !== 'problem_category')
                            .map((summary) => (
                                <BudgetCategoryCard
                                    key={summary.categoryId}
                                    summary={summary}
                                    onPress={handleCategoryPress}
                                />
                            ))}
                    </Box>
                )}

                {/* Bills List */}
                {overview.bills.length > 0 && (
                    <Box mb="md" mx="md">
                        <Box row justify="space-between" align="center" mb="sm">
                            <Text variant="caption" weight="bold" color="tertiary" style={{ letterSpacing: 1 }}>
                                BILLS
                            </Text>
                        </Box>
                        {overview.bills.map((bill) => (
                            <BillCard
                                key={bill.id}
                                bill={bill}
                                onPress={handleBillPress}
                            />
                        ))}
                    </Box>
                )}

                <Box height={80} />
            </ScrollView>

            {/* Setup Sheet */}
            <BudgetSetupSheet
                visible={showSetupSheet}
                onClose={() => setShowSetupSheet(false)}
                onComplete={async () => {
                    setShowSetupSheet(false);
                    await refresh();
                }}
            />

            {/* Category Budget Detail Sheet */}
            <CategoryBudgetDetailSheet
                visible={!!selectedCategory}
                summary={selectedCategory}
                onClose={() => setSelectedCategory(null)}
                onSave={upsertCategoryBudget}
                onAddBill={(categoryId) => handleAddBill(categoryId)}
                bills={overview.bills.filter(b => b.categoryId === selectedCategory?.categoryId)}
            />

            {/* Add/Edit Bill Sheet */}
            <AddEditBillSheet
                visible={showBillSheet}
                bill={selectedBill}
                defaultCategoryId={billCategoryId}
                onClose={() => {
                    setShowBillSheet(false);
                    setSelectedBill(null);
                }}
                onSave={async (input) => {
                    if (selectedBill) {
                        await updateBill(selectedBill.id, input as any);
                    } else {
                        await createBill(input as any);
                    }
                }}
                onDelete={selectedBill ? () => deleteBill(selectedBill.id) : undefined}
            />
        </>
    );
}

const styles = StyleSheet.create({});
