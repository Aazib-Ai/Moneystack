/**
 * BudgetSetupSheet
 * 
 * 4-step first-time budget setup wizard (bottom sheet).
 * Step 1: Income baseline
 * Step 2: 50/30/20 Preview
 * Step 3: Problem categories (strict caps)
 * Step 4: Bills
 */

import { Box, Input, Text } from '@/components/ui';
import { useCategories } from '@/hooks/useCategories';
import { budgetService } from '@/services/budgetService';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

interface BudgetSetupSheetProps {
    visible: boolean;
    onClose: () => void;
    onComplete: () => void;
}

export default function BudgetSetupSheet({ visible, onClose, onComplete }: BudgetSetupSheetProps) {
    const { theme } = useUnistyles();
    const insets = useSafeAreaInsets();
    const { expenseCategories } = useCategories();

    const [currentStep, setCurrentStep] = useState(1);
    const [income, setIncome] = useState('');
    const [needPercent, setNeedPercent] = useState(50);
    const [wantPercent, setWantPercent] = useState(30);
    const [problemCategories, setProblemCategories] = useState<Map<string, number>>(new Map());
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Pre-select high-spend want categories
    const wantCategories = expenseCategories.filter(c => c.budgetRule === 'want');
    const needCategories = expenseCategories.filter(c => c.budgetRule === 'need');

    const toggleProblemCategory = (categoryId: string) => {
        setProblemCategories(prev => {
            const next = new Map(prev);
            if (next.has(categoryId)) {
                next.delete(categoryId);
            } else {
                next.set(categoryId, 0); // 0 = no cap set yet
            }
            return next;
        });
    };

    const setCategoryBudget = (categoryId: string, amount: number) => {
        setProblemCategories(prev => {
            const next = new Map(prev);
            next.set(categoryId, amount);
            return next;
        });
    };

    const handleComplete = async () => {
        setIsSubmitting(true);
        try {
            // Save config
            const incomeNum = parseFloat(income) || 0;
            await budgetService.updateConfig({
                needTargetPercent: needPercent,
                wantTargetPercent: wantPercent,
                periodStartDay: 1,
            });

            // Create period with income override
            const period = await budgetService.getOrCreateCurrentPeriod();
            if (incomeNum > 0) {
                await budgetService.setIncomeOverride(period.id, incomeNum);
            }

            // Save problem category budgets
            for (const [categoryId, amount] of problemCategories) {
                if (amount > 0) {
                    await budgetService.upsertCategoryBudget({
                        categoryId,
                        mode: 'fixed',
                        fixedAmount: amount,
                        priority: 'problem_category',
                    });
                }
            }

            onComplete();
        } catch (error) {
            console.error('Budget setup failed:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const canProceed = () => {
        switch (currentStep) {
            case 1: return income.length > 0 && parseFloat(income) > 0;
            case 2: return true;
            case 3: return true;
            case 4: return true;
            default: return false;
        }
    };

    if (!visible) return null;

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={onClose}
        >
            <View style={[styles.container, { backgroundColor: theme.colors.background, paddingBottom: insets.bottom }]}>
                {/* Header */}
                <Box row justify="space-between" align="center" px="lg" py="md">
                    <Box row align="center" style={{ gap: 8 }}>
                        {currentStep > 1 && (
                            <Pressable onPress={() => setCurrentStep(s => s - 1)} hitSlop={8}>
                                <Ionicons name="arrow-back" size={22} color={theme.colors.textHeading} />
                            </Pressable>
                        )}
                        <Text variant="heading" weight="bold" color="textHeading">
                            Budget Setup
                        </Text>
                    </Box>
                    <Pressable onPress={onClose} hitSlop={8}>
                        <Ionicons name="close" size={24} color={theme.colors.textBody} />
                    </Pressable>
                </Box>

                {/* Progress dots */}
                <Box row justify="center" mb="lg" style={{ gap: 6 }}>
                    {[1, 2, 3, 4].map(step => (
                        <View
                            key={step}
                            style={[
                                styles.dot,
                                {
                                    backgroundColor: step <= currentStep
                                        ? theme.colors.primary
                                        : theme.colors.border,
                                    width: step === currentStep ? 24 : 8,
                                },
                            ]}
                        />
                    ))}
                </Box>

                <ScrollView style={styles.scrollView} contentContainerStyle={{ padding: 24 }}>
                    {/* Step 1: Income */}
                    {currentStep === 1 && (
                        <Box>
                            <Text variant="heading" weight="bold" color="textHeading" style={styles.stepTitle}>
                                What's your monthly income?
                            </Text>
                            <Text variant="body" color="tertiary" style={styles.stepDesc}>
                                This helps us calculate your 50/30/20 targets. You can change it anytime.
                            </Text>
                            <Box mt="lg">
                                <Text variant="caption" weight="semibold" color="textBody" style={{ marginBottom: 8 }}>
                                    Monthly Income (PKR)
                                </Text>
                                <Input
                                    placeholder="e.g., 150000"
                                    value={income}
                                    onChangeText={setIncome}
                                    keyboardType="numeric"
                                />
                            </Box>
                        </Box>
                    )}

                    {/* Step 2: 50/30/20 Preview */}
                    {currentStep === 2 && (
                        <Box>
                            <Text variant="heading" weight="bold" color="textHeading" style={styles.stepTitle}>
                                Your 50/30/20 Split
                            </Text>
                            <Text variant="body" color="tertiary" style={styles.stepDesc}>
                                Based on your categories, here's how your income splits. Adjust if needed.
                            </Text>

                            <Box mt="lg" style={{ gap: 16 }}>
                                {/* Needs */}
                                <Box p="md" style={[styles.splitCard, { backgroundColor: theme.colors.budgetCalmLight, borderRadius: theme.radii.input }]}>
                                    <Box row justify="space-between" align="center">
                                        <Box row align="center" style={{ gap: 8 }}>
                                            <Text style={{ fontSize: 20 }}>🏠</Text>
                                            <Text variant="subheading" weight="bold" color="textHeading">Needs</Text>
                                        </Box>
                                        <Text variant="subheading" weight="bold" style={{ color: theme.colors.budgetCalm }}>
                                            {needPercent}%
                                        </Text>
                                    </Box>
                                    <Text variant="caption" color="tertiary" style={{ marginTop: 4 }}>
                                        {needCategories.length} categories • PKR {Math.round(parseFloat(income || '0') * needPercent / 100).toLocaleString()}
                                    </Text>
                                </Box>

                                {/* Wants */}
                                <Box p="md" style={[styles.splitCard, { backgroundColor: theme.colors.budgetAccentLight, borderRadius: theme.radii.input }]}>
                                    <Box row justify="space-between" align="center">
                                        <Box row align="center" style={{ gap: 8 }}>
                                            <Text style={{ fontSize: 20 }}>🎯</Text>
                                            <Text variant="subheading" weight="bold" color="textHeading">Wants</Text>
                                        </Box>
                                        <Text variant="subheading" weight="bold" style={{ color: theme.colors.budgetAccent }}>
                                            {wantPercent}%
                                        </Text>
                                    </Box>
                                    <Text variant="caption" color="tertiary" style={{ marginTop: 4 }}>
                                        {wantCategories.length} categories • PKR {Math.round(parseFloat(income || '0') * wantPercent / 100).toLocaleString()}
                                    </Text>
                                </Box>

                                {/* Savings */}
                                <Box p="md" style={[styles.splitCard, { backgroundColor: theme.colors.budgetSaved + '15', borderRadius: theme.radii.input }]}>
                                    <Box row justify="space-between" align="center">
                                        <Box row align="center" style={{ gap: 8 }}>
                                            <Text style={{ fontSize: 20 }}>💰</Text>
                                            <Text variant="subheading" weight="bold" color="textHeading">Savings</Text>
                                        </Box>
                                        <Text variant="subheading" weight="bold" style={{ color: theme.colors.budgetSaved }}>
                                            {100 - needPercent - wantPercent}%
                                        </Text>
                                    </Box>
                                    <Text variant="caption" color="tertiary" style={{ marginTop: 4 }}>
                                        PKR {Math.round(parseFloat(income || '0') * (100 - needPercent - wantPercent) / 100).toLocaleString()}
                                    </Text>
                                </Box>
                            </Box>
                        </Box>
                    )}

                    {/* Step 3: Problem Categories */}
                    {currentStep === 3 && (
                        <Box>
                            <Text variant="heading" weight="bold" color="textHeading" style={styles.stepTitle}>
                                Set Strict Caps
                            </Text>
                            <Text variant="body" color="tertiary" style={styles.stepDesc}>
                                Pick the categories where you tend to overspend. We'll track them closely.
                            </Text>

                            <Box mt="lg" style={{ gap: 12 }}>
                                {wantCategories.map(cat => {
                                    const isSelected = problemCategories.has(cat.id);
                                    const budgetAmount = problemCategories.get(cat.id) || 0;
                                    return (
                                        <Box key={cat.id}>
                                            <Pressable
                                                onPress={() => toggleProblemCategory(cat.id)}
                                                style={[
                                                    styles.categoryRow,
                                                    {
                                                        backgroundColor: isSelected
                                                            ? theme.colors.budgetWarnLight
                                                            : theme.colors.surface,
                                                        borderRadius: theme.radii.input,
                                                        borderColor: isSelected
                                                            ? theme.colors.budgetWarn
                                                            : theme.colors.border,
                                                        borderWidth: isSelected ? 1.5 : 1,
                                                    },
                                                ]}
                                            >
                                                <Text style={{ fontSize: 20 }}>{cat.icon}</Text>
                                                <Text variant="body" weight="semibold" color="textHeading" style={{ flex: 1, marginLeft: 12 }}>
                                                    {cat.name}
                                                </Text>
                                                <Ionicons
                                                    name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                                                    size={24}
                                                    color={isSelected ? theme.colors.budgetWarn : theme.colors.border}
                                                />
                                            </Pressable>
                                            {isSelected && (
                                                <Box mt="xs" ml="xxl">
                                                    <Input
                                                        placeholder="Monthly cap (PKR)"
                                                        value={budgetAmount > 0 ? String(budgetAmount) : ''}
                                                        onChangeText={(val) => setCategoryBudget(cat.id, parseFloat(val) || 0)}
                                                        keyboardType="numeric"
                                                    />
                                                </Box>
                                            )}
                                        </Box>
                                    );
                                })}
                            </Box>
                        </Box>
                    )}

                    {/* Step 4: Summary */}
                    {currentStep === 4 && (
                        <Box>
                            <Text variant="heading" weight="bold" color="textHeading" style={styles.stepTitle}>
                                You're All Set! 🎉
                            </Text>
                            <Text variant="body" color="tertiary" style={styles.stepDesc}>
                                Here's a summary of your budget. You can adjust everything later.
                            </Text>

                            <Box mt="lg" style={{ gap: 12 }}>
                                <Box p="md" style={[styles.summaryRow, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input }]}>
                                    <Text variant="body" color="tertiary">Monthly Income</Text>
                                    <Text variant="subheading" weight="bold" color="textHeading">
                                        PKR {parseFloat(income || '0').toLocaleString()}
                                    </Text>
                                </Box>
                                <Box p="md" style={[styles.summaryRow, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input }]}>
                                    <Text variant="body" color="tertiary">Budget Split</Text>
                                    <Text variant="subheading" weight="bold" color="textHeading">
                                        {needPercent}/{wantPercent}/{100 - needPercent - wantPercent}
                                    </Text>
                                </Box>
                                <Box p="md" style={[styles.summaryRow, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input }]}>
                                    <Text variant="body" color="tertiary">Strict Caps</Text>
                                    <Text variant="subheading" weight="bold" color="textHeading">
                                        {problemCategories.size} categories
                                    </Text>
                                </Box>
                            </Box>
                        </Box>
                    )}
                </ScrollView>

                {/* Bottom Action */}
                <Box px="lg" pt="md" style={{ borderTopWidth: 1, borderTopColor: theme.colors.border }}>
                    <Pressable
                        onPress={() => {
                            if (currentStep < 4) {
                                setCurrentStep(s => s + 1);
                            } else {
                                handleComplete();
                            }
                        }}
                        disabled={!canProceed() || isSubmitting}
                        style={[
                            styles.actionButton,
                            {
                                backgroundColor: canProceed() ? theme.colors.primary : theme.colors.border,
                                borderRadius: theme.radii.button,
                                opacity: isSubmitting ? 0.6 : 1,
                            },
                        ]}
                    >
                        <Text
                            variant="subheading"
                            weight="bold"
                            style={{ color: canProceed() ? theme.colors.secondary : theme.colors.textBody }}
                        >
                            {isSubmitting ? 'Saving...' : currentStep < 4 ? 'Next' : 'Start Budgeting'}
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
    dot: {
        height: 8,
        borderRadius: 4,
    },
    stepTitle: {
        marginBottom: 8,
    },
    stepDesc: {
        lineHeight: 22,
    },
    splitCard: {
        // Styled inline
    },
    categoryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 14,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    actionButton: {
        paddingVertical: 16,
        alignItems: 'center',
    },
});
