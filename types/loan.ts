/**
 * Loan Type Definitions
 * 
 * Core data models for the loan tracking system.
 * Designed for offline-first with Convex sync support.
 */

export type LoanSyncStatus = 'synced' | 'pending' | 'failed';

export type LoanType = 'personal' | 'mortgage' | 'auto' | 'student' | 'credit_card' | 'bnpl' | 'other';

export type StrategyMode = 'snowball' | 'avalanche';

export type PaymentFrequency = 'monthly' | 'quarterly' | 'yearly';

export type InterestMethod = 'amortizing' | 'revolving';

/**
 * Core Loan Model
 * 
 * Represents a single loan with all terms and metadata.
 * EMI is auto-computed from principal, rate, and term.
 */
export interface Loan {
    // Core identifiers
    id: string;                          // UUID for local-first
    convexId?: string;                   // Convex _id after sync

    // Required fields (frictionless entry)
    principal: number;                   // Starting balance
    interestRate: number;                // Annual Percentage Rate (APR)
    termMonths: number;                  // Loan duration in months

    // Computed
    emi: number;                         // Equated Monthly Installment (derived)

    // Optional details
    name: string;                        // Display name (e.g., "Car Loan")
    startDate: number;                   // Timestamp, defaults to now
    loanType: LoanType;                  // Loan category
    lender?: string;                     // Bank/institution name
    dueDay?: number;                     // Day of month payment is due (1-31)
    paymentFrequency: PaymentFrequency;  // How often payments are made
    interestMethod: InterestMethod;      // How interest is calculated
    notes?: string;                      // User notes
    icon: string;                        // Emoji icon (e.g., "💰")
    color: string;                       // Palette key for icon background (e.g., "loanAccent")

    // Timestamps
    createdAt: number;
    updatedAt: number;

    // Sync metadata
    syncStatus: LoanSyncStatus;
    lastSyncedAt?: number;
    deletedAt?: number | null;
}

/**
 * Loan with computed summary data for UI display
 */
export interface LoanWithSummary extends Loan {
    remainingBalance: number;            // Principal left to pay
    totalPaid: number;                   // Total amount paid so far
    totalInterestPaid: number;           // Interest portion of total paid
    totalPrincipalPaid: number;          // Principal portion of total paid
    progressPercent: number;             // 0-100, how much is paid off
    nextDueDate?: number;                // Next payment due timestamp
    payoffDate: number;                  // Projected payoff timestamp
    totalInterest: number;               // Lifetime interest cost
    paymentsCount: number;               // Number of payments logged
}

/**
 * Single row in the amortization schedule
 */
export interface AmortizationRow {
    month: number;                       // 1-indexed month number
    date: number;                        // Timestamp for this payment
    beginningBalance: number;
    payment: number;                     // EMI or custom payment
    interestPortion: number;
    principalPortion: number;
    endingBalance: number;
    isPaid: boolean;                     // Whether this month has been paid
    isExtra: boolean;                    // Whether an extra payment was made
}

/**
 * Payment record for a loan
 */
export interface LoanPayment {
    // Core identifiers
    id: string;                          // UUID for local-first
    convexId?: string;                   // Convex _id after sync
    loanId: string;                      // Reference to loan.id

    // Payment data
    amount: number;
    date: number;                        // Timestamp
    principalPortion?: number;           // Auto-calculated or user-overridden
    interestPortion?: number;
    feePortion?: number;
    isExtra: boolean;                    // Extra/prepayment
    note?: string;

    // Timestamps
    createdAt: number;
    updatedAt: number;

    // Sync metadata
    syncStatus: LoanSyncStatus;
    lastSyncedAt?: number;
    deletedAt?: number | null;
}

/**
 * Portfolio-level strategy plan
 */
export interface StrategyPlan {
    id: string;
    strategyMode: StrategyMode;          // Snowball or Avalanche
    extraMonthly: number;                // Extra budget per month
    extraYearly: number;                 // Extra budget per year
    updatedAt: number;
}

/**
 * Output from the what-if simulator
 */
export interface WhatIfResult {
    originalPayoffDate: number;          // Without extra payments
    newPayoffDate: number;               // With extra payments
    originalRemainingMonths: number;     // Remaining months without extra payments
    interestSaved: number;               // Dollars saved
    timeSavedMonths: number;             // Months saved
    newTotalInterest: number;            // Total interest with extras
    originalTotalInterest: number;       // Total interest without extras
}

/**
 * Portfolio summary for overview screen
 */
export interface PortfolioSummary {
    totalDebt: number;                   // Sum of all remaining balances
    totalMonthlyEMI: number;             // Sum of all EMIs
    nextDueAmount: number;               // Nearest due payment amount
    nextDueDate?: number;                // Nearest due date timestamp
    nextDueLoanName?: string;            // Name of loan with nearest due
    interestThisMonth: number;           // Estimated interest for current month
    loansCount: number;                  // Total active loans
}

/**
 * Input type for creating a new loan (frictionless — only 3 required fields)
 */
export interface CreateLoanInput {
    principal: number;
    interestRate: number;
    termMonths: number;
    name?: string;
    startDate?: number;
    loanType?: LoanType;
    lender?: string;
    dueDay?: number;
    icon?: string;
    color?: string;                      // Palette key for icon background
    notes?: string;
    // "I already know my payment" mode
    knownEMI?: number;
}

/**
 * Input type for updating an existing loan
 */
export interface UpdateLoanInput {
    name?: string;
    principal?: number;
    interestRate?: number;
    termMonths?: number;
    loanType?: LoanType;
    lender?: string;
    dueDay?: number;
    icon?: string;
    color?: string;
    notes?: string;
}

/**
 * Input for logging a payment
 */
export interface LogPaymentInput {
    loanId: string;
    amount: number;
    date?: number;                       // Defaults to now
    isExtra?: boolean;
    note?: string;
    // Advanced: manual allocation override
    principalPortion?: number;
    interestPortion?: number;
}
