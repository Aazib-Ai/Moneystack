/**
 * Loan Overview
 * 
 * Main container component for the Loan tab on the accounts page.
 * Orchestrates all loan sub-components and manages state.
 * Features a premium Debt Dashboard header.
 */

import { Box, Text } from '@/components/ui';
import { useLoanCalculations } from '@/hooks/useLoanCalculations';
import { useLoans } from '@/hooks/useLoans';
import { LoanWithSummary, StrategyMode } from '@/types/loan';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

import AddLoanSheet from './AddLoanSheet';
import EmptyLoanState from './EmptyLoanState';
import LoanCard from './LoanCard';
import LoanDetailSheet from './LoanDetailSheet';
import PayoffChart from './PayoffChart';
import StrategyToggle from './StrategyToggle';

export default function LoanOverview() {
    const { theme } = useUnistyles();
    const {
        loans,
        strategyPlan,
        isLoading,
        createLoan,
        deleteLoan,
        logPayment,
        getPayments,
        updateStrategy,
    } = useLoans();
    const { portfolioSummary, getOrderedLoans } = useLoanCalculations(loans);

    const [showAddSheet, setShowAddSheet] = useState(false);
    const [selectedLoan, setSelectedLoan] = useState<LoanWithSummary | null>(null);

    const handleLoanPress = useCallback((loan: LoanWithSummary) => {
        setSelectedLoan(loan);
    }, []);

    const handleStrategyChange = useCallback(async (mode: StrategyMode) => {
        await updateStrategy({ strategyMode: mode });
    }, [updateStrategy]);

    // Determine target loan for strategy badge
    const orderedLoans = strategyPlan
        ? getOrderedLoans(strategyPlan.strategyMode)
        : loans;
    const targetLoanId = orderedLoans.length > 0 ? orderedLoans[0].id : null;

    if (isLoading) {
        return (
            <Box center p="xxl">
                <Text variant="body" color="tertiary">Loading layout...</Text>
            </Box>
        );
    }

    if (loans.length === 0) {
        return (
            <>
                <EmptyLoanState onAddLoan={() => setShowAddSheet(true)} />
                <AddLoanSheet
                    visible={showAddSheet}
                    onClose={() => setShowAddSheet(false)}
                    onSave={createLoan}
                />
            </>
        );
    }

    return (
        <>
            <ScrollView showsVerticalScrollIndicator={false}>

                {/* Global Debt Dashboard Header */}
                <Box mx="md" mt="md" mb="xl" p="xl" style={[styles.summaryCard, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.card, borderWidth: 1, borderColor: theme.colors.border }]}>
                    <Box row justify="space-between" align="center" mb="lg">
                        <Box>
                            <Text variant="caption" weight="bold" color="tertiary" style={{ letterSpacing: 0.5 }}>TOTAL DEBT</Text>
                            <Text variant="display" weight="bold" color="textHeading" mt="xs">
                                PKR {Math.round(portfolioSummary.totalDebt).toLocaleString()}
                            </Text>
                        </Box>
                        <TouchableOpacity
                            onPress={() => setShowAddSheet(true)}
                            activeOpacity={0.8}
                            style={[styles.addBtn, { backgroundColor: (theme.colors.primary + '20') }]}
                        >
                            <Ionicons name="add" size={24} color={theme.colors.primary} />
                        </TouchableOpacity>
                    </Box>
                    <Box row style={{ gap: 16, borderTopWidth: 1, borderTopColor: theme.colors.border }} mb="md" pt="md">
                        <Box flex={1}>
                            <Text variant="caption" color="tertiary" mb="xs">Monthly EMI</Text>
                            <Text variant="subheading" weight="bold" color="textHeading">
                                PKR {Math.round(portfolioSummary.totalMonthlyEMI).toLocaleString()}
                            </Text>
                        </Box>
                        <Box flex={1}>
                            <Text variant="caption" color="tertiary" mb="xs">Interest/mo</Text>
                            <Text variant="subheading" weight="bold" style={{ color: theme.colors.expense }}>
                                PKR {Math.round(portfolioSummary.interestThisMonth).toLocaleString()}
                            </Text>
                        </Box>
                        <Box flex={0.5} style={{ alignItems: 'flex-end' }}>
                            <Text variant="caption" color="tertiary" mb="xs">Loans</Text>
                            <Text variant="subheading" weight="bold" color="textHeading">
                                {portfolioSummary.loansCount}
                            </Text>
                        </Box>
                    </Box>

                    {/* Global Debt Free Projection - Requires Strategy plan calculation to be truly global, but for visual placeholder we use max remaining term for now */}
                    <Box
                        row
                        align="center"
                        p="md"
                        style={{ backgroundColor: theme.colors.income + '15', borderRadius: theme.radii.input }}
                    >
                        <Ionicons name="flag" size={18} color={theme.colors.income} style={{ marginRight: 8 }} />
                        <Box flex={1}>
                            <Text variant="caption" color="tertiary" mb="2">Estimated Freedom Date</Text>
                            <Text variant="body" weight="bold" style={{ color: theme.colors.income }}>
                                Keep it up! 🚀
                            </Text>
                        </Box>
                    </Box>
                </Box>

                {/* Strategy Selection */}
                {strategyPlan && (
                    <Box mb="md">
                        <StrategyToggle
                            loans={loans}
                            strategyPlan={strategyPlan}
                            onStrategyChange={handleStrategyChange}
                        />
                    </Box>
                )}

                {/* Progress Chart */}
                <Box mb="xl">
                    <PayoffChart loans={loans} />
                </Box>

                {/* Loan Cards */}
                <Box mb="md">
                    <Box row justify="space-between" align="center" mx="lg" mb="sm">
                        <Text variant="subheading" weight="bold" color="textHeading">
                            Your Accounts
                        </Text>
                        <Text variant="caption" color="tertiary">
                            {loans.length} active
                        </Text>
                    </Box>
                    {orderedLoans.map((loan) => (
                        <LoanCard
                            key={loan.id}
                            loan={loan}
                            onPress={handleLoanPress}
                            isTarget={loan.id === targetLoanId}
                        />
                    ))}
                </Box>

                <Box height={80} />
            </ScrollView>

            {/* Add Loan Sheet */}
            <AddLoanSheet
                visible={showAddSheet}
                onClose={() => setShowAddSheet(false)}
                onSave={createLoan}
            />

            {/* Loan Detail Sheet */}
            <LoanDetailSheet
                visible={!!selectedLoan}
                loan={selectedLoan}
                onClose={() => setSelectedLoan(null)}
                onLogPayment={logPayment}
                onDelete={deleteLoan}
                getPayments={getPayments}
            />
        </>
    );
}

const styles = StyleSheet.create({
    summaryCard: {
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 12,
        elevation: 2,
    },
    addBtn: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
