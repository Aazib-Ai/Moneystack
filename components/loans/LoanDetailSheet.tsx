/**
 * Loan Detail Sheet
 * 
 * Full-screen modal showing loan details, amortization schedule,
 * payment history, and what-if simulator.
 */

import { Box, Text } from '@/components/ui';
import { generateSchedule } from '@/services/loanCalculations';
import { LoanPayment, LoanWithSummary, LogPaymentInput } from '@/types/loan';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import AmortizationTable from './AmortizationTable';
import PaymentLogSheet from './PaymentLogSheet';
import WhatIfSimulator from './WhatIfSimulator';

interface LoanDetailSheetProps {
    visible: boolean;
    loan: LoanWithSummary | null;
    onClose: () => void;
    onLogPayment: (input: LogPaymentInput) => Promise<any>;
    onDelete: (id: string) => Promise<void>;
    getPayments: (loanId: string) => Promise<LoanPayment[]>;
}

export default function LoanDetailSheet({
    visible,
    loan,
    onClose,
    onLogPayment,
    onDelete,
    getPayments,
}: LoanDetailSheetProps) {
    const { theme } = useUnistyles();
    const [payments, setPayments] = useState<LoanPayment[]>([]);
    const [showPaymentSheet, setShowPaymentSheet] = useState(false);

    useEffect(() => {
        if (loan && visible) {
            getPayments(loan.id).then(setPayments).catch(console.error);
        }
    }, [loan, visible, getPayments]);

    if (!loan) return null;

    const schedule = generateSchedule(loan, payments);

    const formatCurrency = (amount: number) =>
        `PKR ${Math.round(amount).toLocaleString()}`;

    const formatDate = (timestamp: number) =>
        new Date(timestamp).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });

    const handleDelete = () => {
        Alert.alert(
            'Delete Loan',
            `Are you sure you want to delete "${loan.name}"? This cannot be undone.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        await onDelete(loan.id);
                        onClose();
                    },
                },
            ]
        );
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={onClose}
        >
            <ScrollView style={{ flex: 1, backgroundColor: theme.colors.background }} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <Box
                    row
                    justify="space-between"
                    align="center"
                    p="md"
                    style={{ borderBottomWidth: 1, borderBottomColor: theme.colors.border }}
                >
                    <TouchableOpacity onPress={onClose} style={{ padding: 4 }}>
                        <Text variant="body" color="tertiary">Close</Text>
                    </TouchableOpacity>
                    <Text variant="subheading" weight="bold" color="textHeading" style={{ flex: 1, textAlign: 'center' }}>
                        {loan.name}
                    </Text>
                    <TouchableOpacity onPress={handleDelete} style={{ padding: 4 }}>
                        <Ionicons name="trash-outline" size={20} color={theme.colors.expense} />
                    </TouchableOpacity>
                </Box>

                {/* Hero Card */}
                <Box
                    p="xl"
                    mx="md"
                    mt="lg"
                    mb="lg"
                    style={[
                        styles.heroCard,
                        {
                            backgroundColor: theme.colors.surface,
                            borderRadius: theme.radii.card,
                            borderWidth: 1,
                            borderColor: theme.colors.border,
                        },
                    ]}
                >
                    <Box row align="center" mb="lg">
                        <Box
                            center
                            style={{
                                width: 56,
                                height: 56,
                                borderRadius: 16,
                                backgroundColor: (theme.colors.primary + '20'),
                                marginRight: 16,
                            }}
                        >
                            <Text style={{ fontSize: 28 }}>{loan.icon}</Text>
                        </Box>
                        <Box flex={1}>
                            <Text variant="caption" color="tertiary" mb="2">Remaining Balance</Text>
                            <Text variant="display" weight="bold" style={{ color: theme.colors.primary }}>
                                {formatCurrency(loan.remainingBalance)}
                            </Text>
                            <Text variant="caption" color="tertiary" mt="xs">
                                of {formatCurrency(loan.principal)} total principal
                            </Text>
                        </Box>
                    </Box>

                    {/* Progress indicator */}
                    <Box mb="sm">
                        <Box row justify="space-between" align="center" mb="xs">
                            <Text variant="caption" weight="bold" color="textHeading">
                                {loan.progressPercent.toFixed(1)}% Paid Off
                            </Text>
                            {loan.payoffDate && (
                                <Text variant="caption" color="tertiary">
                                    Target: {formatDate(loan.payoffDate)}
                                </Text>
                            )}
                        </Box>
                        <Box style={[styles.progressTrack, { backgroundColor: theme.colors.border }]}>
                            <Box
                                style={[
                                    styles.progressFill,
                                    {
                                        backgroundColor: theme.colors.primary,
                                        width: `${Math.min(100, loan.progressPercent)}%`,
                                    },
                                ]}
                            />
                        </Box>
                    </Box>
                </Box>

                {/* Key Stats Grid */}
                <Box row mx="md" mb="md" style={{ gap: 12 }}>
                    <Box flex={1} p="md" bg="surface" style={{ borderRadius: theme.radii.card, borderWidth: 1, borderColor: theme.colors.border }}>
                        <Text variant="caption" color="tertiary" mb="xs">APR</Text>
                        <Text variant="subheading" weight="bold" color="textHeading">
                            {loan.interestRate}%
                        </Text>
                    </Box>
                    <Box flex={1} p="md" bg="surface" style={{ borderRadius: theme.radii.card, borderWidth: 1, borderColor: theme.colors.border }}>
                        <Text variant="caption" color="tertiary" mb="xs">Monthly EMI</Text>
                        <Text variant="subheading" weight="bold" color="textHeading">
                            {formatCurrency(loan.emi)}
                        </Text>
                    </Box>
                </Box>
                <Box row mx="md" mb="xl" style={{ gap: 12 }}>
                    <Box flex={1} p="md" bg="surface" style={{ borderRadius: theme.radii.card, borderWidth: 1, borderColor: theme.colors.border }}>
                        <Text variant="caption" color="tertiary" mb="xs">Total Interest</Text>
                        <Text variant="body" weight="bold" style={{ color: theme.colors.expense }}>
                            {formatCurrency(loan.totalInterest || 0)}
                        </Text>
                    </Box>
                    <Box flex={1} p="md" bg="surface" style={{ borderRadius: theme.radii.card, borderWidth: 1, borderColor: theme.colors.border }}>
                        <Text variant="caption" color="tertiary" mb="xs">Payments</Text>
                        <Text variant="body" weight="bold" color="textHeading">
                            {loan.paymentsCount || 0} made
                        </Text>
                    </Box>
                </Box>

                {/* Log Payment CTA */}
                <Box mx="md" mb="xl">
                    <TouchableOpacity
                        onPress={() => setShowPaymentSheet(true)}
                        activeOpacity={0.8}
                        style={[styles.logPaymentBtn, { backgroundColor: theme.colors.primary }]}
                    >
                        <Ionicons name="add" size={24} color="#FFFFFF" />
                        <Text variant="body" weight="bold" style={{ color: '#FFFFFF', marginLeft: 8 }}>
                            Log Payment
                        </Text>
                    </TouchableOpacity>
                </Box>

                {/* What If Simulator - Promoted up to be more visible */}
                <WhatIfSimulator loan={loan} />

                {/* Payment History */}
                {payments.length > 0 && (
                    <Box mx="md" mb="xl">
                        <Text variant="subheading" weight="bold" color="textHeading" mb="md">
                            Recent Payments
                        </Text>
                        <Box bg="surface" style={{ borderRadius: theme.radii.card, overflow: 'hidden', borderWidth: 1, borderColor: theme.colors.border }}>
                            {payments.slice(0, 5).map((p, index) => (
                                <Box
                                    key={p.id}
                                    row
                                    align="center"
                                    justify="space-between"
                                    p="md"
                                    style={{
                                        borderBottomWidth: index === Math.min(payments.length, 5) - 1 ? 0 : 1,
                                        borderBottomColor: theme.colors.border
                                    }}
                                >
                                    <Box row align="center">
                                        <Box
                                            center
                                            style={{
                                                width: 36,
                                                height: 36,
                                                borderRadius: 18,
                                                backgroundColor: p.isExtra ? theme.colors.income + '20' : theme.colors.background,
                                                marginRight: 12
                                            }}
                                        >
                                            <Ionicons name={p.isExtra ? "star" : "checkmark"} size={16} color={p.isExtra ? theme.colors.income : theme.colors.tertiary} />
                                        </Box>
                                        <Box>
                                            <Text variant="body" weight="bold" color="textHeading">
                                                {formatCurrency(p.amount)}
                                            </Text>
                                            <Text variant="caption" color="tertiary">
                                                {formatDate(p.date)} {p.isExtra && '· Extra'}
                                            </Text>
                                        </Box>
                                    </Box>
                                    <Box style={styles.rightAlign}>
                                        <Text variant="caption" style={{ color: theme.colors.income }}>
                                            P: {formatCurrency(p.principalPortion || 0)}
                                        </Text>
                                        <Text variant="caption" style={{ color: theme.colors.expense }}>
                                            I: {formatCurrency(p.interestPortion || 0)}
                                        </Text>
                                    </Box>
                                </Box>
                            ))}
                        </Box>
                    </Box>
                )}

                {/* Additional Details */}
                <Box mx="md" mb="xl">
                    <Text variant="subheading" weight="bold" color="textHeading" mb="md">
                        Loan Details
                    </Text>
                    <Box p="md" bg="surface" style={{ borderRadius: theme.radii.card, borderWidth: 1, borderColor: theme.colors.border }}>
                        {[
                            { label: 'Type', value: (loan.loanType || 'personal').replace('_', ' ') },
                            { label: 'Lender', value: loan.lender || '—' },
                            { label: 'Start Date', value: formatDate(loan.startDate) },
                            { label: 'Original Term', value: loan.termMonths ? `${loan.termMonths} months` : 'Calculated' },
                            { label: 'Due Day', value: `${loan.dueDay || 1}st of each month` },
                        ].map(({ label, value }, idx, arr) => (
                            <Box
                                key={label}
                                row
                                justify="space-between"
                                py="sm"
                                style={{
                                    borderBottomWidth: idx === arr.length - 1 ? 0 : StyleSheet.hairlineWidth,
                                    borderBottomColor: theme.colors.border
                                }}
                            >
                                <Text variant="body" color="tertiary">{label}</Text>
                                <Text variant="body" weight="semibold" color="textHeading" style={{ textTransform: 'capitalize' }}>
                                    {value}
                                </Text>
                            </Box>
                        ))}
                    </Box>
                </Box>

                {/* Amortization Table */}
                <Box mb="xl" mx="md">
                    <Text variant="subheading" weight="bold" color="textHeading" mb="md">
                        Amortization Schedule
                    </Text>
                </Box>
                <AmortizationTable schedule={schedule} />

                <Box height={60} />
            </ScrollView>

            {/* Payment Log Sub-Sheet */}
            {showPaymentSheet && (
                <PaymentLogSheet
                    visible={showPaymentSheet}
                    loan={loan}
                    onClose={() => setShowPaymentSheet(false)}
                    onSave={async (input) => {
                        await onLogPayment(input);
                        const updated = await getPayments(loan.id);
                        setPayments(updated);
                        setShowPaymentSheet(false);
                    }}
                />
            )}
        </Modal>
    );
}

const styles = StyleSheet.create({
    heroCard: {
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 12,
        elevation: 2,
    },
    progressTrack: {
        height: 8,
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 4,
    },
    logPaymentBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        borderRadius: 12, // Taller, more modern button
    },
    rightAlign: {
        alignItems: 'flex-end',
    },
});
