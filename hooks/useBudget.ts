/**
 * useBudget Hook
 * 
 * React hook for budget operations with local-first data access.
 * Follows useLoans.ts pattern — manages state, db init, sync listener.
 */

import { budgetService } from '@/services/budgetService';
import { database } from '@/services/database';
import { syncManager } from '@/services/syncManager';
import {
    Bill,
    BudgetConfig,
    BudgetOverviewData,
    CategoryBudgetSetting,
    CreateBillInput,
    UpdateBillInput,
    UpdateBudgetConfigInput,
    UpdateCategoryBudgetInput,
} from '@/types/budget';
import { useCallback, useEffect, useState } from 'react';

export function useBudget() {
    const [overview, setOverview] = useState<BudgetOverviewData | null>(null);
    const [config, setConfig] = useState<BudgetConfig | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isFirstTime, setIsFirstTime] = useState(false);
    const [isDbReady, setIsDbReady] = useState(false);

    /**
     * Load all budget data.
     */
    const loadBudget = useCallback(async () => {
        try {
            setIsLoading(true);

            const configured = await budgetService.isConfigured();
            setIsFirstTime(!configured);

            if (configured) {
                const overviewData = await budgetService.getBudgetOverview();
                setOverview(overviewData);
                setConfig(overviewData.config);
            } else {
                const defaultConfig = await budgetService.getOrCreateConfig();
                setConfig(defaultConfig);
            }
        } catch (error) {
            console.error('Failed to load budget:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    /**
     * Initialize database and load budget.
     */
    useEffect(() => {
        const init = async () => {
            try {
                await database.waitForReady();
                setIsDbReady(true);
                await loadBudget();
            } catch (error) {
                console.error('Failed to initialize database for budget:', error);
                setIsLoading(false);
            }
        };

        init();
    }, [loadBudget]);

    /**
     * Auto-refresh on sync changes.
     */
    useEffect(() => {
        const unsubscribe = syncManager.addListener(() => {
            console.log('useBudget: Sync complete, reloading data...');
            loadBudget();
        });
        return unsubscribe;
    }, [loadBudget]);

    // ─── Actions ────────────────────────────────────────────────

    const updateConfig = async (input: UpdateBudgetConfigInput): Promise<BudgetConfig> => {
        if (!isDbReady) throw new Error('Database not ready yet');
        try {
            const updated = await budgetService.updateConfig(input);
            await loadBudget();
            return updated;
        } catch (error) {
            console.error('Failed to update config:', error);
            throw error;
        }
    };

    const setIncomeOverride = async (amount: number): Promise<void> => {
        if (!isDbReady) throw new Error('Database not ready yet');
        if (!overview?.period) throw new Error('No active period');
        try {
            await budgetService.setIncomeOverride(overview.period.id, amount);
            await loadBudget();
        } catch (error) {
            console.error('Failed to set income override:', error);
            throw error;
        }
    };

    const upsertCategoryBudget = async (input: UpdateCategoryBudgetInput): Promise<CategoryBudgetSetting> => {
        if (!isDbReady) throw new Error('Database not ready yet');
        try {
            const setting = await budgetService.upsertCategoryBudget(input);
            await loadBudget();
            return setting;
        } catch (error) {
            console.error('Failed to upsert category budget:', error);
            throw error;
        }
    };

    const createBill = async (input: CreateBillInput): Promise<Bill> => {
        if (!isDbReady) throw new Error('Database not ready yet');
        try {
            const bill = await budgetService.createBill(input);
            await loadBudget();
            return bill;
        } catch (error) {
            console.error('Failed to create bill:', error);
            throw error;
        }
    };

    const updateBill = async (id: string, input: UpdateBillInput): Promise<void> => {
        if (!isDbReady) throw new Error('Database not ready yet');
        try {
            await budgetService.updateBill(id, input);
            await loadBudget();
        } catch (error) {
            console.error('Failed to update bill:', error);
            throw error;
        }
    };

    const deleteBill = async (id: string): Promise<void> => {
        if (!isDbReady) throw new Error('Database not ready yet');
        try {
            await budgetService.deleteBill(id);
            await loadBudget();
        } catch (error) {
            console.error('Failed to delete bill:', error);
            throw error;
        }
    };

    const refresh = async (): Promise<void> => {
        await loadBudget();
    };

    return {
        overview,
        config,
        isLoading,
        isFirstTime,
        updateConfig,
        setIncomeOverride,
        upsertCategoryBudget,
        createBill,
        updateBill,
        deleteBill,
        refresh,
    };
}
