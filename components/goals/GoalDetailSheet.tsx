/**
 * Goal Detail Sheet
 * 
 * Full detail view for a single goal.
 * Shows pacing chart, next action, funding source, and actions.
 * Mirrors LoanDetailSheet.tsx pattern.
 */

import { Box, Text } from '@/components/ui';
import { GoalWithProgress, UpdateGoalInput } from '@/types/goal';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import {
    Alert,
    Keyboard,
    Modal,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';
import PacingChart from './PacingChart';

interface GoalDetailSheetProps {
    visible: boolean;
    goal: GoalWithProgress | null;
    onClose: () => void;
    onUpdate: (id: string, input: UpdateGoalInput) => Promise<void>;
    onDelete: (id: string) => Promise<void>;
    onComplete: (id: string) => Promise<void>;
    onArchive: (id: string) => Promise<void>;
    onSetAllocation?: (goalId: string, accountId: string, amount: number) => Promise<any>;
}

export default function GoalDetailSheet({
    visible,
    goal,
    onClose,
    onUpdate,
    onDelete,
    onComplete,
    onArchive,
    onSetAllocation,
}: GoalDetailSheetProps) {
    const { theme } = useUnistyles();
    const insets = useSafeAreaInsets();

    const [editingAllocation, setEditingAllocation] = useState(false);
    const [newAllocation, setNewAllocation] = useState('');

    if (!goal) return null;

    const formatCurrency = (amount: number) => {
        return `RS ${Math.round(amount).toLocaleString()}`;
    };

    const getStatusColor = () => {
        if (goal.status === 'completed') return theme.colors.goalCompleted;
        switch (goal.pacingStatus) {
            case 'ahead': return theme.colors.goalAhead;
            case 'on_track': return theme.colors.goalOnTrack;
            case 'behind': return theme.colors.goalBehind;
        }
    };

    const getStatusMessage = () => {
        if (goal.status === 'completed') return '🎉 Goal Completed!';
        switch (goal.pacingStatus) {
            case 'ahead':
                return '🚀 You\'re ahead of schedule! Keep it up.';
            case 'on_track':
                return '✅ Right on track. Stay consistent.';
            case 'behind':
                return `📈 Add ${formatCurrency(Math.round(goal.requiredMonthly))}/month to catch up.`;
        }
    };

    const handleDelete = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        Alert.alert(
            'Delete Goal?',
            `"${goal.name}" will be removed. This won't affect your accounts or loans.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete', style: 'destructive',
                    onPress: async () => {
                        await onDelete(goal.id);
                        onClose();
                    },
                },
            ]
        );
    };

    const handleComplete = async () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        await onComplete(goal.id);
        onClose();
    };

    const handleArchive = async () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        await onArchive(goal.id);
        onClose();
    };

    const handleAllocationSave = async () => {
        const amount = parseFloat(newAllocation);
        if (!isNaN(amount) && amount >= 0 && onSetAllocation) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            await onSetAllocation(goal.id, goal.fundingSourceId, amount);
            setEditingAllocation(false);
            setNewAllocation('');
        } else {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={onClose}
        >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <Box flex={1} bg="background" style={{ paddingTop: insets.top }}>
                    {/* Header */}
                    <Box row align="center" justify="space-between" px="md" py="md">
                        <View style={{ width: 24 }} />
                        <Text variant="subheading" weight="bold" color="textHeading">
                            Goal Details
                        </Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color={theme.colors.tertiary} />
                        </TouchableOpacity>
                    </Box>

                    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                        {/* Hero: Icon, Name, Progress */}
                        <Box center px="md" mt="md" mb="lg">
                            <Box
                                center
                                style={[styles.heroIcon, { backgroundColor: theme.colors.primary + '15' }]}
                            >
                                <Text style={{ fontSize: 40 }}>{goal.icon || '🎯'}</Text>
                            </Box>
                            <Text variant="heading" weight="bold" color="textHeading" mt="md" center>
                                {goal.name}
                            </Text>
                            <Text variant="caption" color="tertiary" mt="xs">
                                {goal.type === 'savings' ? 'Savings Goal' : 'Debt Payoff Goal'} · {goal.fundingSourceName}
                            </Text>
                        </Box>

                        {/* Status Card */}
                        <Box
                            mx="md"
                            p="lg"
                            bg="surface"
                            style={[
                                styles.statusCard,
                                {
                                    borderRadius: theme.radii.card,
                                    borderLeftColor: getStatusColor(),
                                    shadowColor: theme.colors.shadow,
                                },
                            ]}
                        >
                            <Text variant="body" weight="semibold" style={{ color: getStatusColor() }}>
                                {getStatusMessage()}
                            </Text>
                        </Box>

                        {/* Big Numbers */}
                        <Box mx="md" mt="lg" row>
                            <Box flex={1} center p="md" bg="surface" style={[styles.statCard, { borderRadius: theme.radii.card }]}>
                                <Text variant="caption" color="tertiary">
                                    {goal.type === 'savings' ? 'Saved' : 'Paid Off'}
                                </Text>
                                <Text variant="heading" weight="bold" color="textHeading" mt="xs">
                                    {formatCurrency(goal.fundedAmount)}
                                </Text>
                                <Text variant="caption" weight="bold" style={{ color: getStatusColor() }} mt="xs">
                                    {goal.progressPercent}%
                                </Text>
                            </Box>
                            <Box width={12} />
                            <Box flex={1} center p="md" bg="surface" style={[styles.statCard, { borderRadius: theme.radii.card }]}>
                                <Text variant="caption" color="tertiary">Remaining</Text>
                                <Text variant="heading" weight="bold" color="textHeading" mt="xs">
                                    {formatCurrency(goal.remainingAmount)}
                                </Text>
                                {goal.targetDate && goal.remainingMonths > 0 && (
                                    <Text variant="caption" color="tertiary" mt="xs">
                                        {goal.remainingMonths} months left
                                    </Text>
                                )}
                            </Box>
                        </Box>

                        {/* Progress Bar */}
                        <Box mx="md" mt="lg">
                            <Box
                                style={[
                                    styles.progressTrack,
                                    { backgroundColor: theme.colors.border },
                                ]}
                            >
                                <View
                                    style={[
                                        styles.progressFill,
                                        {
                                            backgroundColor: getStatusColor(),
                                            width: `${Math.min(100, goal.progressPercent)}%`,
                                        },
                                    ]}
                                />
                            </Box>
                            <Box row justify="space-between" mt="xs">
                                <Text variant="caption" color="tertiary">PKR 0</Text>
                                <Text variant="caption" color="tertiary">{formatCurrency(goal.targetAmount)}</Text>
                            </Box>
                        </Box>

                        {/* Pacing Chart */}
                        <PacingChart goal={goal} />

                        {/* Next Action (for active goals with target date and remaining amount) */}
                        {goal.status === 'active' && goal.targetDate && goal.requiredMonthly > 0 && (
                            <Box
                                mx="md"
                                mt="md"
                                p="lg"
                                bg="surface"
                                style={[
                                    styles.actionCard,
                                    {
                                        borderRadius: theme.radii.card,
                                        shadowColor: theme.colors.shadow,
                                    },
                                ]}
                            >
                                <Text variant="caption" weight="bold" color="tertiary" mb="sm">
                                    NEXT ACTION
                                </Text>
                                <Text variant="body" weight="semibold" color="textHeading">
                                    {goal.type === 'savings'
                                        ? `Allocate ${formatCurrency(Math.round(goal.requiredMonthly))} this month`
                                        : `Pay ${formatCurrency(Math.round(goal.requiredMonthly))} this month`}
                                </Text>
                                <Text variant="caption" color="tertiary" mt="xs">
                                    to stay on pace for your target date.
                                </Text>
                            </Box>
                        )}

                        {/* Funding Source / Allocation (savings only) */}
                        {goal.type === 'savings' && (
                            <Box
                                mx="md"
                                mt="md"
                                p="lg"
                                bg="surface"
                                style={[styles.actionCard, { borderRadius: theme.radii.card, shadowColor: theme.colors.shadow }]}
                            >
                                <Box row align="center" justify="space-between" mb="sm">
                                    <Text variant="caption" weight="bold" color="tertiary">
                                        ALLOCATION
                                    </Text>
                                    {!editingAllocation && onSetAllocation && (
                                        <TouchableOpacity onPress={() => {
                                            setEditingAllocation(true);
                                            setNewAllocation(Math.round(goal.allocationAmount || 0).toString());
                                        }}>
                                            <Text variant="caption" weight="bold" style={{ color: theme.colors.primary }}>
                                                Adjust
                                            </Text>
                                        </TouchableOpacity>
                                    )}
                                </Box>

                                {editingAllocation ? (
                                    <Box row align="center" style={{ gap: 8 }}>
                                        <TextInput
                                            value={newAllocation}
                                            onChangeText={setNewAllocation}
                                            keyboardType="numeric"
                                            autoFocus
                                            placeholder="Amount to reserve"
                                            placeholderTextColor={theme.colors.tertiary}
                                            style={[
                                                styles.allocationInput,
                                                {
                                                    backgroundColor: theme.colors.background,
                                                    color: theme.colors.textHeading,
                                                    borderRadius: theme.radii.input,
                                                    borderColor: theme.colors.border,
                                                },
                                            ]}
                                        />
                                        <TouchableOpacity
                                            onPress={handleAllocationSave}
                                            style={[styles.allocBtn, { backgroundColor: theme.colors.primary }]}
                                        >
                                            <Text variant="caption" weight="bold" style={{ color: theme.colors.inverseText }}>Save</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            onPress={() => {
                                                setEditingAllocation(false);
                                                setNewAllocation('');
                                            }}
                                        >
                                            <Text variant="caption" color="tertiary">Cancel</Text>
                                        </TouchableOpacity>
                                    </Box>
                                ) : (
                                    <Box>
                                        <Text variant="body" weight="semibold" color="textHeading">
                                            {formatCurrency(goal.allocationAmount || 0)} reserved
                                        </Text>
                                        <Text variant="caption" color="tertiary" mt="xs">
                                            in {goal.fundingSourceName}
                                        </Text>
                                    </Box>
                                )}
                            </Box>
                        )}

                        {/* Actions */}
                        <Box mx="md" mt="xl" mb="xl">
                            <Text variant="caption" weight="bold" color="tertiary" mb="sm">
                                ACTIONS
                            </Text>

                            {goal.status === 'active' && (
                                <>
                                    <TouchableOpacity
                                        onPress={handleComplete}
                                        style={[styles.actionButton, { backgroundColor: theme.colors.goalCompleted + '15' }]}
                                    >
                                        <Ionicons name="checkmark-circle" size={20} color={theme.colors.goalCompleted} />
                                        <Text variant="body" weight="semibold" style={{ color: theme.colors.goalCompleted, marginLeft: 10 }}>
                                            Mark as Completed
                                        </Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={handleArchive}
                                        style={[styles.actionButton, { backgroundColor: theme.colors.border, marginTop: 8 }]}
                                    >
                                        <Ionicons name="archive" size={20} color={theme.colors.tertiary} />
                                        <Text variant="body" weight="semibold" color="tertiary" style={{ marginLeft: 10 }}>
                                            Archive Goal
                                        </Text>
                                    </TouchableOpacity>
                                </>
                            )}

                            <TouchableOpacity
                                onPress={handleDelete}
                                style={[styles.actionButton, { backgroundColor: theme.colors.expense + '15', marginTop: 8 }]}
                            >
                                <Ionicons name="trash" size={20} color={theme.colors.expense} />
                                <Text variant="body" weight="semibold" style={{ color: theme.colors.expense, marginLeft: 10 }}>
                                    Delete Goal
                                </Text>
                            </TouchableOpacity>
                        </Box>

                        <Box height={60} />
                    </ScrollView>
                </Box>
            </TouchableWithoutFeedback>
        </Modal>
    );
}

const styles = StyleSheet.create({
    scrollContent: {
        paddingBottom: 40,
    },
    heroIcon: {
        width: 80,
        height: 80,
        borderRadius: 40,
    },
    statusCard: {
        borderLeftWidth: 4,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    statCard: {
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.03,
        shadowRadius: 4,
        elevation: 1,
    },
    progressTrack: {
        height: 10,
        borderRadius: 5,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 5,
    },
    actionCard: {
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    allocationInput: {
        flex: 1,
        height: 40,
        paddingHorizontal: 12,
        borderWidth: 1,
        fontSize: 16,
    },
    allocBtn: {
        height: 40,
        paddingHorizontal: 16,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderRadius: 12,
    },
});
