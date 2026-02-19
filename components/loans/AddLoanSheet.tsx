/**
 * Add Loan Sheet
 * 
 * Frictionless bottom sheet for adding a new loan.
 * Step 1: Only 3 fields (principal, rate, term) with live EMI preview.
 * Step 2: Optional details (collapsed by default).
 */

import { Box, Text } from '@/components/ui';
import { calculateEMI } from '@/services/loanCalculations';
import { CreateLoanInput, LoanType } from '@/types/loan';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useMemo, useState } from 'react';
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity
} from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface AddLoanSheetProps {
    visible: boolean;
    onClose: () => void;
    onSave: (input: CreateLoanInput) => Promise<any>;
}

const LOAN_TYPES: { id: LoanType; label: string; icon: string }[] = [
    { id: 'personal', label: 'Personal', icon: '👤' },
    { id: 'auto', label: 'Auto', icon: '🚗' },
    { id: 'mortgage', label: 'Mortgage', icon: '🏠' },
    { id: 'student', label: 'Student', icon: '🎓' },
    { id: 'credit_card', label: 'Credit Card', icon: '💳' },
    { id: 'bnpl', label: 'BNPL', icon: '🛒' },
    { id: 'other', label: 'Other', icon: '📋' },
];

export default function AddLoanSheet({ visible, onClose, onSave }: AddLoanSheetProps) {
    const { theme } = useUnistyles();

    // Required fields
    const [principal, setPrincipal] = useState('');
    const [interestRate, setInterestRate] = useState('');
    const [termMonths, setTermMonths] = useState('');
    const [termUnit, setTermUnit] = useState<'months' | 'years'>('months');

    // Optional fields
    const [showAdvanced, setShowAdvanced] = useState(false);
    const [name, setName] = useState('');
    const [loanType, setLoanType] = useState<LoanType>('personal');
    const [lender, setLender] = useState('');
    const [dueDay, setDueDay] = useState('1');
    const [isSaving, setIsSaving] = useState(false);

    // Live EMI preview
    const liveEMI = useMemo(() => {
        const p = parseFloat(principal);
        const r = parseFloat(interestRate);
        const months = termUnit === 'years'
            ? parseInt(termMonths) * 12
            : parseInt(termMonths);

        if (p > 0 && r >= 0 && months > 0) {
            return calculateEMI(p, r, months);
        }
        return null;
    }, [principal, interestRate, termMonths, termUnit]);

    const totalInterest = useMemo(() => {
        if (liveEMI) {
            const months = termUnit === 'years'
                ? parseInt(termMonths) * 12
                : parseInt(termMonths);
            return Math.round((liveEMI * months - parseFloat(principal)) * 100) / 100;
        }
        return null;
    }, [liveEMI, termMonths, termUnit, principal]);

    const payoffDate = useMemo(() => {
        const months = termUnit === 'years'
            ? parseInt(termMonths) * 12
            : parseInt(termMonths);
        if (months > 0) {
            const date = new Date();
            date.setMonth(date.getMonth() + months);
            return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        }
        return null;
    }, [termMonths, termUnit]);

    const canSave = useMemo(() => {
        const p = parseFloat(principal);
        const r = parseFloat(interestRate);
        const t = parseInt(termMonths);
        return p > 0 && r >= 0 && t > 0;
    }, [principal, interestRate, termMonths]);

    const handleSave = useCallback(async () => {
        if (!canSave || isSaving) return;

        setIsSaving(true);
        try {
            const months = termUnit === 'years'
                ? parseInt(termMonths) * 12
                : parseInt(termMonths);

            await onSave({
                principal: parseFloat(principal),
                interestRate: parseFloat(interestRate),
                termMonths: months,
                name: name || `${LOAN_TYPES.find(t => t.id === loanType)?.label || ''} Loan`,
                loanType,
                lender: lender || undefined,
                dueDay: parseInt(dueDay) || 1,
                icon: LOAN_TYPES.find(t => t.id === loanType)?.icon || '💰',
            });

            // Reset form
            setPrincipal('');
            setInterestRate('');
            setTermMonths('');
            setName('');
            setLender('');
            setShowAdvanced(false);
            onClose();
        } catch (error) {
            console.error('Failed to save loan:', error);
        } finally {
            setIsSaving(false);
        }
    }, [canSave, isSaving, principal, interestRate, termMonths, termUnit, name, loanType, lender, dueDay, onSave, onClose]);

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={onClose}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={{ flex: 1, backgroundColor: theme.colors.background }}
            >
                {/* Header */}
                <Box row justify="space-between" align="center" p="md" style={{ borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
                    <TouchableOpacity onPress={onClose}>
                        <Text variant="body" color="tertiary">Cancel</Text>
                    </TouchableOpacity>
                    <Text variant="subheading" weight="bold" color="textHeading">Add Loan</Text>
                    <TouchableOpacity onPress={handleSave} disabled={!canSave || isSaving}>
                        <Text
                            variant="body"
                            weight="bold"
                            style={{ color: canSave ? theme.colors.loanAccent : theme.colors.tertiary }}
                        >
                            Save
                        </Text>
                    </TouchableOpacity>
                </Box>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {/* Live EMI Preview Card */}
                    {liveEMI !== null && (
                        <Box
                            p="lg"
                            mx="md"
                            mt="md"
                            style={[
                                styles.previewCard,
                                {
                                    backgroundColor: theme.colors.loanAccentLight,
                                    borderRadius: theme.radii.card,
                                },
                            ]}
                        >
                            <Text variant="caption" weight="semibold" style={{ color: theme.colors.loanAccent }}>
                                ESTIMATED MONTHLY EMI
                            </Text>
                            <Text
                                variant="display"
                                weight="bold"
                                style={{ color: theme.colors.loanAccent }}
                            >
                                PKR {Math.round(liveEMI).toLocaleString()}
                            </Text>
                            <Box row mt="sm" style={{ gap: 16 }}>
                                {totalInterest !== null && (
                                    <Box>
                                        <Text variant="caption" style={{ color: theme.colors.loanAccent + '99' }}>
                                            Total Interest
                                        </Text>
                                        <Text variant="body" weight="semibold" style={{ color: theme.colors.loanAccent }}>
                                            PKR {Math.round(totalInterest).toLocaleString()}
                                        </Text>
                                    </Box>
                                )}
                                {payoffDate && (
                                    <Box>
                                        <Text variant="caption" style={{ color: theme.colors.loanAccent + '99' }}>
                                            Payoff Date
                                        </Text>
                                        <Text variant="body" weight="semibold" style={{ color: theme.colors.loanAccent }}>
                                            {payoffDate}
                                        </Text>
                                    </Box>
                                )}
                            </Box>
                        </Box>
                    )}

                    {/* Microcopy */}
                    <Box px="md" mt="lg" mb="sm">
                        <Text variant="caption" color="tertiary">
                            We&apos;ll calculate your EMI automatically.
                        </Text>
                    </Box>

                    {/* Principal */}
                    <Box mx="md" mb="md">
                        <Text variant="caption" weight="semibold" color="tertiary" mb="xs">
                            LOAN AMOUNT
                        </Text>
                        <Box
                            row
                            align="center"
                            style={[styles.inputContainer, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: theme.colors.border }]}
                        >
                            <Text variant="body" color="tertiary" style={styles.prefix}>PKR</Text>
                            <TextInput
                                value={principal}
                                onChangeText={setPrincipal}
                                keyboardType="numeric"
                                placeholder="100,000"
                                placeholderTextColor={theme.colors.tertiary + '66'}
                                style={[styles.input, { color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.medium }]}
                            />
                        </Box>
                    </Box>

                    {/* Interest Rate */}
                    <Box mx="md" mb="md">
                        <Text variant="caption" weight="semibold" color="tertiary" mb="xs">
                            INTEREST RATE (APR)
                        </Text>
                        <Box
                            row
                            align="center"
                            style={[styles.inputContainer, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: theme.colors.border }]}
                        >
                            <TextInput
                                value={interestRate}
                                onChangeText={setInterestRate}
                                keyboardType="decimal-pad"
                                placeholder="12"
                                placeholderTextColor={theme.colors.tertiary + '66'}
                                style={[styles.input, { color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.medium }]}
                            />
                            <Text variant="body" color="tertiary" style={styles.suffix}>%</Text>
                        </Box>
                    </Box>

                    {/* Term */}
                    <Box mx="md" mb="md">
                        <Text variant="caption" weight="semibold" color="tertiary" mb="xs">
                            LOAN TERM
                        </Text>
                        <Box row style={{ gap: 8 }}>
                            <Box
                                row
                                align="center"
                                style={[
                                    styles.inputContainer,
                                    { flex: 1, backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: theme.colors.border },
                                ]}
                            >
                                <TextInput
                                    value={termMonths}
                                    onChangeText={setTermMonths}
                                    keyboardType="number-pad"
                                    placeholder={termUnit === 'years' ? '2' : '24'}
                                    placeholderTextColor={theme.colors.tertiary + '66'}
                                    style={[styles.input, { color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.medium }]}
                                />
                            </Box>
                            <Box row style={[styles.toggleContainer, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: theme.colors.border }]}>
                                <TouchableOpacity
                                    onPress={() => setTermUnit('months')}
                                    style={[
                                        styles.toggleBtn,
                                        termUnit === 'months' && { backgroundColor: theme.colors.primary },
                                    ]}
                                >
                                    <Text
                                        variant="caption"
                                        weight="bold"
                                        style={{
                                            color: termUnit === 'months'
                                                ? theme.colors.textOnActiveTab
                                                : theme.colors.tertiary,
                                        }}
                                    >
                                        Months
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => setTermUnit('years')}
                                    style={[
                                        styles.toggleBtn,
                                        termUnit === 'years' && { backgroundColor: theme.colors.primary },
                                    ]}
                                >
                                    <Text
                                        variant="caption"
                                        weight="bold"
                                        style={{
                                            color: termUnit === 'years'
                                                ? theme.colors.textOnActiveTab
                                                : theme.colors.tertiary,
                                        }}
                                    >
                                        Years
                                    </Text>
                                </TouchableOpacity>
                            </Box>
                        </Box>
                    </Box>

                    {/* Advanced Toggle */}
                    <TouchableOpacity
                        onPress={() => setShowAdvanced(!showAdvanced)}
                        style={styles.advancedToggle}
                    >
                        <Box row align="center" mx="md" py="md">
                            <Ionicons
                                name={showAdvanced ? 'chevron-up' : 'chevron-down'}
                                size={16}
                                color={theme.colors.tertiary}
                            />
                            <Text variant="body" color="tertiary" ml="xs">
                                {showAdvanced ? 'Hide' : 'Show'} optional details
                            </Text>
                        </Box>
                    </TouchableOpacity>

                    {/* Advanced Fields */}
                    {showAdvanced && (
                        <Box mt="sm">
                            {/* Loan Name */}
                            <Box mx="md" mb="md">
                                <Text variant="caption" weight="semibold" color="tertiary" mb="xs">
                                    LOAN NAME
                                </Text>
                                <TextInput
                                    value={name}
                                    onChangeText={setName}
                                    placeholder="e.g., Car Loan"
                                    placeholderTextColor={theme.colors.tertiary + '66'}
                                    style={[
                                        styles.inputContainer,
                                        styles.input,
                                        {
                                            backgroundColor: theme.colors.surface,
                                            borderRadius: theme.radii.input,
                                            borderColor: theme.colors.border,
                                            color: theme.colors.textHeading,
                                            fontFamily: theme.typography.fontFamily.medium,
                                        },
                                    ]}
                                />
                            </Box>

                            {/* Loan Type */}
                            <Box mx="md" mb="md">
                                <Text variant="caption" weight="semibold" color="tertiary" mb="xs">
                                    LOAN TYPE
                                </Text>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                    <Box row style={{ gap: 8 }}>
                                        {LOAN_TYPES.map((type) => (
                                            <TouchableOpacity
                                                key={type.id}
                                                onPress={() => setLoanType(type.id)}
                                                style={[
                                                    styles.typeChip,
                                                    {
                                                        backgroundColor: loanType === type.id
                                                            ? theme.colors.loanAccentLight
                                                            : theme.colors.surface,
                                                        borderColor: loanType === type.id
                                                            ? theme.colors.loanAccent
                                                            : theme.colors.border,
                                                    },
                                                ]}
                                            >
                                                <Text style={{ fontSize: 16 }}>{type.icon}</Text>
                                                <Text
                                                    variant="caption"
                                                    weight={loanType === type.id ? 'bold' : 'medium'}
                                                    style={{
                                                        color: loanType === type.id
                                                            ? theme.colors.loanAccent
                                                            : theme.colors.tertiary,
                                                        marginLeft: 4,
                                                    }}
                                                >
                                                    {type.label}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </Box>
                                </ScrollView>
                            </Box>

                            {/* Lender */}
                            <Box mx="md" mb="md">
                                <Text variant="caption" weight="semibold" color="tertiary" mb="xs">
                                    LENDER / BANK
                                </Text>
                                <TextInput
                                    value={lender}
                                    onChangeText={setLender}
                                    placeholder="e.g., HBL"
                                    placeholderTextColor={theme.colors.tertiary + '66'}
                                    style={[
                                        styles.inputContainer,
                                        styles.input,
                                        {
                                            backgroundColor: theme.colors.surface,
                                            borderRadius: theme.radii.input,
                                            borderColor: theme.colors.border,
                                            color: theme.colors.textHeading,
                                            fontFamily: theme.typography.fontFamily.medium,
                                        },
                                    ]}
                                />
                            </Box>

                            {/* Due Day */}
                            <Box mx="md" mb="md">
                                <Text variant="caption" weight="semibold" color="tertiary" mb="xs">
                                    PAYMENT DUE DAY
                                </Text>
                                <TextInput
                                    value={dueDay}
                                    onChangeText={setDueDay}
                                    keyboardType="number-pad"
                                    placeholder="1"
                                    placeholderTextColor={theme.colors.tertiary + '66'}
                                    style={[
                                        styles.inputContainer,
                                        styles.input,
                                        {
                                            backgroundColor: theme.colors.surface,
                                            borderRadius: theme.radii.input,
                                            borderColor: theme.colors.border,
                                            color: theme.colors.textHeading,
                                            fontFamily: theme.typography.fontFamily.medium,
                                        },
                                    ]}
                                />
                            </Box>
                        </Box>
                    )}

                    <Box height={40} />
                </ScrollView>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    scrollContent: {
        paddingBottom: 40,
    },
    previewCard: {
        alignItems: 'center',
    },
    inputContainer: {
        borderWidth: 1,
        paddingHorizontal: 16,
        height: 50,
    },
    input: {
        flex: 1,
        fontSize: 16,
        height: 50,
    },
    prefix: {
        marginRight: 8,
    },
    suffix: {
        marginLeft: 8,
    },
    toggleContainer: {
        borderWidth: 1,
        overflow: 'hidden',
    },
    toggleBtn: {
        paddingHorizontal: 14,
        paddingVertical: 14,
        borderRadius: 10,
    },
    advancedToggle: {
        borderTopWidth: 1,
        borderTopColor: 'transparent',
    },
    typeChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
    },
});
