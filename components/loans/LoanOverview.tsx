/**
 * Loan Overview
 * 
 * Main container component for the Loan tab on the accounts page.
 * Orchestrates all loan sub-components and manages state.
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
                <Text variant="body" color="tertiary">Loading loans...</Text>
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
                {/* Portfolio Summary Header */}
                <Box mx="md" mt="md" mb="md" p="lg" style={[styles.summaryCard, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.card }]}>
                    <Box row justify="space-between" align="center" mb="md">
                        <Box>
                            <Text variant="caption" color="tertiary">Total Debt</Text>
                            <Text variant="heading" weight="bold" color="textHeading">
                                PKR {Math.round(portfolioSummary.totalDebt).toLocaleString()}
                            </Text>
                        </Box>
                        <TouchableOpacity
                            onPress={() => setShowAddSheet(true)}
                            activeOpacity={0.8}
                            style={[styles.addBtn, { backgroundColor: theme.colors.loanAccent }]}
                        >
                            <Ionicons name="add" size={20} color="#FFFFFF" />
                        </TouchableOpacity>
                    </Box>

                    <Box row style={{ gap: 16 }}>
                        <Box flex={1}>
                            <Text variant="caption" color="tertiary">Monthly EMI</Text>
                            <Text variant="body" weight="bold" color="textHeading">
                                PKR {Math.round(portfolioSummary.totalMonthlyEMI).toLocaleString()}
                            </Text>
                        </Box>
                        <Box flex={1}>
                            <Text variant="caption" color="tertiary">Interest/mo</Text>
                            <Text variant="body" weight="bold" style={{ color: theme.colors.loanInterest }}>
                                PKR {Math.round(portfolioSummary.interestThisMonth).toLocaleString()}
                            </Text>
                        </Box>
                        <Box flex={1}>
                            <Text variant="caption" color="tertiary">Loans</Text>
                            <Text variant="body" weight="bold" color="textHeading">
                                {portfolioSummary.loansCount}
                            </Text>
                        </Box>
                    </Box>

                    {/* Next Due */}
                    {portfolioSummary.nextDueLoanName && (
                        <Box
                            row
                            align="center"
                            mt="md"
                            p="sm"
                            style={[styles.nextDueBanner, { backgroundColor: theme.colors.loanWarning + '15', borderRadius: theme.radii.input }]}
                        >
                            <Text style={{ fontSize: 14 }}>⏰</Text>
                            <Text variant="caption" weight="semibold" ml="xs" style={{ color: theme.colors.loanWarning }}>
                                Next: {portfolioSummary.nextDueLoanName} — PKR {Math.round(portfolioSummary.nextDueAmount).toLocaleString()}
                                {portfolioSummary.nextDueDate && (
                                    ` on ${new Date(portfolioSummary.nextDueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
                                )}
                            </Text>
                        </Box>
                    )}
                </Box>

                {/* Strategy Toggle (only if 2+ loans) */}
                {strategyPlan && (
                    <StrategyToggle
                        loans={loans}
                        strategyPlan={strategyPlan}
                        onStrategyChange={handleStrategyChange}
                    />
                )}

                {/* Payoff Chart */}
                <PayoffChart loans={loans} />

                {/* Loan Cards */}
                <Box mb="md">
                    <Box row justify="space-between" align="center" mx="md" mb="sm">
                        <Text variant="caption" weight="bold" color="tertiary">
                            YOUR LOANS
                        </Text>
                    </Box>
                    {loans.map((loan) => (
                        <LoanCard
                            key={loan.id}
                            loan={loan}
                            onPress={handleLoanPress}
                            isTarget={loan.id === targetLoanId}
                        />
                    ))}
                </Box>

                <Box height={60} />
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
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    addBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    nextDueBanner: {},
});
