/**
 * Loan Calculations Engine
 * 
 * Pure functions for EMI calculation, amortization schedule generation,
 * what-if simulation, and strategy ordering. No side effects — easily testable.
 */

import {
    AmortizationRow,
    Loan,
    LoanPayment,
    LoanWithSummary,
    PortfolioSummary,
    StrategyMode,
    WhatIfResult,
} from '@/types/loan';

/**
 * Calculate EMI (Equated Monthly Installment) for an amortizing loan.
 * 
 * Formula: EMI = P × r × (1+r)^n / ((1+r)^n − 1)
 * Edge case: 0% APR → EMI = P / n
 */
export function calculateEMI(principal: number, annualRate: number, termMonths: number): number {
    if (termMonths <= 0) return 0;
    if (principal <= 0) return 0;

    // 0% interest edge case
    if (annualRate === 0) {
        return Math.round((principal / termMonths) * 100) / 100;
    }

    const monthlyRate = annualRate / 100 / 12;
    const factor = Math.pow(1 + monthlyRate, termMonths);
    const emi = (principal * monthlyRate * factor) / (factor - 1);

    // Round to 2 decimal places
    return Math.round(emi * 100) / 100;
}

/**
 * Calculates how many months remain to pay off a loan from the current balance.
 * Uses the standard amortization formula solved for n:
 * n = -log(1 - (r * P) / A) / log(1 + r)
 * where r = monthly interest rate, P = principal, A = monthly payment (EMI)
 */
export const calculateRemainingTerm = (
    balance: number,
    annualInterestRate: number,
    monthlyEmi: number
): number => {
    if (annualInterestRate <= 0) {
        return Math.ceil(balance / monthlyEmi);
    }

    const monthlyRate = annualInterestRate / 100 / 12;

    // Check if the EMI is enough to cover the interest
    if (monthlyEmi <= balance * monthlyRate) {
        return Infinity; // Loan will never be paid off (or >999 essentially)
    }

    const value = 1 - (balance * monthlyRate) / monthlyEmi;
    const months = -Math.log(value) / Math.log(1 + monthlyRate);

    return Math.ceil(months);
};

/**
 * Generate a full amortization schedule for a loan.
 * If actual payments are provided, the schedule adjusts forward from them.
 */
export function generateSchedule(
    loan: Loan,
    payments: LoanPayment[] = []
): AmortizationRow[] {
    const schedule: AmortizationRow[] = [];
    const monthlyRate = loan.interestRate / 100 / 12;
    let balance = loan.principal;
    const startDate = new Date(loan.startDate);

    const activePayments = [...payments]
        .filter(p => !p.deletedAt)
        .sort((a, b) => a.date - b.date);

    for (let month = 1; month <= loan.termMonths && balance > 0.01; month++) {
        const paymentDate = new Date(startDate);
        paymentDate.setMonth(paymentDate.getMonth() + month);

        const interestAccrued = balance * monthlyRate;
        const paymentsThisMonth = activePayments.filter(p => {
            const pDate = new Date(p.date);
            return pDate.getMonth() === paymentDate.getMonth() &&
                pDate.getFullYear() === paymentDate.getFullYear();
        });

        const actualPaymentTotal = paymentsThisMonth.reduce((sum, p) => sum + p.amount, 0);
        const hasActualPayment = actualPaymentTotal > 0;

        let payment = hasActualPayment ? actualPaymentTotal : loan.emi;
        let principalPaid = payment - interestAccrued;
        let isPaid = hasActualPayment;
        let isExtra = paymentsThisMonth.some(p => p.isExtra);

        // Handle final payment (don't overpay)
        if (principalPaid > balance) {
            principalPaid = balance;
            payment = principalPaid + interestAccrued;
        }

        const endingBalance = Math.max(0, balance - principalPaid);

        schedule.push({
            month,
            date: paymentDate.getTime(),
            beginningBalance: Math.round(balance * 100) / 100,
            payment: Math.round(payment * 100) / 100,
            interestPortion: Math.round(interestAccrued * 100) / 100,
            principalPortion: Math.round(principalPaid * 100) / 100,
            endingBalance: Math.round(endingBalance * 100) / 100,
            isPaid,
            isExtra,
        });

        balance = endingBalance;
    }

    return schedule;
}

/**
 * Calculate the impact of extra payments on a loan.
 */
export function calculateExtraPaymentImpact(
    loan: Loan,
    extraMonthly: number = 0,
    extraYearly: number = 0,
    oneTimeExtra: number = 0,
    oneTimeDate?: number
): WhatIfResult {
    const monthlyRate = loan.interestRate / 100 / 12;

    // Original schedule (no extras)
    const originalSchedule = generateSchedule(loan);
    const originalPayoffDate = originalSchedule.length > 0
        ? originalSchedule[originalSchedule.length - 1].date
        : loan.startDate;
    const originalTotalInterest = originalSchedule.reduce(
        (sum, row) => sum + row.interestPortion, 0
    );

    // New schedule with extras
    let balance = loan.principal;
    let newTotalInterest = 0;
    let newMonths = 0;
    const startDate = new Date(loan.startDate);
    let oneTimeApplied = false;

    for (let month = 1; month <= loan.termMonths * 2 && balance > 0.01; month++) {
        const paymentDate = new Date(startDate);
        paymentDate.setMonth(paymentDate.getMonth() + month);

        const interest = balance * monthlyRate;
        newTotalInterest += interest;

        let totalPayment = loan.emi + extraMonthly;

        // Apply yearly extra (e.g., on month 12, 24, etc.)
        if (extraYearly > 0 && month % 12 === 0) {
            totalPayment += extraYearly;
        }

        // Apply one-time extra
        if (!oneTimeApplied && oneTimeExtra > 0) {
            if (!oneTimeDate || paymentDate.getTime() >= oneTimeDate) {
                totalPayment += oneTimeExtra;
                oneTimeApplied = true;
            }
        }

        const principal = totalPayment - interest;
        balance = Math.max(0, balance - principal);
        newMonths = month;

        if (balance <= 0.01) break;
    }

    const newPayoffDate = new Date(startDate);
    newPayoffDate.setMonth(newPayoffDate.getMonth() + newMonths);

    return {
        originalPayoffDate,
        newPayoffDate: newPayoffDate.getTime(),
        interestSaved: Math.round((originalTotalInterest - newTotalInterest) * 100) / 100,
        timeSavedMonths: originalSchedule.length - newMonths,
        newTotalInterest: Math.round(newTotalInterest * 100) / 100,
        originalTotalInterest: Math.round(originalTotalInterest * 100) / 100,
    };
}

/**
 * Sort loans by balance ascending (Snowball strategy: smallest first)
 */
export function getSnowballOrder(loans: LoanWithSummary[]): LoanWithSummary[] {
    return [...loans].sort((a, b) => a.remainingBalance - b.remainingBalance);
}

/**
 * Sort loans by interest rate descending (Avalanche strategy: highest rate first)
 */
export function getAvalancheOrder(loans: LoanWithSummary[]): LoanWithSummary[] {
    return [...loans].sort((a, b) => b.interestRate - a.interestRate);
}

/**
 * Get strategy-ordered loans with target loan identified.
 */
export function getStrategyOrder(
    loans: LoanWithSummary[],
    strategy: StrategyMode
): LoanWithSummary[] {
    if (strategy === 'snowball') return getSnowballOrder(loans);
    return getAvalancheOrder(loans);
}

/**
 * Generate a monthly payment plan based on strategy.
 * Returns which loan gets the extra payment and why.
 */
export function generateStrategyPlan(
    loans: LoanWithSummary[],
    strategy: StrategyMode,
    extraBudget: number
): {
    targetLoan: LoanWithSummary | null;
    reason: string;
    monthlyPlan: Array<{ loanId: string; loanName: string; payment: number; isTarget: boolean }>;
} {
    const activeLoans = loans.filter(l => l.remainingBalance > 0);
    if (activeLoans.length === 0) {
        return { targetLoan: null, reason: 'All loans are paid off', monthlyPlan: [] };
    }

    const orderedLoans = getStrategyOrder(activeLoans, strategy);
    const targetLoan = orderedLoans[0];

    const reason = strategy === 'snowball'
        ? `Smallest balance → quickest close (${targetLoan.name}: ${targetLoan.remainingBalance.toLocaleString()})`
        : `Highest APR → maximum interest savings (${targetLoan.name}: ${targetLoan.interestRate}%)`;

    const monthlyPlan = orderedLoans.map(loan => ({
        loanId: loan.id,
        loanName: loan.name,
        payment: loan.id === targetLoan.id
            ? loan.emi + extraBudget
            : loan.emi,
        isTarget: loan.id === targetLoan.id,
    }));

    return { targetLoan, reason, monthlyPlan };
}

/**
 * Calculate portfolio summary from loans and payments.
 */
export function calculatePortfolioSummary(
    loans: LoanWithSummary[]
): PortfolioSummary {
    const activeLoans = loans.filter(l => l.remainingBalance > 0);

    if (activeLoans.length === 0) {
        return {
            totalDebt: 0,
            totalMonthlyEMI: 0,
            nextDueAmount: 0,
            interestThisMonth: 0,
            loansCount: 0,
        };
    }

    const totalDebt = activeLoans.reduce((sum, l) => sum + l.remainingBalance, 0);
    const totalMonthlyEMI = activeLoans.reduce((sum, l) => sum + l.emi, 0);

    // Find nearest due date
    const withDueDates = activeLoans.filter(l => l.nextDueDate);
    withDueDates.sort((a, b) => (a.nextDueDate || 0) - (b.nextDueDate || 0));
    const nextDueLoan = withDueDates[0];

    // Estimate interest this month
    const interestThisMonth = activeLoans.reduce((sum, l) => {
        const monthlyRate = l.interestRate / 100 / 12;
        return sum + (l.remainingBalance * monthlyRate);
    }, 0);

    return {
        totalDebt: Math.round(totalDebt * 100) / 100,
        totalMonthlyEMI: Math.round(totalMonthlyEMI * 100) / 100,
        nextDueAmount: nextDueLoan ? nextDueLoan.emi : 0,
        nextDueDate: nextDueLoan?.nextDueDate,
        nextDueLoanName: nextDueLoan?.name,
        interestThisMonth: Math.round(interestThisMonth * 100) / 100,
        loansCount: activeLoans.length,
    };
}

/**
 * Compute LoanWithSummary from a raw Loan and its payments.
 */
export function computeLoanSummary(
    loan: Loan,
    payments: LoanPayment[]
): LoanWithSummary {
    const activePayments = payments.filter(p => !p.deletedAt);
    const schedule = generateSchedule(loan, activePayments);

    const totalPaid = activePayments.reduce((sum, p) => sum + p.amount, 0);
    const totalInterestPaid = activePayments.reduce(
        (sum, p) => sum + (p.interestPortion || 0), 0
    );
    const totalPrincipalPaid = activePayments.reduce(
        (sum, p) => sum + (p.principalPortion || 0), 0
    );

    // Remaining balance from schedule or computation
    const remainingBalance = Math.max(0, loan.principal - totalPrincipalPaid);
    const progressPercent = loan.principal > 0
        ? Math.min(100, Math.round((totalPrincipalPaid / loan.principal) * 100))
        : 0;

    // Total lifetime interest from original schedule
    const totalInterest = schedule.reduce((sum, row) => sum + row.interestPortion, 0);

    // Payoff date
    const lastRow = schedule[schedule.length - 1];
    const payoffDate = lastRow ? lastRow.date : loan.startDate;

    // Next due date (first unpaid row in schedule)
    const now = Date.now();
    const nextUnpaid = schedule.find(row => !row.isPaid && row.date >= now);

    return {
        ...loan,
        remainingBalance: Math.round(remainingBalance * 100) / 100,
        totalPaid: Math.round(totalPaid * 100) / 100,
        totalInterestPaid: Math.round(totalInterestPaid * 100) / 100,
        totalPrincipalPaid: Math.round(totalPrincipalPaid * 100) / 100,
        progressPercent,
        nextDueDate: nextUnpaid?.date,
        payoffDate,
        totalInterest: Math.round(totalInterest * 100) / 100,
        paymentsCount: activePayments.length,
    };
}
