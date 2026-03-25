/**
 * Loan Detail Sheet
 * 
 * Full-screen modal showing loan details, amortization schedule,
 * payment history, and what-if simulator.
 */

import { Box, Text } from '@/components/ui';
import { FluentEmoji } from '@/components/ui/FluentEmoji';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
    const insets = useSafeAreaInsets();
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

    const formatDueDay = (day: number) => {
        const j = day % 10, k = day % 100;
        if (j === 1 && k !== 11) return day + "st";
        if (j === 2 && k !== 12) return day + "nd";
        if (j === 3 && k !== 13) return day + "rd";
        return day + "th";
    };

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

    const getThemeColor = (colorKey: string): string => {
        return (theme.colors as any)[colorKey] || theme.colors.loanAccent || theme.colors.primary;
    };

    const iconColor = theme.colors.primary; // Always use primary lime

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={onClose}
        >
            <Box style={{ flex: 1, backgroundColor: theme.colors.background }}>
                {/* Fixed Header */}
                <Box
                    row
                    justify="space-between"
                    align="center"
                    px="md"
                    pb="md"
                    style={{ paddingTop: Math.max(insets.top, 16), borderBottomWidth: 1, borderBottomColor: theme.colors.border }}
                >
                    <TouchableOpacity onPress={onClose} style={{ padding: 4, flexDirection: 'row', alignItems: 'center' }}>
                        <Ionicons name="close" size={24} color={theme.colors.tertiary} style={{ marginRight: 4 }} />
                        <Text variant="body" color="tertiary">Close</Text>
                    </TouchableOpacity>
                    <Text variant="subheading" weight="bold" color="textHeading" style={{ flex: 1, textAlign: 'center' }}>
                        {loan.name}
                    </Text>
                    <TouchableOpacity onPress={handleDelete} style={{ padding: 4, flexDirection: 'row', alignItems: 'center' }}>
                        <Ionicons name="trash-outline" size={20} color={theme.colors.expense} />
                    </TouchableOpacity>
                </Box>

                <ScrollView contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 40) }} showsVerticalScrollIndicator={false}>

                    {/* Unified Comprehensive Loan Card */}
                    <Box
                        mx="md"
                        mb="xl"
                        style={{
                            backgroundColor: theme.colors.surface,
                            borderRadius: theme.radii.card,
                            borderWidth: 1,
                            borderColor: theme.colors.border,
                            overflow: 'hidden'
                        }}
                    >
                        {/* Top Header: Lender and Type */}
                        <Box p="lg" row justify="space-between" align="center" style={{ borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
                            <Box row align="center" flex={1}>
                                <Box
                                    center
                                    style={{
                                        width: 48,
                                        height: 48,
                                        borderRadius: 16,
                                        backgroundColor: theme.colors.surface,
                                        borderWidth: 1,
                                        borderColor: theme.colors.border,
                                        marginRight: 12,
                                    }}
                                >
                                    {loan.icon ? (
                                        <FluentEmoji emoji={loan.icon} size={24} />
                                    ) : (
                                        <Text style={{ fontSize: 24 }}>💰</Text>
                                    )}
                                </Box>
                                <Box flex={1} mr="sm">
                                    <Text variant="body" weight="bold" color="textHeading" numberOfLines={1}>
                                        {loan.lender || 'Personal Loan'}
                                    </Text>
                                    <Text variant="caption" color="tertiary" style={{ textTransform: 'capitalize' }}>
                                        {(loan.loanType || 'personal').replace('_', ' ')}
                                    </Text>
                                </Box>
                            </Box>
                            <Box align="flex-end" pl="sm">
                                <Text variant="caption" color="tertiary">Due on</Text>
                                <Text variant="body" weight="bold" color="textHeading">{formatDueDay(loan.dueDay || 1)}</Text>
                            </Box>
                        </Box>

                        {/* Balance & Progress */}
                        <Box p="lg" style={{ borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
                            <Box row justify="space-between" align="flex-end" mb="sm">
                                <Box>
                                    <Text variant="caption" color="tertiary" mb="2">Remaining Balance</Text>
                                    <Text variant="heading" weight="bold" color="textHeading">
                                        {formatCurrency(loan.remainingBalance)}
                                    </Text>
                                </Box>
                            </Box>

                            {/* Progress indicator */}
                            <Box mt="sm">
                                <Box row justify="space-between" align="center" mb="xs">
                                    <Text variant="caption" weight="bold" style={{ color: iconColor }}>
                                        {loan.progressPercent.toFixed(1)}% Paid
                                    </Text>
                                    <Text variant="caption" color="tertiary">
                                        of {formatCurrency(loan.principal)}
                                    </Text>
                                </Box>
                                <Box style={[styles.progressTrack, { backgroundColor: theme.colors.background }]}>
                                    <Box
                                        style={[
                                            styles.progressFill,
                                            {
                                                backgroundColor: iconColor,
                                                width: `${Math.min(100, loan.progressPercent)}%`,
                                            },
                                        ]}
                                    />
                                </Box>
                                {loan.payoffDate && (
                                    <Text variant="caption" color="tertiary" mt="xs" style={{ textAlign: 'right' }}>
                                        Target payoff: {formatDate(loan.payoffDate)}
                                    </Text>
                                )}
                            </Box>
                        </Box>

                        {/* Comprehensive Details Grid */}
                        <Box p="lg" style={{ backgroundColor: theme.colors.surface }}>
                            <Box row style={{ flexWrap: 'wrap', marginHorizontal: -8, marginVertical: -8 }}>
                                <Box p="sm" style={{ width: '50%' }}>
                                    <Text variant="caption" color="tertiary" mb="2">Monthly EMI</Text>
                                    <Text variant="body" weight="bold" color="textHeading">{formatCurrency(loan.emi)}</Text>
                                </Box>
                                <Box p="sm" style={{ width: '50%' }}>
                                    <Text variant="caption" color="tertiary" mb="2">Interest Rate</Text>
                                    <Text variant="body" weight="bold" color="textHeading">{loan.interestRate}% APR</Text>
                                </Box>
                                <Box p="sm" style={{ width: '50%' }}>
                                    <Text variant="caption" color="tertiary" mb="2">Total Interest</Text>
                                    <Text variant="body" weight="bold" style={{ color: theme.colors.expense }}>{formatCurrency(loan.totalInterest || 0)}</Text>
                                </Box>
                                <Box p="sm" style={{ width: '50%' }}>
                                    <Text variant="caption" color="tertiary" mb="2">Payments Made</Text>
                                    <Text variant="body" weight="bold" color="textHeading">{loan.paymentsCount || 0}</Text>
                                </Box>
                                <Box p="sm" style={{ width: '50%' }}>
                                    <Text variant="caption" color="tertiary" mb="2">Start Date</Text>
                                    <Text variant="body" weight="bold" color="textHeading">{formatDate(loan.startDate)}</Text>
                                </Box>
                                <Box p="sm" style={{ width: '50%' }}>
                                    <Text variant="caption" color="tertiary" mb="2">Original Term</Text>
                                    <Text variant="body" weight="bold" color="textHeading">{loan.termMonths ? `${loan.termMonths} months` : 'Calculated'}</Text>
                                </Box>
                            </Box>
                        </Box>
                    </Box>

                    {/* Log Payment CTA */}
                    <Box mx="md" mb="xl">
                        <TouchableOpacity
                            onPress={() => setShowPaymentSheet(true)}
                            activeOpacity={0.8}
                            style={[styles.logPaymentBtn, { backgroundColor: theme.colors.textHeading, shadowColor: theme.colors.shadow }]}
                        >
                            <Ionicons name="add" size={24} color={theme.colors.surface} />
                            <Text variant="body" weight="bold" style={{ color: theme.colors.surface, marginLeft: 8 }}>
                                Log Payment
                            </Text>
                        </TouchableOpacity>
                    </Box>

                    {/* What If Simulator - Promoted up to be more visible */}
                    <WhatIfSimulator loan={loan} payments={payments} />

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



                    {/* Amortization Table */}
                    <Box mb="xl" mx="md">
                        <Text variant="subheading" weight="bold" color="textHeading" mb="md">
                            Amortization Schedule
                        </Text>
                    </Box>
                    <AmortizationTable schedule={schedule} loan={loan} />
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
            </Box>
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
