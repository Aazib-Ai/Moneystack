/**
 * Asset Service
 * 
 * High-level API for asset operations.
 * Handles local storage, valuations, net worth computation, and sync.
 * Follows the same patterns as loanService.ts.
 */

import {
    AddValuationInput,
    Asset,
    AssetCategory,
    AssetType,
    AssetValuation,
    AssetWithSummary,
    CreateAssetInput,
    LiquidityLevel,
    NetWorthDataPoint,
    NetWorthSummary,
    UpdateAssetInput,
} from '@/types/asset';
import * as Crypto from 'expo-crypto';
import { database } from './database';

/**
 * Derive category from asset type
 */
function deriveCategory(type: AssetType): AssetCategory {
    const liquidTypes: AssetType[] = ['cash', 'bank_account', 'wallet', 'money_market'];
    const investmentTypes: AssetType[] = ['stock', 'etf', 'crypto', 'mutual_fund', 'retirement', 'bond', 'other_investment'];
    if (liquidTypes.includes(type)) return 'liquid';
    if (investmentTypes.includes(type)) return 'investment';
    return 'physical';
}

/**
 * Derive default liquidity level from asset type
 */
function deriveLiquidity(type: AssetType): LiquidityLevel {
    const liquidTypes: AssetType[] = ['cash', 'bank_account', 'wallet', 'money_market'];
    const semiLiquidTypes: AssetType[] = ['stock', 'etf', 'crypto', 'mutual_fund', 'bond', 'gold', 'jewelry'];
    if (liquidTypes.includes(type)) return 'liquid';
    if (semiLiquidTypes.includes(type)) return 'semi_liquid';
    return 'illiquid';
}

/**
 * Default icon for an asset type
 */
function defaultIcon(type: AssetType): string {
    const icons: Record<AssetType, string> = {
        cash: '💵',
        bank_account: '🏦',
        wallet: '📱',
        money_market: '💰',
        stock: '📈',
        etf: '📊',
        crypto: '₿',
        mutual_fund: '📊',
        retirement: '🏛️',
        bond: '📜',
        other_investment: '💹',
        real_estate: '🏠',
        vehicle: '🚗',
        gold: '💍',
        jewelry: '💎',
        collectible: '🎨',
        other_physical: '📦',
    };
    return icons[type] || '📦';
}

class AssetService {
    /**
     * Generate UUID v4
     */
    private generateId(): string {
        return Crypto.randomUUID();
    }

    /**
     * Create a new asset with an initial valuation
     */
    async createAsset(input: CreateAssetInput): Promise<Asset> {
        const db = database.getDb();
        const now = Date.now();
        const id = this.generateId();

        const category = input.category || deriveCategory(input.type);
        const liquidityLevel = input.liquidityLevel || deriveLiquidity(input.type);
        const icon = input.icon || defaultIcon(input.type);
        const currentValue = input.currentValue || 0;
        const costBasis = input.costBasis ?? currentValue;

        const asset: Asset = {
            id,
            name: input.name,
            category,
            type: input.type,
            currency: input.currency || 'PKR',
            icon,
            liquidityLevel,
            costBasis,
            currentValue,
            linkedAccountId: input.linkedAccountId,
            linkedLoanId: input.linkedLoanId,
            units: input.units,
            averageCostPerUnit: input.averageCostPerUnit,
            purchaseDate: input.purchaseDate,
            purchasePrice: input.purchasePrice,
            depreciationMode: input.depreciationMode,
            annualRate: input.annualRate,
            salvageValue: input.salvageValue,
            salvagePercentOfCost: input.salvagePercentOfCost,
            maxYears: input.maxYears,
            status: 'active',
            createdAt: now,
            updatedAt: now,
            syncStatus: 'pending',
        };

        db.executeSync(
            `INSERT INTO assets (
                id, name, category, type, currency, icon, liquidity_level,
                cost_basis, current_value, linked_account_id, linked_loan_id,
                units, average_cost_per_unit, purchase_date, purchase_price,
                depreciation_mode, annual_rate, salvage_value, salvage_percent_of_cost, max_years,
                status, created_at, updated_at, sync_status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                asset.id, asset.name, asset.category, asset.type, asset.currency,
                asset.icon, asset.liquidityLevel, asset.costBasis, asset.currentValue,
                asset.linkedAccountId || null, asset.linkedLoanId || null,
                asset.units ?? null, asset.averageCostPerUnit ?? null,
                asset.purchaseDate ?? null, asset.purchasePrice ?? null,
                asset.depreciationMode || 'none', asset.annualRate ?? null,
                asset.salvageValue ?? null, asset.salvagePercentOfCost ?? null,
                asset.maxYears ?? null, asset.status, asset.createdAt, asset.updatedAt, asset.syncStatus,
            ]
        );

        // Create initial valuation if value > 0
        if (currentValue > 0) {
            await this.addValuation({
                assetId: id,
                value: currentValue,
                date: now,
                source: 'manual',
            });
        }

        return asset;
    }

    /**
     * Get all active assets with computed summaries
     */
    async getAssets(): Promise<AssetWithSummary[]> {
        const db = database.getDb();

        const result = db.executeSync(
            'SELECT * FROM assets WHERE deleted_at IS NULL ORDER BY category, name'
        );

        if (!result.rows || result.rows.length === 0) return [];

        // Compute total for share-of-net-worth (only for active assets to be accurate)
        const totalValue = result.rows.reduce((sum: number, row: any) => {
            if (row.status === 'active') {
                return sum + (row.current_value || 0);
            }
            return sum;
        }, 0);

        const assets: AssetWithSummary[] = [];
        for (const row of result.rows) {
            const asset = this.mapRowToAsset(row);

            // Get valuation count and latest date
            const valResult = db.executeSync(
                'SELECT COUNT(*) as count, MAX(date) as latest_date FROM asset_valuations WHERE asset_id = ? AND deleted_at IS NULL',
                [asset.id]
            );
            const valCount = valResult.rows?.[0]?.count || 0;
            const latestDate = valResult.rows?.[0]?.latest_date || undefined;

            const unrealizedGainLoss = asset.currentValue - asset.costBasis;
            const gainLossPercent = asset.costBasis > 0
                ? ((unrealizedGainLoss / asset.costBasis) * 100)
                : 0;
            const shareOfNetWorth = totalValue > 0
                ? ((asset.currentValue / totalValue) * 100)
                : 0;

            assets.push({
                ...asset,
                unrealizedGainLoss,
                gainLossPercent: Math.round(gainLossPercent * 100) / 100,
                shareOfNetWorth: Math.round(shareOfNetWorth * 100) / 100,
                valuationCount: valCount,
                lastValuationDate: latestDate,
            });
        }

        return assets;
    }

    /**
     * Get a single asset by ID with summary
     */
    async getAssetById(id: string): Promise<AssetWithSummary | null> {
        const db = database.getDb();
        const result = db.executeSync(
            'SELECT * FROM assets WHERE id = ? AND deleted_at IS NULL',
            [id]
        );

        if (!result.rows || result.rows.length === 0) return null;

        const asset = this.mapRowToAsset(result.rows[0]);

        // Get valuation info
        const valResult = db.executeSync(
            'SELECT COUNT(*) as count, MAX(date) as latest_date FROM asset_valuations WHERE asset_id = ? AND deleted_at IS NULL',
            [id]
        );
        const valCount = valResult.rows?.[0]?.count || 0;
        const latestDate = valResult.rows?.[0]?.latest_date || undefined;

        // Get total for share (only active assets)
        const totalResult = db.executeSync(
            `SELECT SUM(current_value) as total FROM assets WHERE deleted_at IS NULL AND status = 'active'`
        );
        const totalValue = totalResult.rows?.[0]?.total || 0;

        const unrealizedGainLoss = asset.currentValue - asset.costBasis;
        const gainLossPercent = asset.costBasis > 0
            ? ((unrealizedGainLoss / asset.costBasis) * 100)
            : 0;
        const shareOfNetWorth = totalValue > 0
            ? ((asset.currentValue / totalValue) * 100)
            : 0;

        return {
            ...asset,
            unrealizedGainLoss,
            gainLossPercent: Math.round(gainLossPercent * 100) / 100,
            shareOfNetWorth: Math.round(shareOfNetWorth * 100) / 100,
            valuationCount: valCount,
            lastValuationDate: latestDate,
        };
    }

    /**
     * Update an asset
     */
    async updateAsset(id: string, input: UpdateAssetInput): Promise<Asset | null> {
        const db = database.getDb();
        const now = Date.now();

        const existing = db.executeSync('SELECT * FROM assets WHERE id = ? AND deleted_at IS NULL', [id]);
        if (!existing.rows || existing.rows.length === 0) return null;

        const sets: string[] = [];
        const values: any[] = [];

        const fieldMap: Record<string, string> = {
            name: 'name',
            icon: 'icon',
            liquidityLevel: 'liquidity_level',
            costBasis: 'cost_basis',
            linkedAccountId: 'linked_account_id',
            linkedLoanId: 'linked_loan_id',
            units: 'units',
            averageCostPerUnit: 'average_cost_per_unit',
            lastKnownPricePerUnit: 'last_known_price_per_unit',
            purchaseDate: 'purchase_date',
            purchasePrice: 'purchase_price',
            depreciationMode: 'depreciation_mode',
            annualRate: 'annual_rate',
            salvageValue: 'salvage_value',
            salvagePercentOfCost: 'salvage_percent_of_cost',
            maxYears: 'max_years',
            status: 'status',
            soldPrice: 'sold_price',
        };

        for (const [key, column] of Object.entries(fieldMap)) {
            if ((input as any)[key] !== undefined) {
                sets.push(`${column} = ?`);
                values.push((input as any)[key]);
            }
        }

        sets.push('updated_at = ?', 'sync_status = ?');
        values.push(now, 'pending', id);

        db.executeSync(
            `UPDATE assets SET ${sets.join(', ')} WHERE id = ?`,
            values
        );

        return this.mapRowToAsset(
            db.executeSync('SELECT * FROM assets WHERE id = ?', [id]).rows[0]
        );
    }

    /**
     * Delete an asset (soft delete)
     */
    async deleteAsset(id: string): Promise<void> {
        const db = database.getDb();
        const now = Date.now();

        db.executeSync(
            'UPDATE assets SET deleted_at = ?, updated_at = ?, sync_status = ? WHERE id = ?',
            [now, now, 'pending', id]
        );

        // Soft-delete all valuations for this asset
        db.executeSync(
            'UPDATE asset_valuations SET deleted_at = ?, updated_at = ?, sync_status = ? WHERE asset_id = ?',
            [now, now, 'pending', id]
        );
    }

    /**
     * Add a new valuation for an asset
     */
    async addValuation(input: AddValuationInput): Promise<AssetValuation> {
        const db = database.getDb();
        const now = Date.now();
        const id = this.generateId();

        const valuation: AssetValuation = {
            id,
            assetId: input.assetId,
            date: input.date || now,
            value: input.value,
            source: input.source || 'manual',
            note: input.note,
            createdAt: now,
            updatedAt: now,
            syncStatus: 'pending',
        };

        db.executeSync(
            `INSERT INTO asset_valuations (
                id, asset_id, date, value, source, note,
                created_at, updated_at, sync_status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                valuation.id, valuation.assetId, valuation.date,
                valuation.value, valuation.source, valuation.note || null,
                valuation.createdAt, valuation.updatedAt, valuation.syncStatus,
            ]
        );

        // Update asset's current value to the latest valuation
        const latestVal = db.executeSync(
            'SELECT value FROM asset_valuations WHERE asset_id = ? AND deleted_at IS NULL ORDER BY date DESC LIMIT 1',
            [input.assetId]
        );
        if (latestVal.rows && latestVal.rows.length > 0) {
            db.executeSync(
                'UPDATE assets SET current_value = ?, updated_at = ?, sync_status = ? WHERE id = ?',
                [latestVal.rows[0].value, now, 'pending', input.assetId]
            );
        }

        return valuation;
    }

    /**
     * Get all valuations for an asset
     */
    async getValuations(assetId: string): Promise<AssetValuation[]> {
        const db = database.getDb();
        const result = db.executeSync(
            'SELECT * FROM asset_valuations WHERE asset_id = ? AND deleted_at IS NULL ORDER BY date DESC',
            [assetId]
        );

        if (!result.rows || result.rows.length === 0) return [];
        return result.rows.map((row: any) => this.mapRowToValuation(row));
    }

    /**
     * Get net worth history for trend chart
     * Aggregates all valuation points into a time-series.
     * Incorporates fixed liabilities (loans) if available.
     */
    async getNetWorthHistory(days: number = 30): Promise<NetWorthDataPoint[]> {
        const db = database.getDb();
        const now = Date.now();
        const startTime = now - (days * 24 * 60 * 60 * 1000);

        // 1. Get total liabilities (fixed for now, or could be historical if loan_payments are tracked)
        let totalLiabilities = 0;
        try {
            const loanResult = db.executeSync(
                'SELECT SUM(principal) as total FROM loans WHERE deleted_at IS NULL'
            );
            totalLiabilities = loanResult.rows?.[0]?.total || 0;
        } catch { /* Loans table might not exist */ }

        // 2. Get all valuation points after startTime
        const valResult = db.executeSync(
            `SELECT v.date, v.value, v.asset_id, a.category
             FROM asset_valuations v
             JOIN assets a ON v.asset_id = a.id
             WHERE v.deleted_at IS NULL AND v.date >= ?
             ORDER BY v.date ASC`,
            [startTime]
        );

        const history: NetWorthDataPoint[] = [];
        const valuations = valResult.rows || [];
        
        // Track the "latest known value" for each asset to compute running total
        const latestAssetValues = new Map<string, { value: number; category: string }>();
        const liquidAssetIds = new Set<string>();

        // Pre-fill with current assets to know which are liquid
        const currentAssets = db.executeSync('SELECT id, category, current_value FROM assets WHERE deleted_at IS NULL');
        if (currentAssets.rows) {
            for (const row of currentAssets.rows) {
                if (row.category === 'liquid') liquidAssetIds.add(row.id);
                // Initial state for historical calculation (simplified)
                // We'll update this as we process historical valuations
            }
        }

        if (valuations.length === 0) {
            // No history points, return at least one point representing current state
            const summary = await this.getNetWorthSummary();
            return [{
                date: now,
                totalAssets: summary.totalAssets,
                totalLiabilities: summary.totalLiabilities,
                netWorth: summary.totalNetWorth,
                liquidNetWorth: summary.liquidNetWorth
            }];
        }

        // Process valuations chronologically to build the trend
        for (const val of valuations) {
            latestAssetValues.set(val.asset_id, { value: val.value, category: val.category });
            
            let totalAssets = 0;
            let liquidAssets = 0;
            
            latestAssetValues.forEach((item, id) => {
                totalAssets += item.value;
                if (item.category === 'liquid') liquidAssets += item.value;
            });

            history.push({
                date: val.date,
                totalAssets,
                totalLiabilities,
                netWorth: totalAssets - totalLiabilities,
                liquidNetWorth: liquidAssets - totalLiabilities
            });
        }

        // If we only have one point, or the last point is old, add current state
        const lastPoint = history[history.length - 1];
        if (now - lastPoint.date > 3600000) { // More than 1 hour old
            const summary = await this.getNetWorthSummary();
            history.push({
                date: now,
                totalAssets: summary.totalAssets,
                totalLiabilities: summary.totalLiabilities,
                netWorth: summary.totalNetWorth,
                liquidNetWorth: summary.liquidNetWorth
            });
        }

        return history;
    }

    /**
     * Get net worth summary
     */
    async getNetWorthSummary(): Promise<NetWorthSummary> {
        const db = database.getDb();

        // Get asset totals by category (ONLY active assets contribute to Net Worth)
        const assetResult = db.executeSync(
            `SELECT 
                category,
                SUM(current_value) as total_value,
                COUNT(*) as count
            FROM assets 
            WHERE deleted_at IS NULL AND status = 'active'
            GROUP BY category`
        );

        let liquidAssets = 0;
        let investmentAssets = 0;
        let physicalAssets = 0;
        let assetCount = 0;

        if (assetResult.rows) {
            for (const row of assetResult.rows) {
                const val = row.total_value || 0;
                assetCount += row.count || 0;
                switch (row.category) {
                    case 'liquid': liquidAssets = val; break;
                    case 'investment': investmentAssets = val; break;
                    case 'physical': physicalAssets = val; break;
                }
            }
        }

        const totalAssets = liquidAssets + investmentAssets + physicalAssets;

        // Get total loan liabilities
        let totalLiabilities = 0;
        try {
            const loanResult = db.executeSync(
                'SELECT SUM(principal) as total FROM loans WHERE deleted_at IS NULL'
            );
            totalLiabilities = loanResult.rows?.[0]?.total || 0;
        } catch {
            // Loans table may not exist or be empty
        }

        return {
            totalNetWorth: totalAssets - totalLiabilities,
            totalAssets,
            totalLiabilities,
            liquidAssets,
            investmentAssets,
            physicalAssets,
            liquidNetWorth: liquidAssets - totalLiabilities,
            assetCount,
        };
    }

    /**
     * Get assets pending sync
     */
    async getPendingSync(): Promise<Asset[]> {
        const db = database.getDb();
        const result = db.executeSync(
            "SELECT * FROM assets WHERE sync_status = 'pending'"
        );
        if (!result.rows || result.rows.length === 0) return [];
        return result.rows.map((row: any) => this.mapRowToAsset(row));
    }

    /**
     * Get asset valuations pending sync
     */
    async getPendingValuationSync(): Promise<AssetValuation[]> {
        const db = database.getDb();
        const result = db.executeSync(
            "SELECT * FROM asset_valuations WHERE sync_status = 'pending'"
        );
        if (!result.rows || result.rows.length === 0) return [];
        return result.rows.map((row: any) => this.mapRowToValuation(row));
    }

    /**
     * Mark asset as synced
     */
    async markAssetAsSynced(id: string, convexId: string): Promise<void> {
        const db = database.getDb();
        db.executeSync(
            "UPDATE assets SET sync_status = 'synced', convex_id = ?, last_synced_at = ? WHERE id = ?",
            [convexId, Date.now(), id]
        );
    }

    /**
     * Mark valuation as synced
     */
    async markValuationAsSynced(id: string, convexId: string): Promise<void> {
        const db = database.getDb();
        db.executeSync(
            "UPDATE asset_valuations SET sync_status = 'synced', convex_id = ?, last_synced_at = ? WHERE id = ?",
            [convexId, Date.now(), id]
        );
    }

    /**
     * Clear all asset data (for logout)
     */
    async clearAllAssets(): Promise<void> {
        const db = database.getDb();
        db.executeSync('DELETE FROM asset_valuations');
        db.executeSync('DELETE FROM assets');
    }

    /**
     * Map DB row to Asset object
     */
    private mapRowToAsset(row: any): Asset {
        return {
            id: row.id,
            convexId: row.convex_id || undefined,
            name: row.name,
            category: row.category as AssetCategory,
            type: row.type as AssetType,
            currency: row.currency,
            icon: row.icon,
            liquidityLevel: row.liquidity_level as LiquidityLevel,
            costBasis: row.cost_basis || 0,
            currentValue: row.current_value || 0,
            linkedAccountId: row.linked_account_id || undefined,
            linkedLoanId: row.linked_loan_id || undefined,
            units: row.units ?? undefined,
            averageCostPerUnit: row.average_cost_per_unit ?? undefined,
            lastKnownPricePerUnit: row.last_known_price_per_unit ?? undefined,
            purchaseDate: row.purchase_date ?? undefined,
            purchasePrice: row.purchase_price ?? undefined,
            depreciationMode: row.depreciation_mode || undefined,
            annualRate: row.annual_rate ?? undefined,
            salvageValue: row.salvage_value ?? undefined,
            salvagePercentOfCost: row.salvage_percent_of_cost ?? undefined,
            maxYears: row.max_years ?? undefined,
            status: row.status || 'active',
            soldPrice: row.sold_price ?? undefined,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            syncStatus: row.sync_status || 'pending',
            lastSyncedAt: row.last_synced_at || undefined,
            deletedAt: row.deleted_at || null,
        };
    }

    /**
     * Map DB row to AssetValuation object
     */
    private mapRowToValuation(row: any): AssetValuation {
        return {
            id: row.id,
            convexId: row.convex_id || undefined,
            assetId: row.asset_id,
            date: row.date,
            value: row.value,
            source: row.source || 'manual',
            note: row.note || undefined,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            syncStatus: row.sync_status || 'pending',
            lastSyncedAt: row.last_synced_at || undefined,
            deletedAt: row.deleted_at || null,
        };
    }
}

export const assetService = new AssetService();
