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
            <ScrollView style={{ flex: 1, backgroundColor: theme.colors.background }}>
                {/* Header */}
                <Box
                    row
                    justify="space-between"
                    align="center"
                    p="md"
                    style={{ borderBottomWidth: 1, borderBottomColor: theme.colors.border }}
                >
                    <TouchableOpacity onPress={onClose}>
                        <Ionicons name="close" size={24} color={theme.colors.textHeading} />
                    </TouchableOpacity>
                    <Text variant="subheading" weight="bold" color="textHeading">
                        {loan.name}
                    </Text>
                    <TouchableOpacity onPress={handleDelete}>
                        <Ionicons name="trash-outline" size={20} color={theme.colors.expense} />
                    </TouchableOpacity>
                </Box>

                {/* Hero Card */}
                <Box
                    p="lg"
                    mx="md"
                    mt="md"
                    style={[
                        styles.heroCard,
                        {
                            backgroundColor: theme.colors.loanAccentLight,
                            borderRadius: theme.radii.card,
                        },
                    ]}
                >
                    <Box row align="center" mb="md">
                        <Text style={{ fontSize: 36 }}>{loan.icon}</Text>
                        <Box ml="md" flex={1}>
                            <Text variant="heading" weight="bold" style={{ color: theme.colors.loanAccent }}>
                                {formatCurrency(loan.remainingBalance)}
                            </Text>
                            <Text variant="caption" style={{ color: theme.colors.loanAccent + '99' }}>
                                of {formatCurrency(loan.principal)} remaining
                            </Text>
                        </Box>
                        <Box
                            center
                            style={[styles.percentBadge, { backgroundColor: theme.colors.loanAccent }]}
                        >
                            <Text variant="caption" weight="bold" style={{ color: '#FFFFFF' }}>
                                {loan.progressPercent}%
                            </Text>
                        </Box>
                    </Box>

                    {/* Progress bar */}
                    <Box style={[styles.progressTrack, { backgroundColor: theme.colors.loanAccent + '30' }]}>
                        <Box
                            style={[
                                styles.progressFill,
                                {
                                    backgroundColor: theme.colors.loanAccent,
                                    width: `${Math.min(100, loan.progressPercent)}%`,
                                },
                            ]}
                        />
                    </Box>
                </Box>

                {/* Key Stats Grid */}
                <Box row mx="md" mt="md" style={{ gap: 8 }}>
                    <Box flex={1} p="md" bg="surface" style={{ borderRadius: theme.radii.input }}>
                        <Text variant="caption" color="tertiary">APR</Text>
                        <Text variant="subheading" weight="bold" color="textHeading">
                            {loan.interestRate}%
                        </Text>
                    </Box>
                    <Box flex={1} p="md" bg="surface" style={{ borderRadius: theme.radii.input }}>
                        <Text variant="caption" color="tertiary">Monthly EMI</Text>
                        <Text variant="subheading" weight="bold" color="textHeading">
                            {formatCurrency(loan.emi)}
                        </Text>
                    </Box>
                </Box>
                <Box row mx="md" mt="sm" mb="md" style={{ gap: 8 }}>
                    <Box flex={1} p="md" bg="surface" style={{ borderRadius: theme.radii.input }}>
                        <Text variant="caption" color="tertiary">Total Interest</Text>
                        <Text variant="body" weight="bold" style={{ color: theme.colors.loanInterest }}>
                            {formatCurrency(loan.totalInterest || 0)}
                        </Text>
                    </Box>
                    <Box flex={1} p="md" bg="surface" style={{ borderRadius: theme.radii.input }}>
                        <Text variant="caption" color="tertiary">Payoff Date</Text>
                        <Text variant="body" weight="bold" color="textHeading">
                            {loan.payoffDate ? formatDate(loan.payoffDate) : 'N/A'}
                        </Text>
                    </Box>
                </Box>

                {/* Log Payment CTA */}
                <Box mx="md" mb="lg">
                    <TouchableOpacity
                        onPress={() => setShowPaymentSheet(true)}
                        activeOpacity={0.8}
                        style={[styles.logPaymentBtn, { backgroundColor: theme.colors.loanAccent }]}
                    >
                        <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
                        <Text variant="body" weight="bold" style={{ color: '#FFFFFF', marginLeft: 8 }}>
                            Log Payment
                        </Text>
                    </TouchableOpacity>
                </Box>

                {/* Payment History */}
                {payments.length > 0 && (
                    <Box mx="md" mb="lg">
                        <Text variant="caption" weight="bold" color="tertiary" mb="sm">
                            PAYMENT HISTORY
                        </Text>
                        {payments.slice(0, 5).map((p) => (
                            <Box
                                key={p.id}
                                row
                                align="center"
                                justify="space-between"
                                py="sm"
                                style={{ borderBottomWidth: 1, borderBottomColor: theme.colors.border }}
                            >
                                <Box>
                                    <Text variant="body" weight="semibold" color="textHeading">
                                        {formatCurrency(p.amount)}
                                    </Text>
                                    <Text variant="caption" color="tertiary">
                                        {formatDate(p.date)}
                                        {p.isExtra && ' · Extra'}
                                    </Text>
                                </Box>
                                <Box style={styles.rightAlign}>
                                    <Text variant="caption" style={{ color: theme.colors.loanPrincipal }}>
                                        P: {formatCurrency(p.principalPortion || 0)}
                                    </Text>
                                    <Text variant="caption" style={{ color: theme.colors.loanInterest }}>
                                        I: {formatCurrency(p.interestPortion || 0)}
                                    </Text>
                                </Box>
                            </Box>
                        ))}
                    </Box>
                )}

                {/* Amortization Table */}
                <AmortizationTable schedule={schedule} />

                {/* What If Simulator */}
                <WhatIfSimulator loan={loan} />

                {/* Loan Details */}
                <Box mx="md" mb="lg" p="lg" bg="surface" style={{ borderRadius: theme.radii.card }}>
                    <Text variant="caption" weight="bold" color="tertiary" mb="md">
                        LOAN DETAILS
                    </Text>
                    {[
                        { label: 'Type', value: (loan.loanType || 'personal').replace('_', ' ') },
                        { label: 'Lender', value: loan.lender || '—' },
                        { label: 'Start Date', value: formatDate(loan.startDate) },
                        { label: 'Term', value: `${loan.termMonths} months` },
                        { label: 'Due Day', value: `${loan.dueDay || 1}st of each month` },
                        { label: 'Payments Made', value: `${loan.paymentsCount || 0}` },
                    ].map(({ label, value }) => (
                        <Box key={label} row justify="space-between" mb="sm">
                            <Text variant="body" color="tertiary">{label}</Text>
                            <Text variant="body" weight="semibold" color="textHeading" style={{ textTransform: 'capitalize' }}>
                                {value}
                            </Text>
                        </Box>
                    ))}
                </Box>

                <Box height={40} />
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
                    }}
                />
            )}
        </Modal>
    );
}

const styles = StyleSheet.create({
    heroCard: {},
    percentBadge: {
        width: 44,
        height: 44,
        borderRadius: 22,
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
        paddingVertical: 14,
        borderRadius: 999,
    },
    rightAlign: {
        alignItems: 'flex-end',
    },
});
