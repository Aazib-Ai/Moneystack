/**
 * useLoanCalculations Hook
 * 
 * Pure calculation hook — takes loans and returns computed values.
 * No database calls, no side effects.
 */

import {
    calculateExtraPaymentImpact,
    calculatePortfolioSummary,
    generateSchedule,
    generateStrategyPlan,
    getStrategyOrder,
} from '@/services/loanCalculations';
import {
    AmortizationRow,
    LoanPayment,
    LoanWithSummary,
    PortfolioSummary,
    StrategyMode,
    WhatIfResult,
} from '@/types/loan';
import { useCallback, useMemo } from 'react';

export function useLoanCalculations(loans: LoanWithSummary[]) {
    /**
     * Portfolio summary (total debt, EMI, next due, interest this month)
     */
    const portfolioSummary: PortfolioSummary = useMemo(
        () => calculatePortfolioSummary(loans),
        [loans]
    );

    /**
     * Generate amortization schedule for a specific loan
     */
    const getSchedule = useCallback(
        (loan: LoanWithSummary, payments: LoanPayment[] = []): AmortizationRow[] => {
            return generateSchedule(loan, payments);
        },
        []
    );

    /**
     * Calculate what-if impact for a specific loan
     */
    const calculateWhatIf = useCallback(
        (
            loan: LoanWithSummary,
            extraMonthly?: number,
            extraYearly?: number,
            oneTimeExtra?: number,
            oneTimeDate?: number
        ): WhatIfResult => {
            return calculateExtraPaymentImpact(
                loan,
                extraMonthly,
                extraYearly,
                oneTimeExtra,
                oneTimeDate
            );
        },
        []
    );

    /**
     * Get strategy-ordered loans
     */
    const getOrderedLoans = useCallback(
        (strategy: StrategyMode): LoanWithSummary[] => {
            return getStrategyOrder(loans, strategy);
        },
        [loans]
    );

    /**
     * Get full strategy plan with target loan
     */
    const getMonthlyPlan = useCallback(
        (strategy: StrategyMode, extraBudget: number) => {
            return generateStrategyPlan(loans, strategy, extraBudget);
        },
        [loans]
    );

    return {
        portfolioSummary,
        getSchedule,
        calculateWhatIf,
        getOrderedLoans,
        getMonthlyPlan,
    };
}
