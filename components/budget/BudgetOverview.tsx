/**
 * BudgetOverview
 * 
 * Main orchestrator component for the Budget Hub screen.
 * Uses useBudget() hook and renders all budget sub-components.
 * Manages sheet state for setup, category detail, bill editing, and income edit.
 */

import { Box, Input, Text } from '@/components/ui';
import { useBudget } from '@/hooks/useBudget';
import { Bill, CategoryBudgetSummary } from '@/types/budget';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet } from 'react-native';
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

    // Income edit state
    const [showIncomeEdit, setShowIncomeEdit] = useState(false);
    const [incomeInput, setIncomeInput] = useState('');
    const [isSavingIncome, setIsSavingIncome] = useState(false);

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

    const handleEditIncome = useCallback(() => {
        if (overview) {
            setIncomeInput(String(Math.round(overview.incomeBaseline)));
        }
        setShowIncomeEdit(true);
    }, [overview]);

    const handleSaveIncome = async () => {
        const amount = parseFloat(incomeInput);
        if (!amount || amount <= 0) {
            Alert.alert('Invalid Amount', 'Please enter a valid income amount.');
            return;
        }
        setIsSavingIncome(true);
        try {
            await setIncomeOverride(amount);
            setShowIncomeEdit(false);
        } catch (error) {
            console.error('Failed to update income:', error);
            Alert.alert('Error', 'Failed to update income. Please try again.');
        } finally {
            setIsSavingIncome(false);
        }
    };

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

    // Unbudgeted categories — these need to be visible so users can set targets
    const unbudgetedNeeds = overview.needsSummaries.filter(s => s.mode === 'off');
    const unbudgetedWants = overview.wantsSummaries.filter(s => s.mode === 'off');
    const allUnbudgeted = [...unbudgetedNeeds, ...unbudgetedWants];

    // Spending insight calculations
    const totalBudgeted = overview.needTargetAmount + overview.wantTargetAmount;
    const totalSpent = overview.totalActualNeeds + overview.totalActualWants;
    const remaining = Math.max(0, totalBudgeted - totalSpent);
    const now = new Date();
    const periodEnd = new Date(overview.period.endDate);
    const daysLeft = Math.max(1, Math.ceil((periodEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
    const dailySafe = Math.round(remaining / daysLeft);
    const spendingPercent = totalBudgeted > 0 ? Math.round((totalSpent / totalBudgeted) * 100) : 0;

    return (
        <>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Overview Card: Income + 50/30/20 Bar */}
                <BudgetOverviewCard
                    data={overview}
                    onEditIncome={handleEditIncome}
                />

                {/* Spending Insight Card */}
                <Box
                    mx="md"
                    mb="md"
                    p="lg"
                    style={[
                        styles.insightCard,
                        {
                            backgroundColor: spendingPercent > 90
                                ? theme.colors.budgetOverLight
                                : spendingPercent > 70
                                    ? theme.colors.budgetWarnLight
                                    : theme.colors.budgetCalmLight,
                            borderRadius: theme.radii.card,
                        },
                    ]}
                >
                    <Box row align="center" style={{ gap: 10 }}>
                        <Text style={{ fontSize: 24 }}>
                            {spendingPercent > 90 ? '⚠️' : spendingPercent > 70 ? '👀' : '✨'}
                        </Text>
                        <Box flex={1}>
                            <Text variant="body" weight="bold" color="textHeading">
                                {spendingPercent > 90
                                    ? 'Spending is high this month'
                                    : spendingPercent > 70
                                        ? 'Keep an eye on spending'
                                        : 'You\'re on track!'}
                            </Text>
                            <Text variant="caption" color="tertiary" style={{ marginTop: 2 }}>
                                {remaining > 0
                                    ? `Safe to spend ~PKR ${dailySafe.toLocaleString()}/day • ${daysLeft} days left`
                                    : 'You\'ve reached your budget limit for this period'}
                            </Text>
                        </Box>
                    </Box>
                </Box>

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

                {/* Unbudgeted Categories — so users can set spending targets */}
                {allUnbudgeted.length > 0 && (
                    <Box mb="md">
                        <Box row justify="space-between" align="center" mx="md" mb="sm">
                            <Text variant="caption" weight="bold" color="tertiary" style={{ letterSpacing: 1 }}>
                                SET SPENDING TARGETS
                            </Text>
                            <Text variant="caption" color="tertiary">
                                {allUnbudgeted.length} categories
                            </Text>
                        </Box>
                        <Text variant="caption" color="tertiary" style={{ marginHorizontal: 16, marginBottom: 8 }}>
                            Tap a category to set a monthly spending limit
                        </Text>
                        {allUnbudgeted.map((summary) => (
                            <BudgetCategoryCard
                                key={summary.categoryId}
                                summary={summary}
                                onPress={handleCategoryPress}
                                compact
                            />
                        ))}
                    </Box>
                )}

                {/* Bills & Obligations — always visible with Add CTA */}
                <Box mb="md" mx="md">
                    <Box row justify="space-between" align="center" mb="sm">
                        <Text variant="caption" weight="bold" color="tertiary" style={{ letterSpacing: 1 }}>
                            BILLS & OBLIGATIONS
                        </Text>
                        <Pressable
                            onPress={() => handleAddBill()}
                            hitSlop={8}
                            style={[
                                styles.addBillBtn,
                                { backgroundColor: theme.colors.primary },
                            ]}
                        >
                            <Box row align="center" style={{ gap: 4 }}>
                                <Ionicons name="add" size={14} color={theme.colors.secondary} />
                                <Text variant="caption" weight="bold" style={{ color: theme.colors.secondary }}>
                                    Add
                                </Text>
                            </Box>
                        </Pressable>
                    </Box>

                    {overview.bills.length === 0 ? (
                        <Box
                            p="lg"
                            align="center"
                            style={{
                                backgroundColor: theme.colors.surface,
                                borderRadius: theme.radii.card,
                                borderWidth: 1,
                                borderColor: theme.colors.border,
                                borderStyle: 'dashed',
                            }}
                        >
                            <Text style={{ fontSize: 28, marginBottom: 8 }}>📋</Text>
                            <Text variant="body" weight="semibold" color="textHeading">
                                No bills yet
                            </Text>
                            <Text variant="caption" color="tertiary" style={{ textAlign: 'center', marginTop: 4 }}>
                                Add recurring bills like rent, utilities, or subscriptions to track them in your budget
                            </Text>
                        </Box>
                    ) : (
                        <>
                            {/* Bills summary */}
                            <Box
                                row
                                justify="space-between"
                                align="center"
                                p="sm"
                                mb="sm"
                                style={{
                                    backgroundColor: theme.colors.budgetSaved + '10',
                                    borderRadius: theme.radii.small,
                                }}
                            >
                                <Text variant="caption" color="tertiary">
                                    {overview.billsPaid} of {overview.bills.length} paid
                                </Text>
                                <Text variant="caption" weight="bold" color="textHeading">
                                    PKR {Math.round(overview.totalBillsAmount).toLocaleString()}
                                </Text>
                            </Box>
                            {overview.bills.map((bill) => (
                                <BillCard
                                    key={bill.id}
                                    bill={bill}
                                    onPress={handleBillPress}
                                />
                            ))}
                        </>
                    )}
                </Box>

                <Box height={80} />
            </ScrollView>

            {/* Income Edit Modal */}
            <Modal
                visible={showIncomeEdit}
                animationType="fade"
                transparent
                onRequestClose={() => setShowIncomeEdit(false)}
            >
                <Pressable
                    style={styles.modalOverlay}
                    onPress={() => setShowIncomeEdit(false)}
                >
                    <Pressable
                        style={[
                            styles.incomeEditCard,
                            {
                                backgroundColor: theme.colors.background,
                                borderRadius: theme.radii.card,
                                shadowColor: theme.colors.shadow,
                            },
                        ]}
                        onPress={() => { }} // Prevent dismissal when tapping inside
                    >
                        <Text variant="heading" weight="bold" color="textHeading" style={{ marginBottom: 4 }}>
                            Edit Monthly Income
                        </Text>
                        <Text variant="caption" color="tertiary" style={{ marginBottom: 16 }}>
                            This sets the baseline for your 50/30/20 targets
                        </Text>
                        <Input
                            placeholder="e.g., 150000"
                            value={incomeInput}
                            onChangeText={setIncomeInput}
                            keyboardType="numeric"
                        />
                        <Box row mt="lg" style={{ gap: 10 }}>
                            <Pressable
                                onPress={() => setShowIncomeEdit(false)}
                                style={[
                                    styles.incomeBtn,
                                    {
                                        backgroundColor: theme.colors.surface,
                                        borderRadius: theme.radii.button,
                                        borderWidth: 1,
                                        borderColor: theme.colors.border,
                                        flex: 1,
                                    },
                                ]}
                            >
                                <Text variant="body" weight="semibold" color="textBody">Cancel</Text>
                            </Pressable>
                            <Pressable
                                onPress={handleSaveIncome}
                                disabled={isSavingIncome}
                                style={[
                                    styles.incomeBtn,
                                    {
                                        backgroundColor: theme.colors.primary,
                                        borderRadius: theme.radii.button,
                                        flex: 1,
                                        opacity: isSavingIncome ? 0.6 : 1,
                                    },
                                ]}
                            >
                                <Text variant="body" weight="bold" color="secondary">
                                    {isSavingIncome ? 'Saving...' : 'Save'}
                                </Text>
                            </Pressable>
                        </Box>
                    </Pressable>
                </Pressable>
            </Modal>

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

const styles = StyleSheet.create({
    insightCard: {
        // Styled inline
    },
    addBillBtn: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    incomeEditCard: {
        width: '100%',
        padding: 24,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 24,
        elevation: 10,
    },
    incomeBtn: {
        paddingVertical: 14,
        alignItems: 'center',
    },
});
