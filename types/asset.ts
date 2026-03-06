/**
 * Asset Type Definitions
 * 
 * Core data models for the asset & net worth tracking system.
 * Designed for offline-first with Convex sync support.
 * Follows the same patterns as loan.ts and account.ts.
 */

export type AssetSyncStatus = 'synced' | 'pending' | 'failed';

export type AssetStatus = 'active' | 'sold' | 'archived' | 'lost';

export type AssetCategory = 'liquid' | 'investment' | 'physical';

export type AssetType =
    // Liquid
    | 'cash'
    | 'bank_account'
    | 'wallet'
    | 'money_market'
    // Investment
    | 'stock'
    | 'etf'
    | 'crypto'
    | 'mutual_fund'
    | 'retirement'
    | 'bond'
    | 'other_investment'
    // Physical
    | 'real_estate'
    | 'vehicle'
    | 'gold'
    | 'jewelry'
    | 'collectible'
    | 'other_physical';

export type LiquidityLevel = 'liquid' | 'semi_liquid' | 'illiquid';

export type ValuationSource = 'manual' | 'derived' | 'import';

export type DepreciationMode = 'none' | 'rule_based';

/**
 * Core Asset Model
 * 
 * Represents a single asset with all metadata.
 * currentValue is mirrored from the latest valuation for quick display.
 */
export interface Asset {
    // Core identifiers
    id: string;                              // UUID for local-first
    convexId?: string;                       // Convex _id after sync

    // Required fields
    name: string;                            // Display name (e.g., "HBL Savings", "BTC")
    category: AssetCategory;                 // Broad category
    type: AssetType;                         // Specific type within category
    currency: string;                        // ISO 4217 (MVP: "PKR")
    icon: string;                            // Emoji icon

    // Liquidity
    liquidityLevel: LiquidityLevel;          // How quickly it can be converted to cash

    // Value tracking
    costBasis: number;                       // Total amount invested/paid (base currency)
    currentValue: number;                    // Latest valuation (mirrored for quick display)

    // Lifecycle
    status: AssetStatus;                     // Current state of the asset
    soldPrice?: number;                      // Realized value if sold

    // Links to existing systems
    linkedAccountId?: string;                // Link to Account for liquid assets
    linkedLoanId?: string;                   // Link to Loan for financed assets

    // Investment-specific (optional)
    units?: number;                          // Total units/shares/coins held
    averageCostPerUnit?: number;             // Average cost per unit
    lastKnownPricePerUnit?: number;          // Most recent price per unit

    // Physical asset-specific (optional)
    purchaseDate?: number;                   // Timestamp of purchase
    purchasePrice?: number;                  // Original purchase price
    depreciationMode?: DepreciationMode;     // How depreciation is calculated
    annualRate?: number;                     // Annual rate (-0.15 = -15%/yr)
    salvageValue?: number;                   // Absolute floor value
    salvagePercentOfCost?: number;           // Floor as % of purchase price
    maxYears?: number;                       // Max years for depreciation rule

    // Timestamps
    createdAt: number;
    updatedAt: number;

    // Sync metadata
    syncStatus: AssetSyncStatus;
    lastSyncedAt?: number;
    deletedAt?: number | null;
}

/**
 * Asset with computed summary data for UI display
 */
export interface AssetWithSummary extends Asset {
    unrealizedGainLoss: number;              // currentValue - costBasis
    gainLossPercent: number;                 // (gainLoss / costBasis) * 100
    shareOfNetWorth: number;                 // % of total net worth (0-100)
    valuationCount: number;                  // Number of valuations recorded
    lastValuationDate?: number;              // Timestamp of most recent valuation
}

/**
 * Valuation record for an asset
 * Captures the value of an asset on a specific date.
 */
export interface AssetValuation {
    id: string;
    convexId?: string;
    assetId: string;                         // Reference to asset.id
    date: number;                            // Timestamp (typically end-of-day)
    value: number;                           // Value in base currency
    source: ValuationSource;                 // How the value was determined
    note?: string;                           // Optional user note

    // Timestamps
    createdAt: number;
    updatedAt: number;

    // Sync metadata
    syncStatus: AssetSyncStatus;
    lastSyncedAt?: number;
    deletedAt?: number | null;
}

/**
 * Net Worth Summary for overview display
 */
export interface NetWorthSummary {
    totalNetWorth: number;                   // Assets - Loans
    totalAssets: number;                     // Sum of all asset values
    totalLiabilities: number;               // Sum of all loan balances
    liquidAssets: number;                    // Sum of liquid asset values
    investmentAssets: number;                // Sum of investment asset values
    physicalAssets: number;                  // Sum of physical asset values
    liquidNetWorth: number;                  // Liquid assets - liabilities
    assetCount: number;                      // Total number of active assets
}

/**
 * Data point for net worth history chart
 */
export interface NetWorthDataPoint {
    date: number;                            // Timestamp
    totalAssets: number;
    totalLiabilities: number;
    netWorth: number;
    liquidNetWorth: number;
}

/**
 * Input type for creating a new asset (frictionless)
 */
export interface CreateAssetInput {
    name: string;
    type: AssetType;
    category?: AssetCategory;                // Auto-derived from type if not provided
    currency?: string;                       // Defaults to "PKR"
    icon?: string;                           // Defaults based on type
    liquidityLevel?: LiquidityLevel;         // Auto-derived from type if not provided
    costBasis?: number;                      // Defaults to currentValue
    currentValue?: number;                   // Initial value
    linkedAccountId?: string;
    linkedLoanId?: string;
    // Investment-specific
    units?: number;
    averageCostPerUnit?: number;
    // Physical-specific
    purchaseDate?: number;
    purchasePrice?: number;
    depreciationMode?: DepreciationMode;
    annualRate?: number;
    salvageValue?: number;
    salvagePercentOfCost?: number;
    maxYears?: number;
}

/**
 * Input type for updating an existing asset
 */
export interface UpdateAssetInput {
    name?: string;
    icon?: string;
    liquidityLevel?: LiquidityLevel;
    status?: AssetStatus;
    costBasis?: number;
    currentValue?: number;
    soldPrice?: number;
    linkedAccountId?: string | null;
    linkedLoanId?: string | null;
    units?: number;
    averageCostPerUnit?: number;
    lastKnownPricePerUnit?: number;
    purchaseDate?: number;
    purchasePrice?: number;
    depreciationMode?: DepreciationMode;
    annualRate?: number;
    salvageValue?: number;
    salvagePercentOfCost?: number;
    maxYears?: number;
}

/**
 * Input for adding a new valuation
 */
export interface AddValuationInput {
    assetId: string;
    value: number;
    date?: number;                           // Defaults to now
    source?: ValuationSource;                // Defaults to 'manual'
    note?: string;
}

/**
 * Asset template for the Add Asset flow
 */
export interface AssetTemplate {
    id: AssetType;
    label: string;
    icon: string;
    category: AssetCategory;
    defaultLiquidity: LiquidityLevel;
    description: string;
}

/**
 * Pre-defined templates for frictionless entry
 */
export const ASSET_TEMPLATES: AssetTemplate[] = [
    { id: 'cash', label: 'Cash', icon: '💵', category: 'liquid', defaultLiquidity: 'liquid', description: 'Physical cash on hand' },
    { id: 'bank_account', label: 'Bank Account', icon: '🏦', category: 'liquid', defaultLiquidity: 'liquid', description: 'Savings or checking account' },
    { id: 'wallet', label: 'Digital Wallet', icon: '📱', category: 'liquid', defaultLiquidity: 'liquid', description: 'JazzCash, Easypaisa, etc.' },
    { id: 'stock', label: 'Stocks / ETF', icon: '📈', category: 'investment', defaultLiquidity: 'semi_liquid', description: 'Listed shares or ETFs' },
    { id: 'crypto', label: 'Crypto', icon: '₿', category: 'investment', defaultLiquidity: 'semi_liquid', description: 'Bitcoin, Ethereum, etc.' },
    { id: 'mutual_fund', label: 'Mutual Fund', icon: '📊', category: 'investment', defaultLiquidity: 'semi_liquid', description: 'Managed investment fund' },
    { id: 'real_estate', label: 'Property', icon: '🏠', category: 'physical', defaultLiquidity: 'illiquid', description: 'House, apartment, land' },
    { id: 'vehicle', label: 'Vehicle', icon: '🚗', category: 'physical', defaultLiquidity: 'illiquid', description: 'Car, bike, etc.' },
    { id: 'gold', label: 'Gold / Jewelry', icon: '💍', category: 'physical', defaultLiquidity: 'semi_liquid', description: 'Gold bars, coins, jewelry' },
    { id: 'other_physical', label: 'Other', icon: '📦', category: 'physical', defaultLiquidity: 'illiquid', description: 'Collectibles, equipment, etc.' },
];
