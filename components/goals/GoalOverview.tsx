/**
 * Goal Overview
 * 
 * Main container component for the Goals tab on the accounts page.
 * Orchestrates all goal sub-components and manages sheet state.
 * Includes Next Action strip, active goals list, and completed section.
 * Mirrors AssetOverview.tsx / LoanOverview.tsx structure.
 */

import { Box, Text } from '@/components/ui';
import { useGoals } from '@/hooks/useGoals';
import { GoalWithProgress } from '@/types/goal';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import AddGoalSheet from './AddGoalSheet';
import EmptyGoalState from './EmptyGoalState';
import GoalCard from './GoalCard';
import GoalDetailSheet from './GoalDetailSheet';

export default function GoalOverview() {
    const { theme } = useUnistyles();
    const {
        goals,
        summary,
        isLoading,
        createGoal,
        updateGoal,
        deleteGoal,
        archiveGoal,
        completeGoal,
        setAllocation,
    } = useGoals();

    const [showAddSheet, setShowAddSheet] = useState(false);
    const [selectedGoal, setSelectedGoal] = useState<GoalWithProgress | null>(null);
    const [showDetailSheet, setShowDetailSheet] = useState(false);

    const activeGoals = goals.filter(g => g.status === 'active');
    const completedGoals = goals.filter(g => g.status === 'completed' || g.status === 'archived');
    const savingsGoals = activeGoals.filter(g => g.type === 'savings');
    const debtGoals = activeGoals.filter(g => g.type === 'debt');

    const formatCurrency = (amount: number) => {
        return `PKR ${Math.round(amount).toLocaleString()}`;
    };

    const handleGoalPress = (goal: GoalWithProgress) => {
        setSelectedGoal(goal);
        setShowDetailSheet(true);
    };

    // Keep selected goal in sync with the goals list to reflect updates
    const goalToShow = selectedGoal
        ? goals.find(g => g.id === selectedGoal.id) || selectedGoal
        : null;

    if (isLoading) {
        return (
            <Box flex={1} center mt="xxl">
                <ActivityIndicator color={theme.colors.goalAccent} />
            </Box>
        );
    }

    if (goals.length === 0) {
        return (
            <>
                <EmptyGoalState onAddGoal={() => setShowAddSheet(true)} />
                <AddGoalSheet
                    visible={showAddSheet}
                    onClose={() => setShowAddSheet(false)}
                    onSave={createGoal}
                />
            </>
        );
    }

    return (
        <>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Next Action Strip */}
                {summary && summary.monthlyRequired > 0 && (
                    <Box
                        mx="md"
                        mt="md"
                        p="md"
                        row
                        align="center"
                        style={[
                            styles.actionStrip,
                            {
                                backgroundColor: theme.colors.goalAccentLight,
                                borderRadius: theme.radii.card,
                            },
                        ]}
                    >
                        <Text style={{ fontSize: 18, marginRight: 8 }}>📅</Text>
                        <Box flex={1}>
                            <Text variant="caption" weight="bold" style={{ color: theme.colors.goalAccent }}>
                                This Month
                            </Text>
                            <Text variant="body" weight="semibold" color="textHeading">
                                {formatCurrency(Math.round(summary.monthlyRequired))} needed across {summary.totalGoals} goal{summary.totalGoals !== 1 ? 's' : ''}
                            </Text>
                        </Box>
                    </Box>
                )}

                {/* Summary Card */}
                {summary && (
                    <Box
                        mx="md"
                        mt="md"
                        p="lg"
                        bg="surface"
                        row
                        style={[
                            styles.summaryCard,
                            {
                                borderRadius: theme.radii.card,
                                shadowColor: theme.colors.shadow,
                            },
                        ]}
                    >
                        <Box flex={1} center>
                            <Text variant="caption" color="tertiary">Total Target</Text>
                            <Text variant="subheading" weight="bold" color="textHeading" mt="xs">
                                {formatCurrency(summary.totalTargetAmount)}
                            </Text>
                        </Box>
                        <Box flex={1} center>
                            <Text variant="caption" color="tertiary">Funded</Text>
                            <Text variant="subheading" weight="bold" style={{ color: theme.colors.goalAccent }} mt="xs">
                                {formatCurrency(summary.totalFundedAmount)}
                            </Text>
                        </Box>
                    </Box>
                )}

                {/* Add Button */}
                <Box row justify="flex-end" mx="md" mt="md">
                    <TouchableOpacity
                        onPress={() => setShowAddSheet(true)}
                        accessibilityLabel="Add Goal"
                        accessibilityRole="button"
                        testID="add-goal-button"
                        activeOpacity={0.8}
                        style={[
                            styles.addBtn,
                            {
                                backgroundColor: theme.colors.goalAccent,
                            },
                        ]}
                    >
                        <Ionicons name="add" size={22} color={theme.colors.inverseText} />
                    </TouchableOpacity>
                </Box>

                {/* Savings Goals Section */}
                {savingsGoals.length > 0 && (
                    <Box mt="md">
                        <Box mx="md" mb="sm">
                            <Text variant="caption" weight="bold" color="tertiary">
                                SAVINGS GOALS
                            </Text>
                        </Box>
                        {savingsGoals.map(goal => (
                            <GoalCard key={goal.id} goal={goal} onPress={handleGoalPress} />
                        ))}
                    </Box>
                )}

                {/* Debt Goals Section */}
                {debtGoals.length > 0 && (
                    <Box mt="md">
                        <Box mx="md" mb="sm">
                            <Text variant="caption" weight="bold" color="tertiary">
                                DEBT PAYOFF GOALS
                            </Text>
                        </Box>
                        {debtGoals.map(goal => (
                            <GoalCard key={goal.id} goal={goal} onPress={handleGoalPress} />
                        ))}
                    </Box>
                )}

                {/* Completed / Archived Section */}
                {completedGoals.length > 0 && (
                    <Box mt="lg">
                        <Box mx="md" mb="sm">
                            <Text variant="caption" weight="bold" color="tertiary">
                                COMPLETED
                            </Text>
                        </Box>
                        {completedGoals.map(goal => (
                            <GoalCard key={goal.id} goal={goal} onPress={handleGoalPress} />
                        ))}
                    </Box>
                )}

                <Box height={120} />
            </ScrollView>

            {/* Add Goal Sheet */}
            <AddGoalSheet
                visible={showAddSheet}
                onClose={() => setShowAddSheet(false)}
                onSave={createGoal}
            />

            {/* Goal Detail Sheet */}
            <GoalDetailSheet
                visible={showDetailSheet}
                goal={goalToShow}
                onClose={() => {
                    setShowDetailSheet(false);
                    setSelectedGoal(null);
                }}
                onUpdate={updateGoal}
                onDelete={deleteGoal}
                onComplete={completeGoal}
                onArchive={archiveGoal}
                onSetAllocation={setAllocation}
            />
        </>
    );
}

const styles = StyleSheet.create({
    actionStrip: {
        // No shadow needed for this strip
    },
    summaryCard: {
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    addBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
