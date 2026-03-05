/**
 * AddEditBillSheet
 * 
 * Bottom sheet for creating or editing a bill.
 * System-locked bills are read-only.
 */

import { Box, Input, Text } from '@/components/ui';
import { Bill, BillRecurrence, CreateBillInput } from '@/types/budget';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

interface AddEditBillSheetProps {
    visible: boolean;
    bill: Bill | null; // null = create mode
    defaultCategoryId?: string;
    onClose: () => void;
    onSave: (input: CreateBillInput | Partial<Bill>) => Promise<void>;
    onDelete?: () => Promise<void>;
}

export default function AddEditBillSheet({
    visible,
    bill,
    defaultCategoryId,
    onClose,
    onSave,
    onDelete,
}: AddEditBillSheetProps) {
    const { theme } = useUnistyles();
    const insets = useSafeAreaInsets();

    const [name, setName] = useState('');
    const [amount, setAmount] = useState('');
    const [recurrence, setRecurrence] = useState<BillRecurrence>('monthly');
    const [isSaving, setIsSaving] = useState(false);

    const isEdit = !!bill;
    const isLocked = bill?.isSystemLocked;

    // Sync state from bill
    useEffect(() => {
        if (bill) {
            setName(bill.name);
            setAmount(String(bill.amount));
            setRecurrence(bill.recurrence);
        } else {
            setName('');
            setAmount('');
            setRecurrence('monthly');
        }
    }, [bill]);

    const handleSave = async () => {
        if (!name.trim() || !amount.trim()) return;
        setIsSaving(true);
        try {
            if (isEdit) {
                await onSave({
                    name: name.trim(),
                    amount: parseFloat(amount),
                    recurrence,
                });
            } else {
                await onSave({
                    categoryId: defaultCategoryId || '',
                    name: name.trim(),
                    amount: parseFloat(amount),
                    recurrence,
                    periodAnchorDate: Date.now(),
                } as CreateBillInput);
            }
            onClose();
        } catch (error) {
            console.error('Failed to save bill:', error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = () => {
        if (!onDelete) return;
        Alert.alert(
            'Delete Bill',
            `Are you sure you want to delete "${name}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        await onDelete();
                        onClose();
                    },
                },
            ]
        );
    };

    const recurrenceOptions: { value: BillRecurrence; label: string }[] = [
        { value: 'weekly', label: 'Weekly' },
        { value: 'monthly', label: 'Monthly' },
        { value: 'yearly', label: 'Yearly' },
    ];

    const canSave = name.trim().length > 0 && parseFloat(amount) > 0;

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
                <Box row justify="space-between" align="center" px="lg" py="md" style={{ borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
                    <Text variant="heading" weight="bold" color="textHeading">
                        {isLocked ? '🔒 Bill Details' : isEdit ? 'Edit Bill' : 'Add Bill'}
                    </Text>
                    <Pressable onPress={onClose} hitSlop={8}>
                        <Ionicons name="close" size={24} color={theme.colors.textBody} />
                    </Pressable>
                </Box>

                {/* System Lock Banner */}
                {isLocked && (
                    <Box
                        row
                        align="center"
                        mx="lg"
                        mt="md"
                        p="sm"
                        style={{
                            backgroundColor: theme.colors.budgetAccentLight,
                            borderRadius: theme.radii.input,
                        }}
                    >
                        <Ionicons name="lock-closed" size={16} color={theme.colors.budgetAccent} />
                        <Text variant="caption" weight="semibold" ml="xs" style={{ color: theme.colors.budgetAccent, flex: 1 }}>
                            This bill is managed by {bill?.linkedLoanId ? 'your loan EMI' : 'your goal'} and cannot be edited.
                        </Text>
                    </Box>
                )}

                <ScrollView style={styles.scrollView} contentContainerStyle={{ padding: 20 }}>
                    {/* Name */}
                    <Box mb="lg">
                        <Text variant="body" weight="bold" color="textHeading" style={{ marginBottom: 8 }}>
                            Bill Name
                        </Text>
                        <Input
                            placeholder="e.g., Netflix, Rent, Internet"
                            value={name}
                            onChangeText={setName}
                            editable={!isLocked}
                        />
                    </Box>

                    {/* Amount */}
                    <Box mb="lg">
                        <Text variant="body" weight="bold" color="textHeading" style={{ marginBottom: 8 }}>
                            Amount (PKR)
                        </Text>
                        <Input
                            placeholder="e.g., 2000"
                            value={amount}
                            onChangeText={setAmount}
                            keyboardType="numeric"
                            editable={!isLocked}
                        />
                    </Box>

                    {/* Recurrence */}
                    <Box mb="lg">
                        <Text variant="body" weight="bold" color="textHeading" style={{ marginBottom: 8 }}>
                            Recurrence
                        </Text>
                        <Box row style={{ gap: 8 }}>
                            {recurrenceOptions.map(opt => (
                                <Pressable
                                    key={opt.value}
                                    onPress={() => !isLocked && setRecurrence(opt.value)}
                                    disabled={isLocked}
                                    style={[
                                        styles.recurrenceChip,
                                        {
                                            backgroundColor: recurrence === opt.value ? theme.colors.primary : theme.colors.surface,
                                            borderColor: recurrence === opt.value ? theme.colors.primary : theme.colors.border,
                                            borderWidth: 1,
                                            borderRadius: theme.radii.button,
                                            opacity: isLocked ? 0.5 : 1,
                                        },
                                    ]}
                                >
                                    <Text
                                        variant="body"
                                        weight={recurrence === opt.value ? 'bold' : 'medium'}
                                        style={{
                                            color: recurrence === opt.value ? theme.colors.secondary : theme.colors.textBody,
                                        }}
                                    >
                                        {opt.label}
                                    </Text>
                                </Pressable>
                            ))}
                        </Box>
                    </Box>

                    {/* Linked Info */}
                    {isLocked && bill?.linkedLoanId && (
                        <Box p="md" mb="md" style={{ backgroundColor: theme.colors.loanAccentLight, borderRadius: theme.radii.input }}>
                            <Text variant="caption" weight="semibold" style={{ color: theme.colors.loanAccent }}>
                                💰 Linked to Loan EMI
                            </Text>
                        </Box>
                    )}
                    {isLocked && bill?.linkedGoalId && (
                        <Box p="md" mb="md" style={{ backgroundColor: theme.colors.goalAccentLight, borderRadius: theme.radii.input }}>
                            <Text variant="caption" weight="semibold" style={{ color: theme.colors.goalAccent }}>
                                🎯 Linked to Goal Contribution
                            </Text>
                        </Box>
                    )}
                </ScrollView>

                {/* Bottom Actions */}
                {!isLocked && (
                    <Box px="lg" pt="md" style={{ borderTopWidth: 1, borderTopColor: theme.colors.border }}>
                        {isEdit && onDelete && (
                            <Pressable
                                onPress={handleDelete}
                                style={[styles.deleteButton, { borderRadius: theme.radii.button, marginBottom: 8, borderColor: theme.colors.error }]}
                            >
                                <Text variant="body" weight="semibold" color="error">Delete Bill</Text>
                            </Pressable>
                        )}
                        <Pressable
                            onPress={handleSave}
                            disabled={!canSave || isSaving}
                            style={[
                                styles.saveButton,
                                {
                                    backgroundColor: canSave ? theme.colors.primary : theme.colors.border,
                                    borderRadius: theme.radii.button,
                                    opacity: isSaving ? 0.6 : 1,
                                },
                            ]}
                        >
                            <Text
                                variant="subheading"
                                weight="bold"
                                style={{ color: canSave ? theme.colors.secondary : theme.colors.textBody }}
                            >
                                {isSaving ? 'Saving...' : isEdit ? 'Update Bill' : 'Add Bill'}
                            </Text>
                        </Pressable>
                    </Box>
                )}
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
    recurrenceChip: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
    },
    deleteButton: {
        paddingVertical: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: undefined, // Uses error color from inline style
    },
    saveButton: {
        paddingVertical: 16,
        alignItems: 'center',
    },
});
