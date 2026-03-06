/**
 * Add Goal Sheet
 * 
 * Step wizard for creating a new goal.
 * Step 1: Choose type (Save for something / Pay off debt)
 * Step 2: Core details (name, target, date, funding source)
 * Follows unified Add sheet pattern.
 */

import { Box, Text } from '@/components/ui';
import { useAccounts } from '@/hooks/useAccounts';
import { useLoans } from '@/hooks/useLoans';
import { CreateGoalInput } from '@/types/goal';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useCallback, useState } from 'react';
import {
    Keyboard,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
} from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface AddGoalSheetProps {
    visible: boolean;
    onClose: () => void;
    onSave: (input: CreateGoalInput) => Promise<any>;
}

type GoalTypeChoice = 'savings' | 'debt';

const InputHeader = ({ title }: { title: string }) => (
    <Text variant="caption" weight="bold" color="tertiary" mb="xs" style={{ letterSpacing: 0.5 }}>
        {title}
    </Text>
);

export default function AddGoalSheet({ visible, onClose, onSave }: AddGoalSheetProps) {
    const { theme } = useUnistyles();
    const { accounts } = useAccounts();
    const { loans } = useLoans();

    const [step, setStep] = useState<1 | 2>(1);
    const [goalType, setGoalType] = useState<GoalTypeChoice | null>(null);

    // Form fields
    const [name, setName] = useState('');
    const [targetAmount, setTargetAmount] = useState('');
    const [targetDate, setTargetDate] = useState<Date | null>(null);
    const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);
    const [initialAllocation, setInitialAllocation] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const resetForm = useCallback(() => {
        setStep(1);
        setGoalType(null);
        setName('');
        setTargetAmount('');
        setTargetDate(null);
        setSelectedSourceId(null);
        setInitialAllocation('');
        setIsSaving(false);
    }, []);

    const handleClose = useCallback(() => {
        resetForm();
        onClose();
    }, [onClose, resetForm]);

    const handleTypeSelect = useCallback((type: GoalTypeChoice) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setGoalType(type);
        setStep(2);
        // Pre-select first source
        if (type === 'savings' && accounts.length > 0) {
            setSelectedSourceId(accounts[0].id);
        } else if (type === 'debt' && loans.length > 0) {
            setSelectedSourceId(loans[0].id);
            // For debt, default target amount to remaining balance
            setTargetAmount(Math.round(loans[0].remainingBalance).toString());
        }
    }, [accounts, loans]);

    const handleSave = useCallback(async () => {
        setIsSaving(true);
        try {
            const input: CreateGoalInput = {
                name: name.trim(),
                type: goalType as GoalTypeChoice,
                targetAmount: parseFloat(targetAmount),
                fundingSourceType: goalType === 'savings' ? 'account' : 'loan',
                fundingSourceId: selectedSourceId as string,
            };

            if (targetDate) {
                input.targetDate = targetDate.getTime();
            }

            if (goalType === 'savings' && initialAllocation) {
                input.initialAllocation = parseFloat(initialAllocation);
            }

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            await onSave(input);
            handleClose();
        } catch (error) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            console.error('Failed to create goal:', error);
        } finally {
            setIsSaving(false);
        }
    }, [goalType, name, targetAmount, targetDate, selectedSourceId, initialAllocation, onSave, handleClose]);

    const isFormValid = name.trim().length > 0 &&
        parseFloat(targetAmount) > 0 &&
        selectedSourceId !== null;

    const sources = goalType === 'savings' ? accounts : loans;

    // Date picker helpers
    const [showDateInput, setShowDateInput] = useState(false);
    const [dateText, setDateText] = useState('');

    const handleDateConfirm = useCallback(() => {
        if (dateText.trim()) {
            const parsed = new Date(dateText);
            if (!isNaN(parsed.getTime()) && parsed > new Date()) {
                setTargetDate(parsed);
            }
        } else {
            setTargetDate(null);
        }
        setShowDateInput(false);
    }, [dateText]);

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={handleClose}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={{ flex: 1, backgroundColor: theme.colors.background }}
            >
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <Box flex={1}>
                        {/* Header */}
                        <Box row align="center" justify="space-between" p="md" style={{ borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
                            <TouchableOpacity onPress={step === 2 ? () => setStep(1) : handleClose} style={{ padding: 4 }}>
                                <Text variant="body" color="tertiary">
                                    {step === 1 ? 'Cancel' : '← Back'}
                                </Text>
                            </TouchableOpacity>
                            <Text variant="subheading" weight="bold" color="textHeading">
                                {step === 1 ? 'New Goal' : goalType === 'savings' ? 'Save for Something' : 'Pay Off Debt'}
                            </Text>
                            <Box style={{ width: 50 }} />
                        </Box>

                        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                            {/* Step 1: Choose Type */}
                            {step === 1 && (
                                <Box px="md" mt="lg">
                                    <Text variant="heading" weight="bold" color="textHeading" mb="sm">
                                        What would you like to do?
                                    </Text>
                                    <Text variant="body" color="tertiary" mb="xl">
                                        Choose a goal type to get started.
                                    </Text>

                                    {/* Savings option */}
                                    <TouchableOpacity
                                        activeOpacity={0.7}
                                        onPress={() => handleTypeSelect('savings')}
                                        style={[
                                            styles.typeCard,
                                            {
                                                backgroundColor: theme.colors.surface,
                                                borderRadius: theme.radii.card,
                                                borderColor: theme.colors.border,
                                            },
                                        ]}
                                    >
                                        <Box center style={[styles.typeIcon, { backgroundColor: theme.colors.primary + '15' }]}>
                                            <Text style={{ fontSize: 32 }}>💰</Text>
                                        </Box>
                                        <Text variant="subheading" weight="bold" color="textHeading" mt="md">
                                            Save for Something
                                        </Text>
                                        <Text variant="caption" color="tertiary" mt="xs" center style={{ maxWidth: 240 }}>
                                            Set aside money from an account for a goal like a laptop, vacation, or emergency fund.
                                        </Text>
                                        {accounts.length === 0 && (
                                            <Text variant="caption" style={{ color: theme.colors.error }} mt="xs">
                                                Add an account first to use this option.
                                            </Text>
                                        )}
                                    </TouchableOpacity>

                                    {/* Debt option */}
                                    <TouchableOpacity
                                        activeOpacity={0.7}
                                        onPress={() => handleTypeSelect('debt')}
                                        style={[
                                            styles.typeCard,
                                            {
                                                backgroundColor: theme.colors.surface,
                                                borderRadius: theme.radii.card,
                                                borderColor: theme.colors.border,
                                                marginTop: 16,
                                            },
                                        ]}
                                    >
                                        <Box center style={[styles.typeIcon, { backgroundColor: theme.colors.loanAccentLight }]}>
                                            <Text style={{ fontSize: 32 }}>🏗️</Text>
                                        </Box>
                                        <Text variant="subheading" weight="bold" color="textHeading" mt="md">
                                            Pay Off Debt
                                        </Text>
                                        <Text variant="caption" color="tertiary" mt="xs" center style={{ maxWidth: 240 }}>
                                            Set a target date to clear a loan. Progress is tracked automatically from payments.
                                        </Text>
                                        {loans.length === 0 && (
                                            <Text variant="caption" style={{ color: theme.colors.error }} mt="xs">
                                                Add a loan first to use this option.
                                            </Text>
                                        )}
                                    </TouchableOpacity>
                                </Box>
                            )}

                            {/* Step 2: Core Details */}
                            {step === 2 && (
                                <Box px="md" mt="md">
                                    {/* Goal Name */}
                                    <Box mb="lg">
                                        <InputHeader title="GOAL NAME" />
                                        <TextInput
                                            value={name}
                                            onChangeText={setName}
                                            placeholder={goalType === 'savings' ? 'e.g., New Laptop' : 'e.g., Clear Car Loan'}
                                            placeholderTextColor={theme.colors.tertiary + '66'}
                                            style={[
                                                styles.inputContainer,
                                                styles.input,
                                                {
                                                    backgroundColor: theme.colors.surface,
                                                    color: theme.colors.textHeading,
                                                    borderRadius: theme.radii.input,
                                                    borderColor: theme.colors.border,
                                                    fontFamily: theme.typography.fontFamily.medium,
                                                },
                                            ]}
                                        />
                                    </Box>

                                    {/* Target Amount */}
                                    <Box mb="lg">
                                        <InputHeader title="TARGET AMOUNT (PKR)" />
                                        <Box row align="center" style={[styles.inputContainer, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: theme.colors.border }]}>
                                            <Text variant="subheading" color="tertiary" style={styles.prefix}>PKR</Text>
                                            <TextInput
                                                value={targetAmount}
                                                onChangeText={setTargetAmount}
                                                placeholder="100,000"
                                                placeholderTextColor={theme.colors.tertiary + '66'}
                                                keyboardType="numeric"
                                                style={[styles.inputLarge, { color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.bold }]}
                                            />
                                        </Box>
                                    </Box>

                                    {/* Target Date (optional) */}
                                    <Box mb="lg">
                                        <InputHeader title="TARGET DATE (OPTIONAL)" />
                                        {!showDateInput ? (
                                            <TouchableOpacity
                                                onPress={() => {
                                                    setShowDateInput(true);
                                                    setDateText(targetDate ? targetDate.toISOString().split('T')[0] : '');
                                                }}
                                                style={[
                                                    styles.inputContainer,
                                                    {
                                                        backgroundColor: theme.colors.surface,
                                                        borderRadius: theme.radii.input,
                                                        borderColor: theme.colors.border,
                                                        justifyContent: 'center',
                                                    },
                                                ]}
                                            >
                                                <Text
                                                    style={{
                                                        color: targetDate ? theme.colors.textHeading : theme.colors.tertiary + '66',
                                                        fontSize: 16,
                                                        fontFamily: theme.typography.fontFamily.medium,
                                                    }}
                                                >
                                                    {targetDate
                                                        ? targetDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
                                                        : 'Tap to set a deadline (e.g., 2027-06-01)'}
                                                </Text>
                                            </TouchableOpacity>
                                        ) : (
                                            <Box row align="center" style={{ gap: 8 }}>
                                                <TextInput
                                                    value={dateText}
                                                    onChangeText={setDateText}
                                                    placeholder="YYYY-MM-DD"
                                                    placeholderTextColor={theme.colors.tertiary + '66'}
                                                    autoFocus
                                                    style={[
                                                        styles.inputContainer,
                                                        styles.input,
                                                        {
                                                            backgroundColor: theme.colors.surface,
                                                            color: theme.colors.textHeading,
                                                            borderRadius: theme.radii.input,
                                                            borderColor: theme.colors.border,
                                                            fontFamily: theme.typography.fontFamily.medium,
                                                        },
                                                    ]}
                                                />
                                                <TouchableOpacity
                                                    onPress={handleDateConfirm}
                                                    style={[styles.dateConfirmBtn, { backgroundColor: theme.colors.primary }]}
                                                >
                                                    <Text weight="bold" style={{ color: theme.colors.textOnActiveTab }}>
                                                        Set
                                                    </Text>
                                                </TouchableOpacity>
                                            </Box>
                                        )}
                                        <Text variant="caption" color="tertiary" mt="xs">
                                            Setting a date enables pacing and progress tracking.
                                        </Text>
                                    </Box>

                                    {/* Funding Source */}
                                    <Box mb="lg">
                                        <InputHeader title={goalType === 'savings' ? 'FUNDING ACCOUNT' : 'LINKED LOAN'} />
                                        {sources.length === 0 ? (
                                            <Box p="lg" bg="surface" style={{ borderRadius: theme.radii.input }}>
                                                <Text variant="body" color="tertiary" center>
                                                    {goalType === 'savings'
                                                        ? 'No accounts available. Create an account first.'
                                                        : 'No loans available. Add a loan first.'}
                                                </Text>
                                            </Box>
                                        ) : (
                                            <Box style={{ gap: 8 }}>
                                                {sources.map((source: any) => {
                                                    const isSelected = selectedSourceId === source.id;
                                                    const displayName = source.name;
                                                    const displayInfo = goalType === 'savings'
                                                        ? `Balance: PKR ${Math.round(source.balance || 0).toLocaleString()}`
                                                        : `Remaining: PKR ${Math.round(source.remainingBalance || 0).toLocaleString()}`;
                                                    return (
                                                        <TouchableOpacity
                                                            key={source.id}
                                                            onPress={() => {
                                                                setSelectedSourceId(source.id);
                                                                if (goalType === 'debt') {
                                                                    setTargetAmount(Math.round(source.remainingBalance || 0).toString());
                                                                }
                                                            }}
                                                            activeOpacity={0.7}
                                                            style={[
                                                                styles.sourceCard,
                                                                {
                                                                    backgroundColor: theme.colors.surface,
                                                                    borderRadius: theme.radii.input,
                                                                    borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                                                                    borderWidth: isSelected ? 2 : 1,
                                                                },
                                                            ]}
                                                        >
                                                            <Box row align="center">
                                                                <Text style={{ fontSize: 20, marginRight: 10 }}>
                                                                    {source.icon || (goalType === 'savings' ? '🏦' : '💰')}
                                                                </Text>
                                                                <Box flex={1}>
                                                                    <Text variant="body" weight="bold" color="textHeading">
                                                                        {displayName}
                                                                    </Text>
                                                                    <Text variant="caption" color="tertiary">
                                                                        {displayInfo}
                                                                    </Text>
                                                                </Box>
                                                                {isSelected && (
                                                                    <Ionicons name="checkmark-circle" size={22} color={theme.colors.primary} />
                                                                )}
                                                            </Box>
                                                        </TouchableOpacity>
                                                    );
                                                })}
                                            </Box>
                                        )}
                                    </Box>

                                    {/* Initial Allocation (savings only) */}
                                    {goalType === 'savings' && selectedSourceId && (
                                        <Box mb="lg">
                                            <InputHeader title="INITIAL ALLOCATION (OPTIONAL)" />
                                            <Box row align="center" style={[styles.inputContainer, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: theme.colors.border }]}>
                                                <Text variant="body" color="tertiary" style={styles.prefix}>PKR</Text>
                                                <TextInput
                                                    value={initialAllocation}
                                                    onChangeText={setInitialAllocation}
                                                    placeholder="How much to reserve now?"
                                                    placeholderTextColor={theme.colors.tertiary + '66'}
                                                    keyboardType="numeric"
                                                    style={[styles.input, { color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.medium }]}
                                                />
                                            </Box>
                                            <Text variant="caption" color="tertiary" mt="xs">
                                                This reserves part of your account balance for this goal.
                                            </Text>
                                        </Box>
                                    )}

                                    {/* Save Button */}
                                    <TouchableOpacity
                                        onPress={handleSave}
                                        disabled={!isFormValid || isSaving}
                                        activeOpacity={0.8}
                                        style={[
                                            styles.primaryBtn,
                                            {
                                                backgroundColor: isFormValid ? theme.colors.primary : theme.colors.border,
                                                marginTop: 32,
                                                opacity: isSaving ? 0.6 : 1,
                                            },
                                        ]}
                                    >
                                        <Text
                                            variant="body"
                                            weight="bold"
                                            style={{
                                                color: isFormValid ? theme.colors.textOnActiveTab : theme.colors.tertiary,
                                            }}
                                        >
                                            {isSaving ? 'Creating...' : 'Create Goal'}
                                        </Text>
                                    </TouchableOpacity>
                                </Box>
                            )}

                            <Box height={100} />
                        </ScrollView>
                    </Box>
                </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    scrollContent: {
        paddingBottom: 40,
    },
    typeCard: {
        padding: 24,
        borderWidth: 1,
        alignItems: 'center',
    },
    typeIcon: {
        width: 64,
        height: 64,
        borderRadius: 32,
    },
    inputContainer: {
        borderWidth: 1,
        paddingHorizontal: 16,
        height: 56,
    },
    input: {
        flex: 1,
        fontSize: 16,
        height: 56,
    },
    inputLarge: {
        flex: 1,
        fontSize: 22,
        height: 56,
    },
    prefix: {
        marginRight: 10,
    },
    dateConfirmBtn: {
        height: 56,
        paddingHorizontal: 20,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    sourceCard: {
        padding: 14,
    },
    primaryBtn: {
        height: 52,
        borderRadius: 999,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
