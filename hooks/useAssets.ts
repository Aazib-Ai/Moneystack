/**
 * useAssets Hook
 * 
 * React hook for asset operations with local-first data access.
 * Automatically handles sync and provides computed summaries.
 * Follows the same pattern as useLoans.ts.
 */

import { assetService } from '@/services/assetService';
import { database } from '@/services/database';
import { syncManager } from '@/services/syncManager';
import {
    AddValuationInput,
    AssetValuation,
    AssetWithSummary,
    CreateAssetInput,
    NetWorthDataPoint,
    NetWorthSummary,
    UpdateAssetInput,
} from '@/types/asset';
import { useCallback, useEffect, useState } from 'react';

export function useAssets() {
    const [assets, setAssets] = useState<AssetWithSummary[]>([]);
    const [netWorthSummary, setNetWorthSummary] = useState<NetWorthSummary | null>(null);
    const [netWorthHistory, setNetWorthHistory] = useState<NetWorthDataPoint[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isDbReady, setIsDbReady] = useState(false);

    /**
     * Load assets from local database
     */
    const loadAssets = useCallback(async () => {
        try {
            setIsLoading(true);
            const data = await assetService.getAssets();
            setAssets(data);

            const summary = await assetService.getNetWorthSummary();
            setNetWorthSummary(summary);

            const history = await assetService.getNetWorthHistory();
            setNetWorthHistory(history);
        } catch (error) {
            console.error('Failed to load assets:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    /**
     * Initialize database and load assets
     */
    useEffect(() => {
        const init = async () => {
            try {
                await database.waitForReady();
                setIsDbReady(true);
                await loadAssets();
            } catch (error) {
                console.error('Failed to initialize database for assets:', error);
                setIsLoading(false);
            }
        };

        init();
    }, [loadAssets]);

    /**
     * Auto-refresh on Sync changes
     */
    useEffect(() => {
        const unsubscribe = syncManager.addListener(() => {
            console.log('useAssets: Sync complete, reloading data...');
            loadAssets();
        });
        return unsubscribe;
    }, [loadAssets]);

    /**
     * Create a new asset
     */
    const createAsset = async (input: CreateAssetInput) => {
        if (!isDbReady) throw new Error('Database not ready yet');

        try {
            const newAsset = await assetService.createAsset(input);
            await loadAssets();
            return newAsset;
        } catch (error) {
            console.error('Failed to create asset:', error);
            throw error;
        }
    };

    /**
     * Update an existing asset
     */
    const updateAsset = async (id: string, input: UpdateAssetInput) => {
        if (!isDbReady) throw new Error('Database not ready yet');

        try {
            await assetService.updateAsset(id, input);
            await loadAssets();
        } catch (error) {
            console.error('Failed to update asset:', error);
            throw error;
        }
    };

    /**
     * Delete an asset
     */
    const deleteAsset = async (id: string) => {
        if (!isDbReady) throw new Error('Database not ready yet');

        try {
            await assetService.deleteAsset(id);
            await loadAssets();
        } catch (error) {
            console.error('Failed to delete asset:', error);
            throw error;
        }
    };

    /**
     * Add a valuation to an asset
     */
    const addValuation = async (input: AddValuationInput) => {
        if (!isDbReady) throw new Error('Database not ready yet');

        try {
            const valuation = await assetService.addValuation(input);
            await loadAssets();
            return valuation;
        } catch (error) {
            console.error('Failed to add valuation:', error);
            throw error;
        }
    };

    /**
     * Get valuations for a specific asset
     */
    const getValuations = async (assetId: string): Promise<AssetValuation[]> => {
        if (!isDbReady) throw new Error('Database not ready yet');
        return assetService.getValuations(assetId);
    };

    /**
     * Refresh assets manually
     */
    const refresh = async () => {
        await loadAssets();
    };

    return {
        assets,
        netWorthSummary,
        isLoading,
        createAsset,
        updateAsset,
        deleteAsset,
        addValuation,
        getValuations,
        netWorthHistory,
        refresh,
    };
}
