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
import { ScrollView, StyleSheet, TouchableOpacity, useWindowDimensions } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

import { calculateRemainingTerm } from '@/services/loanCalculations';
import AddLoanSheet from './AddLoanSheet';
import { DebtSparkline } from './DebtSparkline';
import EmptyLoanState from './EmptyLoanState';
import LoanCard from './LoanCard';
import LoanDetailSheet from './LoanDetailSheet';
import StrategyToggle from './StrategyToggle';

export default function LoanOverview() {
    const { theme } = useUnistyles();
    const { width: screenWidth } = useWindowDimensions();
    const sparklineWidth = screenWidth - (theme.spacing.md * 2) - (theme.spacing.lg * 2);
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
    const [projectionMonths, setProjectionMonths] = useState<number>(6);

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

    // Compute estimated freedom date — the latest payoff date across all active loans
    const estimatedFreedomDate = React.useMemo(() => {
        const activeLoans = loans.filter(l => l.remainingBalance > 0);
        if (activeLoans.length === 0) return null;

        let maxMonths = 0;
        for (const loan of activeLoans) {
            const rem = calculateRemainingTerm(loan.remainingBalance, loan.interestRate, loan.emi);
            if (isFinite(rem) && rem > maxMonths) maxMonths = rem;
        }

        if (maxMonths === 0) return null;

        const date = new Date();
        date.setMonth(date.getMonth() + maxMonths);
        return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }, [loans]);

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

    // Compute total lifetime interest across all active loans
    const totalLifetimeInterest = React.useMemo(() => {
        return loans
            .filter(l => l.remainingBalance > 0)
            .reduce((sum, l) => sum + l.totalInterest, 0);
    }, [loans]);

    // Generate realistic debt projection trend
    const { trendData, projectedEndDebt } = React.useMemo(() => {
        let currentDebt = portfolioSummary.totalDebt;
        if (currentDebt === 0) return { trendData: [0, 0], projectedEndDebt: 0 };

        const data = [currentDebt];
        let currentInterest = portfolioSummary.interestThisMonth;

        for (let i = 0; i < projectionMonths; i++) {
            const principalPaid = Math.max(0, portfolioSummary.totalMonthlyEMI - currentInterest);
            currentDebt = Math.max(0, currentDebt - principalPaid);
            data.push(currentDebt);
            currentInterest = currentInterest * 0.98; // roughly simulate amortizing interest drop
            if (currentDebt === 0) break;
        }

        if (data.length === 1) data.push(0);

        return {
            trendData: data,
            projectedEndDebt: data[data.length - 1]
        };
    }, [portfolioSummary, projectionMonths]);

    return (
        <>
            <ScrollView showsVerticalScrollIndicator={false}>

                {/* ── Debt Dashboard — Modern Light Card ── */}
                <Box
                    mx="md"
                    mt="md"
                    mb="xl"
                    p="lg"
                    bg="surface"
                    style={[styles.heroCard, { borderColor: theme.colors.border }]}
                >
                    {/* Headline row */}
                    <Box row justify="space-between" align="flex-start" mb="md">
                        <Box flex={1}>
                            <Text variant="caption" weight="bold" style={{ letterSpacing: 1.2, textTransform: 'uppercase', color: theme.colors.tertiary }}>
                                Total Debt
                            </Text>
                            <Text variant="display" weight="bold" color="textHeading" mt="xs">
                                PKR {Math.round(portfolioSummary.totalDebt).toLocaleString()}
                            </Text>
                            <Box row align="center" mt="xs">
                                <Box bg="primary" style={styles.indicator} />
                                <Text variant="caption" color="tertiary">
                                    {portfolioSummary.loansCount} active {portfolioSummary.loansCount === 1 ? 'loan' : 'loans'}
                                </Text>
                            </Box>
                        </Box>
                        <TouchableOpacity
                            onPress={() => setShowAddSheet(true)}
                            activeOpacity={0.8}
                            style={[styles.addBtn, { backgroundColor: theme.colors.primary }]}
                        >
                            <Ionicons name="add" size={24} color={theme.colors.textOnPrimary} />
                        </TouchableOpacity>
                    </Box>

                    {/* Projection Sparkline Trend */}
                    <Box mt="xs" mb="lg">
                        <Box row justify="space-between" align="center" mb="md">
                            <Text variant="subheading" weight="bold" color="textHeading">
                                Payoff Trajectory
                            </Text>

                            <Box row style={{ backgroundColor: theme.colors.border, borderRadius: 12, padding: 2 }}>
                                {[6, 12, 24].map((m) => (
                                    <TouchableOpacity
                                        key={m}
                                        onPress={() => setProjectionMonths(m)}
                                        style={{
                                            paddingHorizontal: 12,
                                            paddingVertical: 4,
                                            borderRadius: 10,
                                            backgroundColor: projectionMonths === m ? theme.colors.surface : 'transparent'
                                        }}
                                    >
                                        <Text
                                            variant="caption"
                                            weight="bold"
                                            style={{
                                                fontSize: 10,
                                                color: projectionMonths === m ? theme.colors.textHeading : theme.colors.tertiary
                                            }}
                                        >
                                            {m >= 12 ? `${m / 12}Y` : `${m}M`}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </Box>
                        </Box>

                        <Box align="center" mt="sm">
                            <DebtSparkline
                                data={trendData}
                                width={sparklineWidth}
                                height={90}
                                color={theme.colors.primary}
                                strokeWidth={3}
                            />
                        </Box>

                        {/* Chart Endpoints (Clean simple labeling) */}
                        <Box row justify="space-between" mt="sm">
                            <Box flex={1} />

                            {portfolioSummary.totalDebt > 0 && projectedEndDebt < portfolioSummary.totalDebt ? (
                                <Box align="flex-end">
                                    <Text variant="body" weight="bold" color="textHeading">
                                        PKR {Math.round(projectedEndDebt).toLocaleString()}
                                    </Text>
                                    <Text variant="caption" color="tertiary" style={{ marginTop: 2 }}>
                                        Est. balance after {projectionMonths >= 12 ? `${projectionMonths / 12} year${projectionMonths > 12 ? 's' : ''}` : `${projectionMonths} months`}
                                    </Text>
                                </Box>
                            ) : (
                                <Box align="flex-end">
                                    <Text variant="caption" color="tertiary">
                                        Steady balance
                                    </Text>
                                </Box>
                            )}
                        </Box>
                    </Box>

                    {/* Key Metrics Grid */}
                    <Box row style={{ borderTopWidth: 1, borderTopColor: theme.colors.border, paddingTop: 16 }}>
                        <Box flex={1} align="center">
                            <Text variant="caption" color="tertiary" mb="xs">Monthly EMI</Text>
                            <Text variant="subheading" weight="bold" color="textHeading">
                                PKR {Math.round(portfolioSummary.totalMonthlyEMI).toLocaleString()}
                            </Text>
                        </Box>
                        <Box style={{ width: 1, height: '100%', backgroundColor: theme.colors.border }} />
                        <Box flex={1} align="center">
                            <Text variant="caption" color="tertiary" mb="xs">Interest / Mo</Text>
                            <Text variant="subheading" weight="bold" color="textHeading">
                                PKR {Math.round(portfolioSummary.interestThisMonth).toLocaleString()}
                            </Text>
                        </Box>
                        <Box style={{ width: 1, height: '100%', backgroundColor: theme.colors.border }} />
                        <Box flex={1} align="center">
                            <Text variant="caption" color="tertiary" mb="xs">Freedom Date</Text>
                            <Text variant="subheading" weight="bold" color="textHeading">
                                {estimatedFreedomDate ?? '—'}
                            </Text>
                        </Box>
                    </Box>
                </Box>


                {/* ── Payoff Strategy & Progress ── */}
                <Box
                    mx="md"
                    mb="xl"
                    p="lg"
                    bg="surface"
                    style={[styles.heroCard, { borderColor: theme.colors.border }]}
                >
                    {strategyPlan && (
                        <StrategyToggle
                            loans={loans}
                            strategyPlan={strategyPlan}
                            onStrategyChange={handleStrategyChange}
                        />
                    )}
                </Box>

                {/* Loan Cards */}
                <Box mb="md">
                    <Box row justify="space-between" align="center" mx="lg" mb="sm">
                        <Text variant="subheading" weight="bold" color="textHeading">
                            Your Debt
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
    heroCard: {
        borderRadius: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'transparent', // Will be set in inline style if theme is needed, or just remove shadow
    },
    indicator: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 6,
    },
    addBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
});

