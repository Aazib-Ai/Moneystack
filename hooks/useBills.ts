/**
 * useBills Hook
 * 
 * React hook for bill operations.
 */

import { billService } from '@/services/billService';
import { syncManager } from '@/services/syncManager';
import { Bill } from '@/types/budget';
import { useCallback, useEffect, useState } from 'react';

export function useBills() {
    const [bills, setBills] = useState<Bill[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const loadData = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);
            const loadedBills = await billService.getBills();
            setBills(loadedBills);
        } catch (err) {
            console.error('Failed to load bills:', err);
            setError(err as Error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const createBill = useCallback(async (params: Omit<Bill, 'id' | 'createdAt' | 'updatedAt' | 'syncStatus'>) => {
        const newBill = await billService.createBill(params);
        await loadData();
        return newBill;
    }, [loadData]);

    const updateBill = useCallback(async (id: string, params: Partial<Bill>) => {
        const updatedBill = await billService.updateBill(id, params);
        await loadData();
        return updatedBill;
    }, [loadData]);

    const deleteBill = useCallback(async (id: string) => {
        await billService.deleteBill(id);
        await loadData();
    }, [loadData]);

    // Convenience function to get bills for a specific category
    const getBillsForCategory = useCallback((categoryId: string) => {
        return bills.filter(b => b.categoryId === categoryId);
    }, [bills]);

    // Initial Load
    useEffect(() => {
        loadData();
    }, [loadData]);

    // Sync listener
    useEffect(() => {
        const unsubscribe = syncManager.addListener(() => {
            console.log('useBills: Sync complete, reloading data...');
            loadData();
        });
        return unsubscribe;
    }, [loadData]);

    return {
        bills,
        isLoading,
        error,
        createBill,
        updateBill,
        deleteBill,
        getBillsForCategory,
        refresh: loadData
    };
}
