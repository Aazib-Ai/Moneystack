/**
 * Account Type Definitions
 * 
 * Core data models for the bank/account system.
 * Designed for offline-first with Convex sync support.
 */

export type AccountSyncStatus = 'synced' | 'pending' | 'failed';

/**
 * Core Account Model
 * 
 * Represents a bank account, wallet, or cash pocket.
 * Balance is computed from transactions, not stored.
 */
export interface Account {
    // Core identifiers
    id: string;                    // UUID for local-first
    convexId?: string;             // Convex _id after sync

    // Account data
    name: string;                  // Display name (e.g., "HBL", "JazzCash", "Cash")
    currency: string;              // ISO 4217 code (default: "PKR")
    icon: string;                  // Emoji string (e.g., "🏦")

    // Timestamps
    createdAt: number;
    updatedAt: number;

    // Sync metadata
    syncStatus: AccountSyncStatus;
    lastSyncedAt?: number;
    /**
     * Timestamp of deletion (if soft deleted)
     */
    deletedAt?: number | null;
}

/**
 * Account with computed balance
 * Used in UI to display balance alongside account info
 */
export interface AccountWithBalance extends Account {
    balance: number;               // Computed: SUM(income) - SUM(expense)
}

/**
 * Input type for creating a new account
 */
export interface CreateAccountInput {
    name: string;
    currency?: string;             // Optional, defaults to "PKR"
    icon?: string;                 // Optional, defaults to "🏦"
    initialBalance?: number;       // Optional, initial deposit
}

/**
 * Input type for updating an existing account
 */
export interface UpdateAccountInput {
    name?: string;
    currency?: string;
    icon?: string;
}
