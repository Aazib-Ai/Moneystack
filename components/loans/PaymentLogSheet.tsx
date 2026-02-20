/**
 * Payment Log Sheet
 * 
 * Quick modal for logging a loan payment.
 * Auto-fills EMI amount as default, allows override for extra payments.
 */

import { Box, Text } from '@/components/ui';
import { LoanWithSummary, LogPaymentInput } from '@/types/loan';
import React, { useMemo, useState } from 'react';
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Switch,
    TextInput,
    TouchableOpacity,
} from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface PaymentLogSheetProps {
    visible: boolean;
    loan: LoanWithSummary;
    onClose: () => void;
    onSave: (input: LogPaymentInput) => Promise<void>;
}

export default function PaymentLogSheet({ visible, loan, onClose, onSave }: PaymentLogSheetProps) {
    const { theme } = useUnistyles();
    const [amount, setAmount] = useState(loan.emi.toString());
    const [isExtra, setIsExtra] = useState(false);
    const [note, setNote] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const canSave = useMemo(() => {
        const a = parseFloat(amount);
        return a > 0;
    }, [amount]);

    const handleSave = async () => {
        if (!canSave || isSaving) return;

        setIsSaving(true);
        try {
            await onSave({
                loanId: loan.id,
                amount: parseFloat(amount),
                date: Date.now(),
                isExtra,
                note: note || undefined,
            });

            setAmount(loan.emi.toString());
            setIsExtra(false);
            setNote('');
            onClose();
        } catch (error) {
            console.error('Failed to log payment:', error);
        } finally {
            setIsSaving(false);
        }
    };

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
                <Box
                    row
                    justify="space-between"
                    align="center"
                    p="md"
                    style={{ borderBottomWidth: 1, borderBottomColor: theme.colors.border }}
                >
                    <TouchableOpacity onPress={onClose}>
                        <Text variant="body" color="tertiary">Cancel</Text>
                    </TouchableOpacity>
                    <Text variant="subheading" weight="bold" color="textHeading">
                        Log Payment
                    </Text>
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

                <ScrollView contentContainerStyle={{ padding: 16 }}>
                    {/* Loan Info */}
                    <Box row align="center" mb="lg">
                        <Text style={{ fontSize: 28 }}>{loan.icon}</Text>
                        <Box ml="md">
                            <Text variant="subheading" weight="bold" color="textHeading">
                                {loan.name}
                            </Text>
                            <Text variant="caption" color="tertiary">
                                EMI: PKR {Math.round(loan.emi).toLocaleString()} · Balance: PKR {Math.round(loan.remainingBalance).toLocaleString()}
                            </Text>
                        </Box>
                    </Box>

                    {/* Amount */}
                    <Box mb="lg">
                        <Text variant="caption" weight="semibold" color="tertiary" mb="xs">
                            PAYMENT AMOUNT
                        </Text>
                        <Box
                            row
                            align="center"
                            style={[styles.inputContainer, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: theme.colors.border }]}
                        >
                            <Text variant="body" color="tertiary" style={{ marginRight: 8 }}>PKR</Text>
                            <TextInput
                                value={amount}
                                onChangeText={setAmount}
                                keyboardType="numeric"
                                style={[styles.input, { color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.medium }]}
                            />
                        </Box>

                        {/* Quick amount buttons */}
                        <Box row mt="sm" style={{ gap: 8 }}>
                            <TouchableOpacity
                                onPress={() => setAmount(loan.emi.toString())}
                                style={[
                                    styles.quickBtn,
                                    { backgroundColor: theme.colors.loanAccentLight },
                                ]}
                            >
                                <Text variant="caption" weight="bold" style={{ color: theme.colors.loanAccent }}>
                                    EMI ({Math.round(loan.emi).toLocaleString()})
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => setAmount(Math.round(loan.emi * 1.5).toString())}
                                style={[
                                    styles.quickBtn,
                                    { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border },
                                ]}
                            >
                                <Text variant="caption" weight="semibold" color="tertiary">
                                    1.5× EMI
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => setAmount(Math.round(loan.emi * 2).toString())}
                                style={[
                                    styles.quickBtn,
                                    { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border },
                                ]}
                            >
                                <Text variant="caption" weight="semibold" color="tertiary">
                                    2× EMI
                                </Text>
                            </TouchableOpacity>
                        </Box>
                    </Box>

                    {/* Extra Payment Toggle */}
                    <Box
                        row
                        align="center"
                        justify="space-between"
                        mb="lg"
                        p="md"
                        bg="surface"
                        style={{ borderRadius: theme.radii.input }}
                    >
                        <Box>
                            <Text variant="body" weight="semibold" color="textHeading">
                                Extra Payment
                            </Text>
                            <Text variant="caption" color="tertiary">
                                Above regular EMI
                            </Text>
                        </Box>
                        <Switch
                            testID="extra-payment-switch"
                            value={isExtra}
                            onValueChange={setIsExtra}
                            trackColor={{ true: theme.colors.loanAccent }}
                        />
                    </Box>

                    {/* Note */}
                    <Box mb="lg">
                        <Text variant="caption" weight="semibold" color="tertiary" mb="xs">
                            NOTE (OPTIONAL)
                        </Text>
                        <TextInput
                            value={note}
                            onChangeText={setNote}
                            placeholder="e.g., Paid via bank transfer"
                            placeholderTextColor={theme.colors.tertiary + '66'}
                            multiline
                            style={[
                                styles.noteInput,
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
                </ScrollView>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    inputContainer: {
        borderWidth: 1,
        paddingHorizontal: 16,
        height: 50,
    },
    input: {
        flex: 1,
        fontSize: 18,
        height: 50,
    },
    quickBtn: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
    },
    noteInput: {
        borderWidth: 1,
        paddingHorizontal: 16,
        paddingVertical: 12,
        minHeight: 80,
        fontSize: 14,
        textAlignVertical: 'top',
    },
});
