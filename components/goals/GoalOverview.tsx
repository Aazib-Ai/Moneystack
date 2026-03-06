/**
 * Goal Overview
 * 
 * Main container component for the Goals tab on the accounts page.
 * Orchestrates all goal sub-components and manages sheet state.
 * Refactored to include Animated Hero Dashboard and elegant Tab Selector.
 */

import { AnimatedCircleProgress, AnimatedTabSelector, Box, Text } from '@/components/ui';
import { useGoals } from '@/hooks/useGoals';
import { GoalWithProgress } from '@/types/goal';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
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
    const [activeTab, setActiveTab] = useState('all');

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
                <ActivityIndicator color={theme.colors.primary} />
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

    const filteredGoals = goals.filter(g => {
        if (activeTab === 'savings') return g.type === 'savings' && g.status === 'active';
        if (activeTab === 'debt') return g.type === 'debt' && g.status === 'active';
        if (activeTab === 'completed') return g.status === 'completed' || g.status === 'archived';
        return g.status === 'active';
    });

    const totalProgress = summary && summary.totalTargetAmount > 0
        ? (summary.totalFundedAmount / summary.totalTargetAmount) * 100
        : 0;

    return (
        <>
            <ScrollView showsVerticalScrollIndicator={false}>

                {/* Hero Dashboard Section */}
                {summary && (
                    <Box mx="md" mt="md" mb="lg" style={styles.heroContainer}>
                        <Box row align="center" justify="space-between" mb="lg">
                            <Box flex={1}>
                                <Text variant="title" weight="bold" color="textHeading">Your Goals</Text>
                                <Text variant="body" color="tertiary" mt="xs">
                                    {summary.totalGoals} active goal{summary.totalGoals !== 1 ? 's' : ''}
                                </Text>
                            </Box>

                            <TouchableOpacity
                                onPress={() => setShowAddSheet(true)}
                                accessibilityLabel="Add Goal"
                                accessibilityRole="button"
                                style={[
                                    styles.addBtnFab,
                                    { backgroundColor: theme.colors.primary, shadowColor: theme.colors.primary }
                                ]}
                            >
                                <Ionicons name="add" size={24} color={theme.colors.surface} />
                            </TouchableOpacity>
                        </Box>

                        <Box row align="center" justify="space-between" mb="lg">
                            <AnimatedCircleProgress
                                progress={totalProgress}
                                size={140}
                                strokeWidth={12}
                                color={theme.colors.primary}
                                emptyColor={theme.colors.border}
                                useGradient={true}
                                gradientColors={[theme.colors.primary, theme.colors.goalCompleted]}
                            >
                                <Text variant="subheading" weight="bold" color="textHeading">
                                    {Math.round(totalProgress)}%
                                </Text>
                                <Text variant="caption" color="tertiary">Funded</Text>
                            </AnimatedCircleProgress>

                            <Box flex={1} ml="lg">
                                <Box mb="md">
                                    <Text variant="caption" color="tertiary">Total Saved</Text>
                                    <Text variant="title" weight="bold" color="textHeading" mt="xxs">
                                        {formatCurrency(summary.totalFundedAmount)}
                                    </Text>
                                </Box>
                                <Box>
                                    <Text variant="caption" color="tertiary">Total Target</Text>
                                    <Text variant="body" weight="semibold" color="textHeading" mt="xxs">
                                        {formatCurrency(summary.totalTargetAmount)}
                                    </Text>
                                </Box>
                            </Box>
                        </Box>

                        {/* Next Action Strip (Glassmorphism feel) */}
                        {summary.monthlyRequired > 0 && (
                            <Box
                                p="md"
                                row
                                align="center"
                                style={[
                                    styles.actionStrip,
                                    {
                                        backgroundColor: theme.colors.surface,
                                        borderRadius: theme.radii.card,
                                        borderWidth: 1,
                                        borderColor: theme.colors.primary + '30',
                                    },
                                ]}
                            >
                                <Box
                                    center
                                    style={[styles.actionIconBox, { backgroundColor: theme.colors.primary + '20' }]}
                                >
                                    <Text style={{ fontSize: 20 }}>📅</Text>
                                </Box>
                                <Box flex={1} ml="md">
                                    <Text variant="caption" weight="bold" style={{ color: theme.colors.primary }}>
                                        Monthly Required
                                    </Text>
                                    <Text variant="body" weight="semibold" color="textHeading">
                                        {formatCurrency(Math.round(summary.monthlyRequired))}/mo to stay on track
                                    </Text>
                                </Box>
                            </Box>
                        )}
                    </Box>
                )}

                {/* Tab Selector */}
                <Box mx="md" mb="md">
                    <AnimatedTabSelector
                        tabs={[
                            { id: 'all', label: 'All' },
                            { id: 'savings', label: 'Savings' },
                            { id: 'debt', label: 'Debt' },
                            { id: 'completed', label: 'Completed' },
                        ]}
                        activeTabId={activeTab}
                        onTabChange={setActiveTab}
                    />
                </Box>

                {/* Goals Bento Grid */}
                <Box mx="md">
                    {filteredGoals.length === 0 ? (
                        <Box py="xl" center>
                            <Text variant="body" color="tertiary">No goals found for this category.</Text>
                        </Box>
                    ) : (
                        <View style={styles.bentoGrid}>
                            {filteredGoals.map((goal, index) => {
                                // First item spans full width, others take 50%
                                const isFullWidth = index === 0 && filteredGoals.length % 2 !== 0;
                                return (
                                    <View key={goal.id} style={{ width: isFullWidth ? '100%' : '48%', marginBottom: 16 }}>
                                        <GoalCard goal={goal} onPress={handleGoalPress} isCompact={!isFullWidth} />
                                    </View>
                                );
                            })}
                        </View>
                    )}
                </Box>

                <Box height={120} />
            </ScrollView>

            <AddGoalSheet
                visible={showAddSheet}
                onClose={() => setShowAddSheet(false)}
                onSave={createGoal}
            />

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
    heroContainer: {
        // Minimal spacing
    },
    addBtnFab: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 6,
    },
    actionStrip: {
        // Glassmorphism approach
    },
    actionIconBox: {
        width: 40,
        height: 40,
        borderRadius: 12,
    },
    bentoGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    }
});
