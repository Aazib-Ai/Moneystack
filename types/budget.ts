/**
 * Budget Type Definitions
 * 
 * Core data models for the budget system.
 * Supports category-driven budgeting with strict caps,
 * 50/30/20 guidance, bills, and rollover.
 */

// ─── Enums & Literal Types ──────────────────────────────────────

export type BudgetPeriodType = 'monthly' | 'weekly' | 'custom';

export type CategoryBudgetMode = 'off' | 'fixed' | 'percent_of_income' | 'bill_based';

export type CategoryBudgetPriority = 'normal' | 'problem_category';

export type BudgetStatusLevel = 'under' | 'approaching' | 'over';

export type BillRecurrence = 'monthly' | 'weekly' | 'yearly' | 'custom';

export type BillPaymentStatus = 'upcoming' | 'paid' | 'overdue';

export type SuggestionStatus = 'pending' | 'accepted' | 'rejected';

// ─── Core Models ────────────────────────────────────────────────

/**
 * BudgetConfig
 * 
 * Global user-level budget preferences.
 * Single record per user.
 */
export interface BudgetConfig {
    id: string;
    userId: string;
    defaultPeriodType: BudgetPeriodType;
    periodStartDay: number; // 1–31 (e.g., salary date for monthly)
    needTargetPercent: number; // default 50
    wantTargetPercent: number; // default 30
    excludeTargetPercent: number; // computed as 100 − need − want
    currency: string;
    createdAt: number;
    updatedAt: number;
}

/**
 * BudgetPeriod
 * 
 * Represents a single budgeting time window.
 */
export interface BudgetPeriod {
    id: string;
    userId: string;
    startDate: number; // timestamp
    endDate: number; // timestamp
    type: BudgetPeriodType;
    displayLabel: string; // e.g., "Feb 2026", "Week of Feb 3–9"
    manualIncomeOverride?: number; // user-provided income for this period
    createdAt: number;
    updatedAt: number;
}

/**
 * CategoryBudgetSetting
 * 
 * Per-category budget configuration, independent of specific period.
 */
export interface CategoryBudgetSetting {
    id: string;
    userId: string;
    categoryId: string;
    mode: CategoryBudgetMode;
    fixedAmount?: number; // for mode = 'fixed'
    percentOfIncome?: number; // for mode = 'percent_of_income'
    includeBillsInBudget: boolean;
    rolloverEnabled: boolean;
    priority: CategoryBudgetPriority;
    createdAt: number;
    updatedAt: number;
}

/**
 * Bill
 * 
 * Explicit, user-managed fixed obligations plus
 * system-generated EMI and goal bills.
 */
export interface Bill {
    id: string;
    userId: string;
    categoryId: string;
    name: string; // e.g., "Rent", "Internet", "Netflix"
    amount: number;
    recurrence: BillRecurrence;
    periodAnchorDate: number; // next due date
    isSystemLocked: boolean; // true for EMI/goal bills
    linkedLoanId?: string;
    linkedGoalId?: string;
    isActive: boolean;
    paidTransactionId?: string; // matched transaction for current period
    createdAt: number;
    updatedAt: number;
    deletedAt?: number | null;
}

/**
 * CategoryBudgetPeriodState
 * 
 * Per-category realized state within a BudgetPeriod.
 * Actual spend is computed on-demand from transactions.
 */
export interface CategoryBudgetPeriodState {
    id: string;
    periodId: string;
    categoryId: string;
    budgetedAmount: number;
    rolledOverAmount: number; // from previous period
    effectiveBudget: number; // budgetedAmount + rolledOverAmount
    status: BudgetStatusLevel;
    suggestedChangeNextPeriod?: number;
}

/**
 * BudgetSuggestionCandidate
 * 
 * Light recurring bill detection hint.
 */
export interface BudgetSuggestionCandidate {
    id: string;
    userId: string;
    categoryId: string;
    sampleTransactionId: string;
    suggestedName: string;
    suggestedAmount: number;
    confidence: number; // 0–1
    status: SuggestionStatus;
}

// ─── Input Types ────────────────────────────────────────────────

export interface CreateBillInput {
    categoryId: string;
    name: string;
    amount: number;
    recurrence: BillRecurrence;
    periodAnchorDate: number;
    linkedLoanId?: string;
    linkedGoalId?: string;
    isSystemLocked?: boolean;
}

export interface UpdateBillInput {
    name?: string;
    amount?: number;
    recurrence?: BillRecurrence;
    periodAnchorDate?: number;
    isActive?: boolean;
}

export interface UpdateCategoryBudgetInput {
    categoryId: string;
    mode: CategoryBudgetMode;
    fixedAmount?: number;
    percentOfIncome?: number;
    includeBillsInBudget?: boolean;
    rolloverEnabled?: boolean;
    priority?: CategoryBudgetPriority;
}

export interface UpdateBudgetConfigInput {
    defaultPeriodType?: BudgetPeriodType;
    periodStartDay?: number;
    needTargetPercent?: number;
    wantTargetPercent?: number;
    currency?: string;
}

// ─── Computed / View Types ──────────────────────────────────────

/**
 * CategoryBudgetSummary
 * 
 * Computed view combining settings + actual spend for display.
 */
export interface CategoryBudgetSummary {
    categoryId: string;
    categoryName: string;
    categoryIcon: string;
    categoryColor: string;
    budgetRule: 'need' | 'want' | 'exclude';
    mode: CategoryBudgetMode;
    budgetedAmount: number;
    rolledOverAmount: number;
    effectiveBudget: number;
    actualSpent: number; // computed from transactions
    remainingAmount: number;
    percentUsed: number;
    status: BudgetStatusLevel;
    rolloverEnabled: boolean;
    priority: CategoryBudgetPriority;
    billsTotal: number;
}

/**
 * BudgetOverviewData
 * 
 * Full budget overview for the current period.
 */
export interface BudgetOverviewData {
    period: BudgetPeriod;
    config: BudgetConfig;
    incomeBaseline: number;

    // 50/30/20 targets
    needTargetAmount: number;
    wantTargetAmount: number;
    excludeTargetAmount: number;

    // Actuals
    totalActualNeeds: number;
    totalActualWants: number;
    totalActualExclude: number;

    // Budget summaries by group
    needsSummaries: CategoryBudgetSummary[];
    wantsSummaries: CategoryBudgetSummary[];

    // Problem categories (wants with strict caps)
    problemCategories: CategoryBudgetSummary[];

    // Bills
    bills: Bill[];
    totalBillsAmount: number;
    billsPaid: number;
    billsUpcoming: number;
}
