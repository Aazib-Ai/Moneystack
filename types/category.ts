/**
 * Category Type Definitions
 * 
 * Core data models for the category system.
 * Designed for offline-first with Convex sync support.
 */

export type CategoryType = 'income' | 'expense';

export type BudgetRule = 'need' | 'want' | 'exclude';

export type CategorySyncStatus = 'synced' | 'pending' | 'failed';

/**
 * Core Category Model
 * 
 * Rich data structure supporting:
 * - Offline-first sync
 * - 50/30/20 budgeting classification
 * - Money Dial (conscious spending) tracking
 * - Visual customization (icon + color)
 */
export interface Category {
    // Core identifiers
    id: string;                    // UUID for local-first
    convexId?: string;             // Convex _id after sync
    userId?: string;               // Owner (optional for local queries)

    // Category data
    name: string;                  // Display name (e.g., "Dining Out")
    type: CategoryType;            // Income or Expense
    icon: string;                  // Emoji string (e.g., "🍔")
    color: string;                 // Palette key (e.g., "categoryPink")

    // Budgeting & Analytics
    budgetRule: BudgetRule;        // 50/30/20 classification
    isMoneyDial: boolean;          // Default "Heart" state for new transactions

    // UI & Organization
    isVisible: boolean;            // Soft hide (false = hidden from pickers)
    isDefault: boolean;            // System-seeded category
    sortOrder: number;             // Manual ordering

    // Timestamps
    createdAt: number;
    updatedAt: number;

    // Sync metadata
    syncStatus: CategorySyncStatus;
    lastSyncedAt?: number;
    /**
     * Timestamp of deletion (if soft deleted)
     */
    deletedAt?: number | null;
}

/**
 * Input type for creating a new category
 */
export interface CreateCategoryInput {
    name: string;
    type: CategoryType;
    icon?: string;                 // Optional, defaults to "📦"
    color?: string;                // Optional, defaults to "categoryGrey"
    budgetRule?: BudgetRule;       // Optional, defaults to "want"
    isMoneyDial?: boolean;         // Optional, defaults to false
    sortOrder?: number;            // Optional, auto-assigned
}

/**
 * Input type for updating an existing category
 */
export interface UpdateCategoryInput {
    name?: string;
    type?: CategoryType;           // Warning: may fail if transactions exist
    icon?: string;
    color?: string;
    budgetRule?: BudgetRule;
    isMoneyDial?: boolean;
    isVisible?: boolean;
    sortOrder?: number;
}

/**
 * Filter options for querying categories
 */
export interface CategoryFilters {
    type?: CategoryType;
    isVisible?: boolean;
    searchQuery?: string;          // Search in name
}
