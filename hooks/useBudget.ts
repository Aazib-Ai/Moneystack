/**
 * useBudget Hook
 * 
 * React hook for budget configuration, periods, and category settings.
 */

import { budgetService } from '@/services/budgetService';
import { syncManager } from '@/services/syncManager';
import { BudgetConfig, BudgetPeriod, CategoryBudgetSetting } from '@/types/budget';
import { useCallback, useEffect, useState } from 'react';

export function useBudget() {
    const [config, setConfig] = useState<BudgetConfig | null>(null);
    const [periods, setPeriods] = useState<BudgetPeriod[]>([]);
    const [categorySettings, setCategorySettings] = useState<CategoryBudgetSetting[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const loadData = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);

            const [loadedConfig, loadedPeriods, loadedSettings] = await Promise.all([
                budgetService.getBudgetConfig(),
                budgetService.getPeriods(),
                budgetService.getCategorySettings(),
            ]);

            setConfig(loadedConfig);
            setPeriods(loadedPeriods);
            setCategorySettings(loadedSettings);

            // Auto initialize config if none exists
            if (!loadedConfig) {
                console.log('No budget config found, initializing defaults...');
                const newConfig = await budgetService.upsertBudgetConfig({});
                setConfig(newConfig);
            }
        } catch (err) {
            console.error('Failed to load budget data:', err);
            setError(err as Error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Configuration operations
    const updateConfig = useCallback(async (params: Partial<BudgetConfig>) => {
        const updated = await budgetService.upsertBudgetConfig(params);
        setConfig(updated);
        return updated;
    }, []);

    // Period operations
    const createPeriod = useCallback(async (params: Omit<BudgetPeriod, 'id' | 'createdAt' | 'updatedAt' | 'syncStatus'>) => {
        await budgetService.createPeriod(params);
        await loadData();
    }, [loadData]);

    const updatePeriod = useCallback(async (id: string, params: Partial<BudgetPeriod>) => {
        await budgetService.updatePeriod(id, params);
        await loadData();
    }, [loadData]);

    // Category Setting operations
    const updateCategorySetting = useCallback(async (categoryId: string, params: Partial<CategoryBudgetSetting>) => {
        await budgetService.upsertCategorySetting(categoryId, params);
        await loadData();
    }, [loadData]);

    // Initial Load
    useEffect(() => {
        loadData();
    }, [loadData]);

    // Sync listener
    useEffect(() => {
        const unsubscribe = syncManager.addListener(() => {
            console.log('useBudget: Sync complete, reloading data...');
            loadData();
        });
        return unsubscribe;
    }, [loadData]);

    return {
        config,
        periods,
        categorySettings,
        isLoading,
        error,
        updateConfig,
        createPeriod,
        updatePeriod,
        updateCategorySetting,
        refresh: loadData
    };
}
