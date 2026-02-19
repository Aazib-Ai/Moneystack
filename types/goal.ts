/**
 * Goal Type Definitions
 * 
 * Core data models for the goals tracking system.
 * Supports Savings Goals (virtual envelopes) and Debt Payoff Goals.
 * Designed for offline-first with Convex sync support.
 * Follows the same patterns as loan.ts and asset.ts.
 */

export type GoalSyncStatus = 'synced' | 'pending' | 'failed';

export type GoalType = 'savings' | 'debt';

export type GoalStatus = 'active' | 'completed' | 'archived' | 'cancelled';

export type PacingStatus = 'ahead' | 'on_track' | 'behind';

export type FundingSourceType = 'account' | 'loan';

/**
 * Core Goal Model
 * 
 * Represents a single financial goal with all metadata.
 * Progress is derived from funding source data, never manually entered.
 */
export interface Goal {
    // Core identifiers
    id: string;                              // UUID for local-first
    convexId?: string;                       // Convex _id after sync

    // Goal data
    type: GoalType;                          // savings or debt
    name: string;                            // Display name (e.g., "New Laptop")
    targetAmount: number;                    // Amount to reach
    targetDate?: number;                     // Optional deadline timestamp
    currency: string;                        // ISO 4217 (default: "PKR")
    fundingSourceType: FundingSourceType;     // account or loan
    fundingSourceId: string;                 // References Account or Loan id
    status: GoalStatus;                      // Current goal status
    icon: string;                            // Emoji icon (e.g., "🎯")

    // Timestamps
    createdAt: number;
    updatedAt: number;

    // Sync metadata
    syncStatus: GoalSyncStatus;
    lastSyncedAt?: number;
    deletedAt?: number | null;
}

/**
 * Virtual Envelope Allocation
 * 
 * Represents how much of an account's balance is reserved for a savings goal.
 * Allocations are intent — effective amounts are computed at runtime.
 */
export interface GoalAllocation {
    // Core identifiers
    id: string;                              // UUID for local-first
    convexId?: string;                       // Convex _id after sync

    // Allocation data
    goalId: string;                          // References Goal id (must be savings type)
    accountId: string;                       // Funding source account
    allocatedAmount: number;                 // How much of this account is reserved

    // Timestamps
    createdAt: number;
    updatedAt: number;

    // Sync metadata
    syncStatus: GoalSyncStatus;
    lastSyncedAt?: number;
    deletedAt?: number | null;
}

/**
 * Goal with computed progress data for UI display
 */
export interface GoalWithProgress extends Goal {
    fundedAmount: number;                    // Derived from allocation or loan balance
    progressPercent: number;                 // 0–100
    pacingStatus: PacingStatus;              // ahead, on_track, or behind
    requiredMonthly: number;                 // Amount needed per month to hit target
    remainingAmount: number;                 // targetAmount - fundedAmount
    remainingMonths: number;                 // Months until targetDate (0 if no date)
    fundingSourceName: string;               // Display name of linked account/loan
    allocationAmount?: number;               // For savings: current allocation intent
}

/**
 * Summary for the Goals overview / Next Action strip
 */
export interface GoalsSummary {
    totalGoals: number;
    totalTargetAmount: number;
    totalFundedAmount: number;
    savingsGoalsCount: number;
    debtGoalsCount: number;
    monthlyRequired: number;                 // Aggregate required this month
}

/**
 * Input type for creating a new goal
 */
export interface CreateGoalInput {
    name: string;
    type: GoalType;
    targetAmount: number;
    targetDate?: number;                     // Optional deadline timestamp
    fundingSourceType: FundingSourceType;
    fundingSourceId: string;
    currency?: string;                       // Defaults to "PKR"
    icon?: string;                           // Defaults to "🎯"
    initialAllocation?: number;              // For savings: initial amount to allocate
}

/**
 * Input type for updating an existing goal
 */
export interface UpdateGoalInput {
    name?: string;
    targetAmount?: number;
    targetDate?: number | null;              // null to remove deadline
    icon?: string;
    status?: GoalStatus;
}
