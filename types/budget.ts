/**
 * Budget System Type Definitions
 * 
 * Core data models for the category-driven budgeting system,
 * including global config, periods, category settings, and bills.
 * Designed for offline-first with Convex sync support.
 */

export type BudgetSyncStatus = 'synced' | 'pending' | 'failed';

export type BudgetPeriodType = 'monthly' | 'weekly' | 'custom';

export type CategoryBudgetMode = 'off' | 'fixed' | 'percent_of_income' | 'bill_based';

export type CategoryBudgetPriority = 'normal' | 'problem_category';

export type BillRecurrence = 'monthly' | 'weekly' | 'yearly' | 'custom';

/**
 * Global Budget Configuration
 */
export interface BudgetConfig {
    id: string;                          // UUID for local-first
    convexId?: string;                   // Convex _id after sync
    userId?: string;

    defaultPeriodType: BudgetPeriodType;
    periodStartDay?: number;             // 1-31, e.g., salary day

    needTargetPercent: number;           // Default 50
    wantTargetPercent: number;           // Default 30
    excludeTargetPercent: number;        // Computed as 100 - need - want

    currency: string;

    createdAt: number;
    updatedAt: number;

    syncStatus: BudgetSyncStatus;
    lastSyncedAt?: number;
    deletedAt?: number | null;
}

/**
 * A specific time period for budgeting (e.g., "February 2026")
 */
export interface BudgetPeriod {
    id: string;
    convexId?: string;
    userId?: string;

    startDate: number;                   // Timestamp
    endDate: number;                     // Timestamp
    type: BudgetPeriodType;
    displayLabel: string;                // e.g., "Feb 2026"

    manualIncomeOverride?: number;       // User-provided baseline for this period only

    createdAt: number;
    updatedAt: number;

    syncStatus: BudgetSyncStatus;
    lastSyncedAt?: number;
    deletedAt?: number | null;
}

/**
 * Per-category configuration for budgeting logic
 */
export interface CategoryBudgetSetting {
    id: string;
    convexId?: string;
    userId?: string;
    categoryId: string;                  // Links to Category.id

    mode: CategoryBudgetMode;
    fixedAmount?: number;                // Used if mode === 'fixed'
    percentOfIncome?: number;            // Used if mode === 'percent_of_income'

    includeBillsInBudget: boolean;
    rolloverEnabled: boolean;
    priority: CategoryBudgetPriority;

    createdAt: number;
    updatedAt: number;

    syncStatus: BudgetSyncStatus;
    lastSyncedAt?: number;
    deletedAt?: number | null;
}

/**
 * Fixed obligations, either manual or system-generated
 */
export interface Bill {
    id: string;
    convexId?: string;
    userId?: string;
    categoryId: string;                  // Links to Category.id

    name: string;                        // e.g., "Rent", "Netflix"
    amount: number;
    recurrence: BillRecurrence;
    periodAnchorDate: number;            // Next due date timestamp

    isSystemLocked: boolean;             // True for Loan EMIs or Goal contributions
    linkedLoanId?: string;               // Reference to Loan.id
    linkedGoalId?: string;               // Reference to Goal.id

    isActive: boolean;

    createdAt: number;
    updatedAt: number;

    syncStatus: BudgetSyncStatus;
    lastSyncedAt?: number;
    deletedAt?: number | null;
}

/**
 * Computed state for a category within a specific period.
 * Not stored in the database, computed on the fly for UI.
 */
export interface CategoryBudgetPeriodState {
    periodId: string;
    categoryId: string;

    budgetedAmount: number;              // The base envelope for this period
    rolledOverAmount: number;            // From previous period
    effectiveBudget: number;             // budgetedAmount + rolledOverAmount

    actualSpend: number;                 // Computed from transactions
    status: 'under' | 'approaching' | 'over';
}

/**
 * Computed summary for a specific period.
 */
export interface BudgetPeriodSnapshot {
    periodId: string;

    totalIncome: number;                 // Baseline income for the period

    totalBudgetedNeeds: number;          // Target budget (50%)
    totalBudgetedWants: number;          // Target budget (30%)
    totalBudgetedExclude: number;        // Target budget (20%)

    totalActualNeeds: number;            // Actual spend
    totalActualWants: number;            // Actual spend
    totalActualExclude: number;          // Actual spend
}
