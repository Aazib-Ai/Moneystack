/**
 * Transaction Type Definitions
 * 
 * Core data models for the transaction system.
 * Designed for offline-first with future LLM integration support.
 */

export type TransactionType = 'income' | 'expense';

export type SyncStatus = 'synced' | 'pending' | 'failed';

export type TransactionSource = 'manual' | 'llm' | 'import';

/**
 * Core Transaction Model
 * 
 * Rich data structure supporting:
 * - Offline-first sync
 * - Multi-currency
 * - Future LLM features (merchant detection, auto-categorization)
 */
export interface Transaction {
    // Core identifiers
    id: string;                    // UUID for local-first
    convexId?: string;             // Convex _id after sync

    // Transaction data
    type: TransactionType;
    amount: number;                // Always positive, type determines sign
    currency: string;              // ISO 4217 code (e.g., "PKR", "USD")
    note?: string;                 // User description
    categoryId?: string;           // link to categories
    accountId?: string;            // link to accounts
    date: number;                  // Unix timestamp

    // Timestamps
    createdAt: number;
    updatedAt: number;

    // Sync metadata
    syncStatus: SyncStatus;
    lastSyncedAt?: number;
    /**
     * Timestamp of deletion (if soft deleted)
     */
    deletedAt?: number | null;

    // Future LLM fields (nullable for now)
    merchant?: string;             // Auto-detected merchant name
    location?: string;             // GPS or manual location
    tags?: string[];               // User or AI-generated tags
    confidence?: number;           // LLM confidence score (0-1)
    source?: TransactionSource;    // How transaction was created
}

/**
 * Input type for creating a new transaction
 */
export interface CreateTransactionInput {
    type: TransactionType;
    amount: number;
    currency?: string;             // Optional, defaults to user's default currency
    note?: string;
    date?: number;                 // Optional, defaults to now
    categoryId?: string;
    accountId: string;             // Required
}

/**
 * Input type for updating an existing transaction
 */
export interface UpdateTransactionInput {
    type?: TransactionType;
    amount?: number;
    currency?: string;
    note?: string;
    date?: number;
    categoryId?: string;
    accountId?: string;
}

/**
 * Filter options for querying transactions
 */
export interface TransactionFilters {
    type?: TransactionType;
    startDate?: number;
    endDate?: number;
    categoryId?: string;
    accountId?: string;
    searchQuery?: string;          // Search in note, merchant
    limit?: number;                // Pagination limit
    offset?: number;               // Pagination offset
}
