/**
 * Add Loan Sheet
 * 
 * Frictionless bottom sheet for adding a new loan.
 * Supports "Existing Loan" (Remaining Balance, EMI) and "New Loan" (Principal, Term)
 * Now with per-loan icon + color customization (just like categories).
 */

import { ColorPicker } from '@/components/categories/ColorPicker';
import { IconPicker } from '@/components/categories/IconPicker';
import { Box, Text } from '@/components/ui';
import { FluentEmoji } from '@/components/ui/FluentEmoji';
import { calculateEMI, calculateRemainingTerm } from '@/services/loanCalculations';
import { CreateLoanInput, LoanType } from '@/types/loan';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

interface AddLoanSheetProps {
    visible: boolean;
    onClose: () => void;
    onSave: (input: CreateLoanInput) => Promise<any>;
}

const LOAN_TYPES: { id: LoanType; label: string }[] = [
    { id: 'personal', label: 'Personal' },
    { id: 'mortgage', label: 'Mortgage' },
    { id: 'auto', label: 'Auto' },
    { id: 'student', label: 'Student' },
    { id: 'credit_card', label: 'Credit Card' },
    { id: 'bnpl', label: 'BNPL' },
    { id: 'other', label: 'Other' },
];

type LoanEntryMode = 'existing' | 'new';

export default function AddLoanSheet({ visible, onClose, onSave }: AddLoanSheetProps) {
    const { theme } = useUnistyles();
    const insets = useSafeAreaInsets();

    // Mode
    const [mode, setMode] = useState<LoanEntryMode>('existing');

    // Required fields (Shared)
    const [interestRate, setInterestRate] = useState('');
    const [loanType, setLoanType] = useState<LoanType>('personal');
    const [name, setName] = useState('');

    // Per-loan icon + color (like categories)
    const [icon, setIcon] = useState('💰');
    const [color, setColor] = useState('loanAccent');

    // Existing Loan Fields
    const [remainingBalance, setRemainingBalance] = useState('');
    const [monthlyEmi, setMonthlyEmi] = useState('');

    // New Loan Fields
    const [principal, setPrincipal] = useState('');
    const [termMonths, setTermMonths] = useState('');
    const [termUnit, setTermUnit] = useState<'months' | 'years'>('years');

    // Other fields
    const [lender, setLender] = useState('');
    const [dueDay, setDueDay] = useState('1');
    const [isSaving, setIsSaving] = useState(false);
    const [errors, setErrors] = useState<Record<string, boolean>>({});

    // Refs for making hugging suffix containers tappable
    const interestRefExisting = useRef<TextInput>(null);
    const interestRefNew = useRef<TextInput>(null);

    // Live Math logic
    const calculatedEMI = useMemo(() => {
        if (mode === 'new') {
            const p = parseFloat(principal);
            const r = interestRate === '' ? 0 : parseFloat(interestRate);
            const months = termUnit === 'years' ? parseInt(termMonths) * 12 : parseInt(termMonths);
            if (p > 0 && !isNaN(r) && r >= 0 && months > 0) return calculateEMI(p, r, months);
        }
        return null;
    }, [mode, principal, interestRate, termMonths, termUnit]);

    const calculatedRemainingTerm = useMemo(() => {
        if (mode === 'existing') {
            const bal = parseFloat(remainingBalance);
            const r = interestRate === '' ? 0 : parseFloat(interestRate);
            const emi = parseFloat(monthlyEmi);
            if (bal > 0 && !isNaN(r) && r >= 0 && emi > 0) return calculateRemainingTerm(bal, r, emi);
        }
        return null;
    }, [mode, remainingBalance, interestRate, monthlyEmi]);

    // Resolved color value from theme for preview
    const getThemeColor = (colorKey: string): string => {
        return (theme.colors as any)[colorKey] || theme.colors.loanAccent;
    };

    const handleSave = useCallback(async () => {
        let newErrors: Record<string, boolean> = {};

        const r = interestRate === '' ? 0 : parseFloat(interestRate);
        const day = parseInt(dueDay, 10);

        if (isNaN(r) || r < 0) newErrors.interestRate = true;
        if (isNaN(day) || day < 1 || day > 31) newErrors.dueDay = true;

        if (mode === 'existing') {
            const bal = parseFloat(remainingBalance);
            const emi = parseFloat(monthlyEmi);
            if (isNaN(bal) || bal <= 0) newErrors.remainingBalance = true;
            if (isNaN(emi) || emi <= 0) newErrors.monthlyEmi = true;
        } else {
            const p = parseFloat(principal);
            const t = parseInt(termMonths);
            if (isNaN(p) || p <= 0) newErrors.principal = true;
            if (isNaN(t) || t <= 0) newErrors.termMonths = true;
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length > 0) {
            return;
        }

        if (isSaving) return;

        setIsSaving(true);
        try {
            const finalName = name.trim() || `${LOAN_TYPES.find(t => t.id === loanType)?.label ?? 'My'} Loan`;

            if (mode === 'existing') {
                await onSave({
                    principal: parseFloat(remainingBalance),
                    interestRate: interestRate === '' ? 0 : parseFloat(interestRate),
                    termMonths: 0,
                    knownEMI: parseFloat(monthlyEmi),
                    name: finalName,
                    loanType,
                    lender: lender || undefined,
                    dueDay: parseInt(dueDay) || 1,
                    icon,
                    color,
                });
            } else {
                const months = termUnit === 'years' ? parseInt(termMonths) * 12 : parseInt(termMonths);
                await onSave({
                    principal: parseFloat(principal),
                    interestRate: interestRate === '' ? 0 : parseFloat(interestRate),
                    termMonths: months,
                    name: finalName,
                    loanType,
                    lender: lender || undefined,
                    dueDay: parseInt(dueDay) || 1,
                    icon,
                    color,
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
            setDueDay('1');
            setMode('existing');
            setIcon('💰');
            setColor('loanAccent');
            onClose();
        } catch (error) {
            console.error('Failed to save loan:', error);
        } finally {
            setIsSaving(false);
        }
    }, [isSaving, mode, remainingBalance, monthlyEmi, interestRate, principal, termMonths, termUnit, name, loanType, lender, dueDay, icon, color, onSave, onClose]);

    const InputHeader = ({ title }: { title: string }) => (
        <Text variant="caption" weight="bold" color="textHeading" mb="xs" style={{ letterSpacing: 0.5 }}>
            {title}
        </Text>
    );

    const iconColor = getThemeColor(color);

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={onClose}
        >
            <Box style={{ flex: 1, backgroundColor: theme.colors.background, paddingBottom: insets.bottom }}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={{ flex: 1 }}
                >
                    {/* Header Navbar */}
                    <Box row justify="space-between" align="center" px="md" pb="md" style={{ paddingTop: Math.max(insets.top, 16), borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
                        <TouchableOpacity onPress={onClose} style={{ padding: 4, flexDirection: 'row', alignItems: 'center' }}>
                            <Ionicons name="close" size={24} color={theme.colors.tertiary} style={{ marginRight: 4 }} />
                            <Text variant="body" color="tertiary">Cancel</Text>
                        </TouchableOpacity>
                        <Text variant="subheading" weight="bold" color="textHeading">Add Loan</Text>
                        <Box style={{ width: 80 }} />
                    </Box>

                    <ScrollView
                        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(insets.bottom, 100) }]}
                        showsVerticalScrollIndicator={false}
                    >
                        {/* Segmented Control */}
                        <Box mx="md" mt="md" mb="lg" row style={[styles.segmentContainer, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
                            <TouchableOpacity
                                style={[styles.segmentBtn, mode === 'existing' && { backgroundColor: theme.colors.textHeading }]}
                                onPress={() => setMode('existing')}
                                activeOpacity={0.8}
                            >
                                <Text variant="caption" weight="bold" style={{ color: mode === 'existing' ? theme.colors.surface : theme.colors.tertiary }}>
                                    Existing Loan
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.segmentBtn, mode === 'new' && { backgroundColor: theme.colors.textHeading }]}
                                onPress={() => setMode('new')}
                                activeOpacity={0.8}
                            >
                                <Text variant="caption" weight="bold" style={{ color: mode === 'new' ? theme.colors.surface : theme.colors.tertiary }}>
                                    New Loan
                                </Text>
                            </TouchableOpacity>
                        </Box>

                        {/* Pre-fill microcopy */}
                        <Box px="md" mb="lg">
                            <Text variant="body" color="textHeading">
                                {mode === 'existing'
                                    ? "Enter your current remaining balance and EMI. We'll mathematically figure out the rest."
                                    : "Planning to borrow? We'll calculate your exact monthly EMI."}
                            </Text>
                        </Box>

                        {/* LOAN TYPE — simple chips without icons */}
                        <Box mx="md" mb="md">
                            <InputHeader title="LOAN TYPE" />
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 32 }}>
                                <Box row style={{ gap: 8, paddingBottom: 4 }}>
                                    {LOAN_TYPES.map((type) => (
                                        <TouchableOpacity
                                            key={type.id}
                                            onPress={() => setLoanType(type.id)}
                                            style={[
                                                styles.typeChip,
                                                {
                                                    backgroundColor: loanType === type.id
                                                        ? theme.colors.textHeading
                                                        : theme.colors.surface,
                                                    borderColor: loanType === type.id
                                                        ? theme.colors.textHeading
                                                        : theme.colors.border,
                                                },
                                            ]}
                                        >
                                            <Text
                                                variant="caption"
                                                weight={loanType === type.id ? 'bold' : 'medium'}
                                                style={{
                                                    color: loanType === type.id ? theme.colors.surface : theme.colors.textHeading,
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
                                placeholderTextColor={theme.colors.tertiary + '80'}
                                style={[
                                    styles.inputContainer,
                                    styles.input,
                                    {
                                        backgroundColor: theme.colors.surface,
                                        borderRadius: theme.radii.input,
                                        borderColor: theme.colors.tertiary + '40',
                                        color: theme.colors.textHeading,
                                        fontFamily: theme.typography.fontFamily.medium,
                                    }
                                ]}
                            />
                        </Box>

                        {/* Lender */}
                        <Box mx="md" mb="lg">
                            <InputHeader title="LENDER / BANK (OPTIONAL)" />
                            <TextInput
                                value={lender}
                                onChangeText={setLender}
                                placeholder="e.g., HBL, Askari Bank"
                                placeholderTextColor={theme.colors.tertiary + '80'}
                                style={[
                                    styles.inputContainer,
                                    styles.input,
                                    {
                                        backgroundColor: theme.colors.surface,
                                        borderRadius: theme.radii.input,
                                        borderColor: theme.colors.tertiary + '40',
                                        color: theme.colors.textHeading,
                                        fontFamily: theme.typography.fontFamily.medium,
                                    },
                                ]}
                            />
                        </Box>

                        {/* DYNAMIC FIELDS based on Entry Mode */}
                        {mode === 'existing' ? (
                            <>
                                <Box mx="md" mb="md">
                                    <InputHeader title="CURRENT REMAINING BALANCE" />
                                    <Box row align="center" style={[styles.inputContainer, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: errors.remainingBalance ? theme.colors.error : theme.colors.tertiary + '40' }]}>
                                        <Text variant="subheading" color="tertiary" style={styles.prefix}>PKR</Text>
                                        <TextInput
                                            value={remainingBalance}
                                            onChangeText={setRemainingBalance}
                                            keyboardType="numeric"
                                            placeholder="50,000"
                                            placeholderTextColor={theme.colors.tertiary + '80'}
                                            style={[styles.inputLarge, { color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.bold }]}
                                        />
                                    </Box>
                                </Box>

                                <Box row mx="md" mb="md" style={{ gap: 12 }}>
                                    <Box flex={1}>
                                        <InputHeader title="MONTHLY EMI" />
                                        <Box row align="center" style={[styles.inputContainer, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: errors.monthlyEmi ? theme.colors.error : theme.colors.tertiary + '40' }]}>
                                            <Text variant="body" color="tertiary" style={styles.prefix}>PKR</Text>
                                            <TextInput
                                                value={monthlyEmi}
                                                onChangeText={setMonthlyEmi}
                                                keyboardType="numeric"
                                                placeholder="5,000"
                                                placeholderTextColor={theme.colors.tertiary + '80'}
                                                style={[styles.input, { color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.medium }]}
                                            />
                                        </Box>
                                    </Box>
                                    <Box flex={1}>
                                        <InputHeader title="INTEREST (APR)" />
                                        <TouchableOpacity
                                            activeOpacity={1}
                                            onPress={() => interestRefExisting.current?.focus()}
                                            style={[styles.inputContainer, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: errors.interestRate ? theme.colors.error : theme.colors.tertiary + '40', flexDirection: 'row', alignItems: 'center' }]}
                                        >
                                            <TextInput
                                                ref={interestRefExisting}
                                                value={interestRate}
                                                onChangeText={setInterestRate}
                                                keyboardType="decimal-pad"
                                                placeholder="12"
                                                placeholderTextColor={theme.colors.tertiary + '80'}
                                                style={{ fontSize: 16, color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.medium, flex: undefined, minWidth: 20 }}
                                            />
                                            <Text variant="body" color="textHeading" style={{ marginLeft: 2, fontFamily: theme.typography.fontFamily.medium }}>%</Text>
                                        </TouchableOpacity>
                                    </Box>
                                </Box>

                                {calculatedRemainingTerm !== null && (
                                    <Box mx="md" mt="sm" p="md" bg="surface" style={{ borderRadius: theme.radii.input, borderWidth: 1, borderColor: theme.colors.border }}>
                                        <Box row justify="space-between" align="center">
                                            <Text variant="caption" color="tertiary">Estimated Remaining Term</Text>
                                            <Text variant="body" weight="bold" style={{ color: calculatedRemainingTerm >= 1200 ? theme.colors.error : theme.colors.primary }}>
                                                {calculatedRemainingTerm >= 1200 ? 'Invalid EMI/APR' : `${calculatedRemainingTerm} months`}
                                            </Text>
                                        </Box>
                                    </Box>
                                )}
                            </>
                        ) : (
                            <>
                                <Box mx="md" mb="md">
                                    <InputHeader title="ORIGINAL LOAN AMOUNT" />
                                    <Box row align="center" style={[styles.inputContainer, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: errors.principal ? theme.colors.error : theme.colors.tertiary + '40' }]}>
                                        <Text variant="subheading" color="tertiary" style={styles.prefix}>PKR</Text>
                                        <TextInput
                                            value={principal}
                                            onChangeText={setPrincipal}
                                            keyboardType="numeric"
                                            placeholder="100,000"
                                            placeholderTextColor={theme.colors.tertiary + '80'}
                                            style={[styles.inputLarge, { color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.bold }]}
                                        />
                                    </Box>
                                </Box>

                                <Box mx="md" mb="md">
                                    <InputHeader title="INTEREST RATE (APR)" />
                                    <TouchableOpacity
                                        activeOpacity={1}
                                        onPress={() => interestRefNew.current?.focus()}
                                        style={[styles.inputContainer, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: errors.interestRate ? theme.colors.error : theme.colors.tertiary + '40', flexDirection: 'row', alignItems: 'center' }]}
                                    >
                                        <TextInput
                                            ref={interestRefNew}
                                            value={interestRate}
                                            onChangeText={setInterestRate}
                                            keyboardType="decimal-pad"
                                            placeholder="12"
                                            placeholderTextColor={theme.colors.tertiary + '80'}
                                            style={{ fontSize: 16, color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.medium, flex: undefined, minWidth: 20 }}
                                        />
                                        <Text variant="body" color="textHeading" style={{ marginLeft: 2, fontFamily: theme.typography.fontFamily.medium }}>%</Text>
                                    </TouchableOpacity>
                                </Box>

                                <Box mx="md" mb="md">
                                    <InputHeader title="LOAN TERM" />
                                    <Box row style={{ gap: 8 }}>
                                        <Box row align="center" style={[styles.inputContainer, { flex: 1, backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: errors.termMonths ? theme.colors.error : theme.colors.tertiary + '40' }]}>
                                            <TextInput
                                                value={termMonths}
                                                onChangeText={setTermMonths}
                                                keyboardType="number-pad"
                                                placeholder={termUnit === 'years' ? '5' : '60'}
                                                placeholderTextColor={theme.colors.tertiary + '80'}
                                                style={[styles.input, { color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.medium }]}
                                            />
                                        </Box>
                                        <Box row style={[styles.toggleGroup, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: theme.colors.border }]}>
                                            <TouchableOpacity
                                                onPress={() => setTermUnit('months')}
                                                style={[styles.toggleBtn, termUnit === 'months' && { backgroundColor: theme.colors.textHeading }]}
                                            >
                                                <Text variant="caption" weight="bold" style={{ color: termUnit === 'months' ? theme.colors.surface : theme.colors.tertiary }}>
                                                    Mos
                                                </Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                onPress={() => setTermUnit('years')}
                                                style={[styles.toggleBtn, termUnit === 'years' && { backgroundColor: theme.colors.textHeading }]}
                                            >
                                                <Text variant="caption" weight="bold" style={{ color: termUnit === 'years' ? theme.colors.surface : theme.colors.tertiary }}>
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

                        {/* Due Day */}
                        <Box mx="md" mb="lg" mt="md">
                            <InputHeader title="PAYMENT DUE DAY" />
                            <TextInput
                                value={dueDay}
                                onChangeText={(text) => {
                                    const numericValue = text.replace(/[^0-9]/g, '');
                                    if (numericValue === '') {
                                        setDueDay('');
                                    } else {
                                        const num = parseInt(numericValue, 10);
                                        if (num >= 1 && num <= 31) {
                                            setDueDay(numericValue);
                                        }
                                    }
                                }}
                                keyboardType="number-pad"
                                placeholder="1"
                                placeholderTextColor={theme.colors.tertiary + '80'}
                                style={[
                                    styles.inputContainer,
                                    styles.input,
                                    {
                                        backgroundColor: theme.colors.surface,
                                        borderRadius: theme.radii.input,
                                        borderColor: errors.dueDay ? theme.colors.error : theme.colors.tertiary + '40',
                                        color: theme.colors.textHeading,
                                        fontFamily: theme.typography.fontFamily.medium,
                                    },
                                ]}
                            />
                            <Text variant="caption" color="textHeading" mt="xs">
                                Usually day 1 to 31 of each month.
                            </Text>
                        </Box>

                        {/* ── LOAN IDENTITY: Icon + Color Preview ── */}
                        <Box mx="md" mb="lg" p="md" bg="surface" style={{ borderRadius: theme.radii.card, borderWidth: 1, borderColor: theme.colors.border }}>
                            <Text variant="caption" weight="bold" color="tertiary" style={styles.sectionLabel}>CUSTOMIZE APPEARANCE (OPTIONAL)</Text>
                            {/* Preview */}
                            <Box row align="center" mb="md" gap="md">
                                <Box
                                    center
                                    style={{
                                        width: 56,
                                        height: 56,
                                        borderRadius: 20,
                                        backgroundColor: iconColor + '20',
                                        borderWidth: 1.5,
                                        borderColor: iconColor + '50',
                                    }}
                                >
                                    <FluentEmoji emoji={icon} size={28} />
                                </Box>
                                <Box flex={1}>
                                    <Text variant="subheading" weight="bold" color="textHeading" numberOfLines={1}>
                                        {name.trim() || `My ${LOAN_TYPES.find(t => t.id === loanType)?.label ?? ''} Loan`}
                                    </Text>
                                    <Text variant="caption" color="tertiary">
                                        Tap below to customize
                                    </Text>
                                </Box>
                            </Box>

                            {/* Color Picker */}
                            <Box mb="md">
                                <Text variant="caption" weight="bold" color="tertiary" style={{ marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Color</Text>
                                <ColorPicker selectedColor={color} onSelectColor={setColor} />
                            </Box>

                            {/* Icon Picker */}
                            <Box>
                                <Text variant="caption" weight="bold" color="tertiary" style={{ marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Icon</Text>
                                <IconPicker selectedIcon={icon} onSelectIcon={setIcon} color={color} />
                            </Box>
                        </Box>

                        <Box mx="md" mb="md" mt="xl" />
                    </ScrollView>
                </KeyboardAvoidingView>

                {/* Always-visible Save Button at the bottom */}
                <Box pt="xs" style={{ paddingBottom: Math.max(insets.bottom, 16), alignItems: 'center', position: 'absolute', bottom: 0, left: 0, right: 0 }}>
                    <TouchableOpacity
                        onPress={handleSave}
                        disabled={isSaving}
                        activeOpacity={0.8}
                        style={[styles.primaryBtn, {
                            backgroundColor: theme.colors.textHeading,
                            opacity: isSaving ? 0.6 : 1,
                            width: '90%',
                            shadowColor: theme.colors.shadow,
                            shadowOffset: { width: 0, height: 4 },
                            shadowOpacity: 0.15,
                            shadowRadius: 12,
                            elevation: 5,
                        }]}
                    >
                        <Text
                            variant="body"
                            weight="bold"
                            style={{ color: theme.colors.surface }}
                        >
                            {isSaving ? 'Saving...' : 'Save Loan'}
                        </Text>
                    </TouchableOpacity>
                </Box>
            </Box>
        </Modal>
    );
}

const styles = StyleSheet.create({
    scrollContent: {
        paddingBottom: 40,
    },
    sectionLabel: {
        marginBottom: 12,
        textTransform: 'uppercase',
        letterSpacing: 1,
        fontSize: 11,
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
    primaryBtn: {
        flexDirection: 'row' as const,
        alignItems: 'center' as const,
        justifyContent: 'center' as const,
        paddingVertical: 16,
        borderRadius: 999,
    },
});
