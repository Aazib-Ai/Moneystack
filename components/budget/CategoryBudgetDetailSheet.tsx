/**
 * CategoryBudgetDetailSheet
 * 
 * Deep-dive sheet for a single category's budget settings.
 * Shows mode selector, amount input, rollover toggle, progress, and bills.
 */

import { Box, Input, Text } from '@/components/ui';
import { Bill, CategoryBudgetSummary, UpdateCategoryBudgetInput } from '@/types/budget';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';
import BillCard from './BillCard';
import BudgetProgressBar from './BudgetProgressBar';

interface CategoryBudgetDetailSheetProps {
    visible: boolean;
    summary: CategoryBudgetSummary | null;
    onClose: () => void;
    onSave: (input: UpdateCategoryBudgetInput) => Promise<any>;
    onAddBill?: (categoryId: string) => void;
    bills: Bill[];
}

type BudgetMode = 'off' | 'fixed' | 'percent_of_income' | 'bill_based';

export default function CategoryBudgetDetailSheet({
    visible,
    summary,
    onClose,
    onSave,
    onAddBill,
    bills,
}: CategoryBudgetDetailSheetProps) {
    const { theme } = useUnistyles();
    const insets = useSafeAreaInsets();

    const [mode, setMode] = useState<BudgetMode>('off');
    const [amount, setAmount] = useState('');
    const [percentOfIncome, setPercentOfIncome] = useState('');
    const [rolloverEnabled, setRolloverEnabled] = useState(false);
    const [isProblem, setIsProblem] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // Sync state from summary when it changes
    useEffect(() => {
        if (summary) {
            setMode(summary.mode);
            setAmount(summary.budgetedAmount > 0 ? String(summary.budgetedAmount) : '');
            setRolloverEnabled(summary.rolloverEnabled);
            setIsProblem(summary.priority === 'problem_category');
        }
    }, [summary]);

    const handleSave = async () => {
        if (!summary) return;
        setIsSaving(true);
        try {
            await onSave({
                categoryId: summary.categoryId,
                mode,
                fixedAmount: mode === 'fixed' ? parseFloat(amount) || undefined : undefined,
                percentOfIncome: mode === 'percent_of_income' ? parseFloat(percentOfIncome) || undefined : undefined,
                rolloverEnabled,
                priority: isProblem ? 'problem_category' : 'normal',
            });
            onClose();
        } catch (error) {
            console.error('Failed to save category budget:', error);
        } finally {
            setIsSaving(false);
        }
    };

    const modes: { value: BudgetMode; label: string }[] = [
        { value: 'off', label: 'Off' },
        { value: 'fixed', label: 'Fixed' },
        { value: 'percent_of_income', label: '% Income' },
        { value: 'bill_based', label: 'Bills' },
    ];

    const getStatusColor = () => {
        if (!summary) return theme.colors.budgetCalm;
        switch (summary.status) {
            case 'under': return theme.colors.budgetCalm;
            case 'approaching': return theme.colors.budgetWarn;
            case 'over': return theme.colors.budgetOver;
        }
    };

    if (!visible || !summary) return null;

    const formatCurrency = (n: number) => `PKR ${Math.round(n).toLocaleString()}`;

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={onClose}
        >
            <View style={[styles.container, { backgroundColor: theme.colors.background, paddingBottom: insets.bottom }]}>
                {/* Header */}
                <Box row justify="space-between" align="center" px="lg" py="md" style={{ borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
                    <Box row align="center" style={{ gap: 10 }}>
                        <Text style={{ fontSize: 24 }}>{summary.categoryIcon}</Text>
                        <Box>
                            <Text variant="heading" weight="bold" color="textHeading">{summary.categoryName}</Text>
                            <Text variant="caption" color="tertiary" style={{ textTransform: 'capitalize' }}>
                                {summary.budgetRule}
                            </Text>
                        </Box>
                    </Box>
                    <Pressable onPress={onClose} hitSlop={8}>
                        <Ionicons name="close" size={24} color={theme.colors.textBody} />
                    </Pressable>
                </Box>

                <ScrollView style={styles.scrollView} contentContainerStyle={{ padding: 20 }}>
                    {/* Progress Visualization */}
                    {summary.effectiveBudget > 0 && (
                        <Box
                            p="lg"
                            mb="lg"
                            style={[styles.progressCard, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.card, shadowColor: theme.colors.shadow }]}
                        >
                            <Box row justify="space-between" mb="sm">
                                <Box>
                                    <Text variant="caption" color="tertiary">Spent</Text>
                                    <Text variant="heading" weight="bold" style={{ color: getStatusColor() }}>
                                        {formatCurrency(summary.actualSpent)}
                                    </Text>
                                </Box>
                                <Box style={{ alignItems: 'flex-end' }}>
                                    <Text variant="caption" color="tertiary">Budget</Text>
                                    <Text variant="heading" weight="bold" color="textHeading">
                                        {formatCurrency(summary.effectiveBudget)}
                                    </Text>
                                </Box>
                            </Box>
                            <BudgetProgressBar
                                spent={summary.actualSpent}
                                budget={summary.budgetedAmount}
                                rollover={summary.rolledOverAmount}
                                size="lg"
                            />
                            <Box row justify="space-between" mt="xs">
                                <Text variant="caption" color="tertiary">{summary.percentUsed}% used</Text>
                                <Text variant="caption" color="tertiary">{formatCurrency(Math.max(0, summary.remainingAmount))} remaining</Text>
                            </Box>
                            <Text variant="caption" color="tertiary" style={{ marginTop: 8, lineHeight: 16 }}>
                                {summary.status === 'over'
                                    ? `You're slightly over. Try reducing by ${formatCurrency(summary.actualSpent - summary.effectiveBudget)} next period to get back on track.`
                                    : summary.status === 'approaching'
                                        ? `Almost at your limit — ${formatCurrency(Math.max(0, summary.remainingAmount))} left.`
                                        : `You've spent ${formatCurrency(summary.actualSpent)} of your ${formatCurrency(summary.effectiveBudget)} ${summary.categoryName} budget.`
                                }
                            </Text>
                        </Box>
                    )}

                    {/* Mode Selector */}
                    <Text variant="body" weight="bold" color="textHeading" style={{ marginBottom: 8 }}>
                        Budget Mode
                    </Text>
                    <Box row mb="lg" style={{ gap: 6 }}>
                        {modes.map(m => (
                            <Pressable
                                key={m.value}
                                onPress={() => setMode(m.value)}
                                style={[
                                    styles.modeChip,
                                    {
                                        backgroundColor: mode === m.value ? theme.colors.primary : theme.colors.surface,
                                        borderColor: mode === m.value ? theme.colors.primary : theme.colors.border,
                                        borderWidth: 1,
                                        borderRadius: theme.radii.button,
                                    },
                                ]}
                            >
                                <Text
                                    variant="caption"
                                    weight={mode === m.value ? 'bold' : 'medium'}
                                    style={{
                                        color: mode === m.value ? theme.colors.secondary : theme.colors.textBody,
                                    }}
                                >
                                    {m.label}
                                </Text>
                            </Pressable>
                        ))}
                    </Box>

                    {/* Amount Input (conditional on mode) */}
                    {mode === 'fixed' && (
                        <Box mb="lg">
                            <Text variant="body" weight="bold" color="textHeading" style={{ marginBottom: 8 }}>
                                Monthly Budget (PKR)
                            </Text>
                            <Input
                                placeholder="e.g., 15000"
                                value={amount}
                                onChangeText={setAmount}
                                keyboardType="numeric"
                            />
                        </Box>
                    )}

                    {mode === 'percent_of_income' && (
                        <Box mb="lg">
                            <Text variant="body" weight="bold" color="textHeading" style={{ marginBottom: 8 }}>
                                % of Income
                            </Text>
                            <Input
                                placeholder="e.g., 10"
                                value={percentOfIncome}
                                onChangeText={setPercentOfIncome}
                                keyboardType="numeric"
                            />
                        </Box>
                    )}

                    {/* Rollover Toggle */}
                    {mode !== 'off' && (
                        <Box
                            row
                            justify="space-between"
                            align="center"
                            p="md"
                            mb="md"
                            style={{
                                backgroundColor: theme.colors.surface,
                                borderRadius: theme.radii.input,
                                borderWidth: 1,
                                borderColor: theme.colors.border,
                            }}
                        >
                            <Box flex={1}>
                                <Text variant="body" weight="semibold" color="textHeading">
                                    Rollover Unused Budget
                                </Text>
                                <Text variant="caption" color="tertiary">
                                    Carry unspent amount to next month
                                </Text>
                            </Box>
                            <Switch
                                value={rolloverEnabled}
                                onValueChange={setRolloverEnabled}
                                trackColor={{ false: theme.colors.border, true: theme.colors.budgetSaved + '60' }}
                                thumbColor={rolloverEnabled ? theme.colors.budgetSaved : theme.colors.surface}
                            />
                        </Box>
                    )}

                    {/* Problem Category Toggle */}
                    {mode !== 'off' && summary.budgetRule === 'want' && (
                        <Box
                            row
                            justify="space-between"
                            align="center"
                            p="md"
                            mb="lg"
                            style={{
                                backgroundColor: isProblem ? theme.colors.budgetWarnLight : theme.colors.surface,
                                borderRadius: theme.radii.input,
                                borderWidth: 1,
                                borderColor: isProblem ? theme.colors.budgetWarn : theme.colors.border,
                            }}
                        >
                            <Box flex={1}>
                                <Text variant="body" weight="semibold" color="textHeading">
                                    ⚡ Mark as Problem Category
                                </Text>
                                <Text variant="caption" color="tertiary">
                                    Gets highlighted in your budget overview
                                </Text>
                            </Box>
                            <Switch
                                value={isProblem}
                                onValueChange={setIsProblem}
                                trackColor={{ false: theme.colors.border, true: theme.colors.budgetWarn + '60' }}
                                thumbColor={isProblem ? theme.colors.budgetWarn : theme.colors.surface}
                            />
                        </Box>
                    )}

                    {/* Bills Section */}
                    <Box mb="lg">
                        <Box row justify="space-between" align="center" mb="sm">
                            <Text variant="body" weight="bold" color="textHeading">
                                Bills ({bills.length})
                            </Text>
                            {onAddBill && (
                                <Pressable
                                    onPress={() => onAddBill(summary.categoryId)}
                                    style={[styles.addBillBtn, { backgroundColor: theme.colors.primary }]}
                                >
                                    <Ionicons name="add" size={16} color={theme.colors.secondary} />
                                </Pressable>
                            )}
                        </Box>
                        {bills.length === 0 ? (
                            <Box p="md" align="center" style={{ backgroundColor: theme.colors.surface, borderRadius: theme.radii.input }}>
                                <Text variant="caption" color="tertiary">No bills for this category</Text>
                            </Box>
                        ) : (
                            bills.map(bill => (
                                <BillCard key={bill.id} bill={bill} />
                            ))
                        )}
                    </Box>
                </ScrollView>

                {/* Save Button */}
                <Box px="lg" pt="md" style={{ borderTopWidth: 1, borderTopColor: theme.colors.border }}>
                    <Pressable
                        onPress={handleSave}
                        disabled={isSaving}
                        style={[
                            styles.saveButton,
                            {
                                backgroundColor: theme.colors.primary,
                                borderRadius: theme.radii.button,
                                opacity: isSaving ? 0.6 : 1,
                            },
                        ]}
                    >
                        <Text variant="subheading" weight="bold" color="secondary">
                            {isSaving ? 'Saving...' : 'Save Changes'}
                        </Text>
                    </Pressable>
                </Box>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    progressCard: {
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    modeChip: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
    },
    addBillBtn: {
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveButton: {
        paddingVertical: 16,
        alignItems: 'center',
    },
});
