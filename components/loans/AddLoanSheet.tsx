/**
 * Add Loan Sheet
 * 
 * Frictionless bottom sheet for adding a new loan.
 * Supports "Existing Loan" (Remaining Balance, EMI) and "New Loan" (Principal, Term)
 */

import { Box, Text } from '@/components/ui';
import { calculateEMI, calculateRemainingTerm } from '@/services/loanCalculations';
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
    { id: 'mortgage', label: 'Mortgage', icon: '🏠' },
    { id: 'auto', label: 'Auto', icon: '🚗' },
    { id: 'student', label: 'Student', icon: '🎓' },
    { id: 'credit_card', label: 'Credit Card', icon: '💳' },
    { id: 'bnpl', label: 'BNPL', icon: '🛒' },
    { id: 'other', label: 'Other', icon: '📋' },
];

type LoanEntryMode = 'existing' | 'new';

export default function AddLoanSheet({ visible, onClose, onSave }: AddLoanSheetProps) {
    const { theme } = useUnistyles();

    // Mode
    const [mode, setMode] = useState<LoanEntryMode>('existing');

    // Required fields (Shared)
    const [interestRate, setInterestRate] = useState('');
    const [loanType, setLoanType] = useState<LoanType>('personal');
    const [name, setName] = useState('');

    // Existing Loan Fields
    const [remainingBalance, setRemainingBalance] = useState('');
    const [monthlyEmi, setMonthlyEmi] = useState('');

    // New Loan Fields
    const [principal, setPrincipal] = useState('');
    const [termMonths, setTermMonths] = useState('');
    const [termUnit, setTermUnit] = useState<'months' | 'years'>('years'); // Usually years for new loans

    // Optional fields
    const [showAdvanced, setShowAdvanced] = useState(false);
    const [lender, setLender] = useState('');
    const [dueDay, setDueDay] = useState('1');
    const [isSaving, setIsSaving] = useState(false);

    // Live Math logic
    const calculatedEMI = useMemo(() => {
        if (mode === 'new') {
            const p = parseFloat(principal);
            const r = parseFloat(interestRate);
            const months = termUnit === 'years' ? parseInt(termMonths) * 12 : parseInt(termMonths);
            if (p > 0 && r >= 0 && months > 0) return calculateEMI(p, r, months);
        }
        return null;
    }, [mode, principal, interestRate, termMonths, termUnit]);

    const calculatedRemainingTerm = useMemo(() => {
        if (mode === 'existing') {
            const bal = parseFloat(remainingBalance);
            const r = parseFloat(interestRate);
            const emi = parseFloat(monthlyEmi);
            if (bal > 0 && r >= 0 && emi > 0) return calculateRemainingTerm(bal, r, emi);
        }
        return null;
    }, [mode, remainingBalance, interestRate, monthlyEmi]);

    const canSave = useMemo(() => {
        const r = parseFloat(interestRate);
        if (isNaN(r) || r < 0) return false;

        if (mode === 'existing') {
            const bal = parseFloat(remainingBalance);
            const emi = parseFloat(monthlyEmi);
            return bal > 0 && emi > 0 && (calculatedRemainingTerm || 0) < 999;
        } else {
            const p = parseFloat(principal);
            const t = parseInt(termMonths);
            return p > 0 && t > 0;
        }
    }, [mode, remainingBalance, monthlyEmi, principal, termMonths, interestRate, calculatedRemainingTerm]);

    const handleSave = useCallback(async () => {
        if (!canSave || isSaving) return;

        setIsSaving(true);
        try {
            const selectedType = LOAN_TYPES.find(t => t.id === loanType) || LOAN_TYPES[0];
            const finalName = name.trim() || `${selectedType.label} Loan`;

            if (mode === 'existing') {
                await onSave({
                    principal: parseFloat(remainingBalance),
                    interestRate: parseFloat(interestRate),
                    termMonths: 0, // Signals backend to calculate from knownEMI
                    knownEMI: parseFloat(monthlyEmi),
                    name: finalName,
                    loanType,
                    lender: lender || undefined,
                    dueDay: parseInt(dueDay) || 1,
                    icon: selectedType.icon,
                });
            } else {
                const months = termUnit === 'years' ? parseInt(termMonths) * 12 : parseInt(termMonths);
                await onSave({
                    principal: parseFloat(principal),
                    interestRate: parseFloat(interestRate),
                    termMonths: months,
                    name: finalName,
                    loanType,
                    lender: lender || undefined,
                    dueDay: parseInt(dueDay) || 1,
                    icon: selectedType.icon,
                });
            }

            // Reset form
            setRemainingBalance('');
            setMonthlyEmi('');
            setPrincipal('');
            setInterestRate('');
            setTermMonths('');
            setName('');
            setLender('');
            setShowAdvanced(false);
            setMode('existing');
            onClose();
        } catch (error) {
            console.error('Failed to save loan:', error);
        } finally {
            setIsSaving(false);
        }
    }, [canSave, isSaving, mode, remainingBalance, monthlyEmi, interestRate, principal, termMonths, termUnit, name, loanType, lender, dueDay, onSave, onClose]);

    const InputHeader = ({ title }: { title: string }) => (
        <Text variant="caption" weight="bold" color="tertiary" mb="xs" style={{ letterSpacing: 0.5 }}>
            {title}
        </Text>
    );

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
                {/* Header Navbar */}
                <Box row justify="space-between" align="center" p="md" style={{ borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
                    <TouchableOpacity onPress={onClose} style={{ padding: 4 }}>
                        <Text variant="body" color="tertiary">Cancel</Text>
                    </TouchableOpacity>
                    <Text variant="subheading" weight="bold" color="textHeading">Add Loan</Text>
                    <Box style={{ width: 50 }} />
                </Box>

                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                    {/* Segmented Control */}
                    <Box mx="md" mt="md" mb="lg" row style={[styles.segmentContainer, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
                        <TouchableOpacity
                            style={[styles.segmentBtn, mode === 'existing' && { backgroundColor: theme.colors.primary }]}
                            onPress={() => setMode('existing')}
                            activeOpacity={0.8}
                        >
                            <Text variant="caption" weight="bold" style={{ color: mode === 'existing' ? theme.colors.inverseText : theme.colors.tertiary }}>
                                Existing Loan
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.segmentBtn, mode === 'new' && { backgroundColor: theme.colors.primary }]}
                            onPress={() => setMode('new')}
                            activeOpacity={0.8}
                        >
                            <Text variant="caption" weight="bold" style={{ color: mode === 'new' ? theme.colors.inverseText : theme.colors.tertiary }}>
                                New Loan
                            </Text>
                        </TouchableOpacity>
                    </Box>

                    {/* Pre-fill microcopy */}
                    <Box px="md" mb="lg">
                        <Text variant="body" color="tertiary">
                            {mode === 'existing'
                                ? "Enter your current remaining balance and EMI. We'll mathematically figure out the rest."
                                : "Planning to borrow? We'll calculate your exact monthly EMI."}
                        </Text>
                    </Box>

                    {/* ALWAYS VISIBLE: Loan Type & Name to encourage personalization */}
                    <Box mx="md" mb="md">
                        <InputHeader title="LOAN TYPE" />
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            <Box row style={{ gap: 8, paddingBottom: 4 }}>
                                {LOAN_TYPES.map((type) => (
                                    <TouchableOpacity
                                        key={type.id}
                                        onPress={() => setLoanType(type.id)}
                                        style={[
                                            styles.typeChip,
                                            {
                                                backgroundColor: loanType === type.id
                                                    ? (theme.colors.primary + '20')
                                                    : theme.colors.surface,
                                                borderColor: loanType === type.id
                                                    ? theme.colors.primary
                                                    : theme.colors.border,
                                            },
                                        ]}
                                    >
                                        <Text style={{ fontSize: 18 }}>{type.icon}</Text>
                                        <Text
                                            variant="caption"
                                            weight={loanType === type.id ? 'bold' : 'medium'}
                                            style={{
                                                color: loanType === type.id ? theme.colors.primary : theme.colors.tertiary,
                                                marginLeft: 6,
                                            }}
                                        >
                                            {type.label}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </Box>
                        </ScrollView>
                    </Box>

                    <Box mx="md" mb="lg">
                        <InputHeader title="LOAN NAME" />
                        <TextInput
                            value={name}
                            onChangeText={setName}
                            placeholder={`e.g., My ${LOAN_TYPES.find(t => t.id === loanType)?.label} Loan`}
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
                                }
                            ]}
                        />
                    </Box>

                    {/* DYNAMIC FIELDS based on Entry Mode */}
                    {mode === 'existing' ? (
                        <>
                            <Box mx="md" mb="md">
                                <InputHeader title="CURRENT REMAINING BALANCE" />
                                <Box row align="center" style={[styles.inputContainer, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: theme.colors.border }]}>
                                    <Text variant="subheading" color="tertiary" style={styles.prefix}>PKR</Text>
                                    <TextInput
                                        value={remainingBalance}
                                        onChangeText={setRemainingBalance}
                                        keyboardType="numeric"
                                        placeholder="50,000"
                                        placeholderTextColor={theme.colors.tertiary + '66'}
                                        style={[styles.inputLarge, { color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.bold }]}
                                    />
                                </Box>
                            </Box>

                            <Box row mx="md" mb="md" style={{ gap: 12 }}>
                                <Box flex={1}>
                                    <InputHeader title="MONTHLY EMI" />
                                    <Box row align="center" style={[styles.inputContainer, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: theme.colors.border }]}>
                                        <Text variant="body" color="tertiary" style={styles.prefix}>PKR</Text>
                                        <TextInput
                                            value={monthlyEmi}
                                            onChangeText={setMonthlyEmi}
                                            keyboardType="numeric"
                                            placeholder="5,000"
                                            placeholderTextColor={theme.colors.tertiary + '66'}
                                            style={[styles.input, { color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.medium }]}
                                        />
                                    </Box>
                                </Box>
                                <Box flex={1}>
                                    <InputHeader title="INTEREST (APR)" />
                                    <Box row align="center" style={[styles.inputContainer, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: theme.colors.border }]}>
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
                            </Box>

                            {calculatedRemainingTerm !== null && (
                                <Box mx="md" mt="sm" p="md" bg="surface" style={{ borderRadius: theme.radii.input, borderWidth: 1, borderColor: theme.colors.border }}>
                                    <Box row justify="space-between" align="center">
                                        <Text variant="caption" color="tertiary">Estimated Remaining Term</Text>
                                        <Text variant="body" weight="bold" style={{ color: calculatedRemainingTerm >= 999 ? theme.colors.error : theme.colors.primary }}>
                                            {calculatedRemainingTerm >= 999 ? 'Invalid EMI/APR' : `${calculatedRemainingTerm} months`}
                                        </Text>
                                    </Box>
                                </Box>
                            )}
                        </>
                    ) : (
                        <>
                            <Box mx="md" mb="md">
                                <InputHeader title="ORIGINAL LOAN AMOUNT" />
                                <Box row align="center" style={[styles.inputContainer, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: theme.colors.border }]}>
                                    <Text variant="subheading" color="tertiary" style={styles.prefix}>PKR</Text>
                                    <TextInput
                                        value={principal}
                                        onChangeText={setPrincipal}
                                        keyboardType="numeric"
                                        placeholder="100,000"
                                        placeholderTextColor={theme.colors.tertiary + '66'}
                                        style={[styles.inputLarge, { color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.bold }]}
                                    />
                                </Box>
                            </Box>

                            <Box mx="md" mb="md">
                                <InputHeader title="INTEREST RATE (APR)" />
                                <Box row align="center" style={[styles.inputContainer, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: theme.colors.border }]}>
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

                            <Box mx="md" mb="md">
                                <InputHeader title="LOAN TERM" />
                                <Box row style={{ gap: 8 }}>
                                    <Box row align="center" style={[styles.inputContainer, { flex: 1, backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: theme.colors.border }]}>
                                        <TextInput
                                            value={termMonths}
                                            onChangeText={setTermMonths}
                                            keyboardType="number-pad"
                                            placeholder={termUnit === 'years' ? '5' : '60'}
                                            placeholderTextColor={theme.colors.tertiary + '66'}
                                            style={[styles.input, { color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.medium }]}
                                        />
                                    </Box>
                                    <Box row style={[styles.toggleGroup, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: theme.colors.border }]}>
                                        <TouchableOpacity
                                            onPress={() => setTermUnit('months')}
                                            style={[styles.toggleBtn, termUnit === 'months' && { backgroundColor: theme.colors.primary }]}
                                        >
                                            <Text variant="caption" weight="bold" style={{ color: termUnit === 'months' ? theme.colors.inverseText : theme.colors.tertiary }}>
                                                Mos
                                            </Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            onPress={() => setTermUnit('years')}
                                            style={[styles.toggleBtn, termUnit === 'years' && { backgroundColor: theme.colors.primary }]}
                                        >
                                            <Text variant="caption" weight="bold" style={{ color: termUnit === 'years' ? theme.colors.inverseText : theme.colors.tertiary }}>
                                                Yrs
                                            </Text>
                                        </TouchableOpacity>
                                    </Box>
                                </Box>
                            </Box>

                            {calculatedEMI !== null && (
                                <Box mx="md" mt="sm" p="md" bg="surface" style={{ borderRadius: theme.radii.input, borderWidth: 1, borderColor: theme.colors.border }}>
                                    <Box row justify="space-between" align="center">
                                        <Text variant="caption" color="tertiary">Estimated Monthly EMI</Text>
                                        <Text variant="subheading" weight="bold" style={{ color: theme.colors.primary }}>
                                            PKR {Math.round(calculatedEMI).toLocaleString()}
                                        </Text>
                                    </Box>
                                </Box>
                            )}
                        </>
                    )}

                    {/* Advanced Toggle */}
                    <TouchableOpacity
                        onPress={() => setShowAdvanced(!showAdvanced)}
                        style={styles.advancedToggle}
                        activeOpacity={0.7}
                    >
                        <Box row align="center" mx="md" py="lg" mt="md" style={{ borderTopWidth: 1, borderTopColor: theme.colors.border }}>
                            <Ionicons name={showAdvanced ? 'options' : 'options-outline'} size={18} color={theme.colors.tertiary} />
                            <Text variant="caption" weight="bold" color="tertiary" ml="sm" style={{ flex: 1 }}>
                                {showAdvanced ? 'HIDE OPTIONAL DETAILS' : 'SHOW OPTIONAL DETAILS'}
                            </Text>
                            <Ionicons name={showAdvanced ? 'chevron-up' : 'chevron-down'} size={16} color={theme.colors.tertiary} />
                        </Box>
                    </TouchableOpacity>

                    {/* Advanced Fields */}
                    {showAdvanced && (
                        <Box mt="xs">
                            {/* Lender */}
                            <Box mx="md" mb="md">
                                <InputHeader title="LENDER / BANK (OPTIONAL)" />
                                <TextInput
                                    value={lender}
                                    onChangeText={setLender}
                                    placeholder="e.g., HBL, Askari Bank"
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
                                <InputHeader title="PAYMENT DUE DAY (OPTIONAL)" />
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
                                <Text variant="caption" color="tertiary" mt="xs">
                                    Usually day 1 to 31 of each month.
                                </Text>
                            </Box>
                        </Box>
                    )}

                    {/* Save Button */}
                    <TouchableOpacity
                        onPress={handleSave}
                        disabled={!canSave || isSaving}
                        activeOpacity={0.8}
                        style={[styles.primaryBtn, {
                            backgroundColor: canSave ? theme.colors.primary : theme.colors.border,
                            marginHorizontal: 16,
                            marginTop: 32,
                            opacity: isSaving ? 0.6 : 1,
                        }]}
                    >
                        <Text
                            variant="body"
                            weight="bold"
                            style={{ color: canSave ? theme.colors.textOnActiveTab : theme.colors.tertiary }}
                        >
                            {isSaving ? 'Saving...' : 'Save Loan'}
                        </Text>
                    </TouchableOpacity>

                    <Box height={60} />
                </ScrollView>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    scrollContent: {
        paddingBottom: 40,
    },
    segmentContainer: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 4,
    },
    segmentBtn: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 8,
    },
    inputContainer: {
        borderWidth: 1,
        paddingHorizontal: 16,
        height: 56, // Taller inputs for premium feel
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
    suffix: {
        marginLeft: 10,
    },
    toggleGroup: {
        flexDirection: 'row',
        borderWidth: 1,
        overflow: 'hidden',
    },
    toggleBtn: {
        paddingHorizontal: 16,
        justifyContent: 'center',
        alignItems: 'center',
        minWidth: 60,
        borderRadius: 8,
    },
    typeChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 24,
        borderWidth: 1,
    },
    advancedToggle: {
        // Styled inline
    },
    primaryBtn: {
        flexDirection: 'row' as const,
        alignItems: 'center' as const,
        justifyContent: 'center' as const,
        paddingVertical: 16,
        borderRadius: 999,
    },
});
