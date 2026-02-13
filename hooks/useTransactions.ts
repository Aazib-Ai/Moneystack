/**
 * useTransactions Hook
 * 
 * React hook for transaction operations with local-first data access.
 * Automatically handles sync and provides optimistic updates.
 * Uses in-memory cache to reduce SQLite reads during navigation.
 */

import { database } from '@/services/database';
import { syncManager, useSyncManager } from '@/services/syncManager';
import { transactionCache } from '@/services/transactionCache';
import { transactionService } from '@/services/transactionService';
import {
    CreateTransactionInput,
    Transaction,
    TransactionFilters,
    UpdateTransactionInput,
} from '@/types/transaction';
import { useEffect, useState } from 'react';

export function useTransactions(filters?: TransactionFilters) {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isDbReady, setIsDbReady] = useState(false);
    const { syncNow } = useSyncManager();

    /**
     * Load transactions from cache or local database
     */
    const loadTransactions = async (forceRefresh = false) => {
        try {
            setIsLoading(true);

            // Try to use cache first (if no filters and not forcing refresh)
            if (!forceRefresh && !filters) {
                const cached = transactionCache.getTransactions();
                if (cached) {
                    console.log('useTransactions: Loading from cache');
                    setTransactions(cached);
                    setIsLoading(false);
                    return;
                }
            }

            // Load from SQLite
            console.log('useTransactions: Loading from SQLite', forceRefresh ? '(forced)' : '');
            const data = await transactionService.getTransactions(filters);
            setTransactions(data);

            // Update cache only if no filters (cache stores all transactions)
            if (!filters) {
                transactionCache.setTransactions(data);
            }
        } catch (error) {
            console.error('Failed to load transactions:', error);
        } finally {
            setIsLoading(false);
        }
    };

    /**
     * Initialize database and load transactions
     */
    useEffect(() => {
        const init = async () => {
            try {
                await database.init();
                setIsDbReady(true);
                await loadTransactions();
            } catch (error) {
                console.error('Failed to initialize database:', error);
                setIsLoading(false);
            }
        };

        init();
    }, []);

    /**
     * Reload when filters change
     */
    useEffect(() => {
        if (!isLoading && isDbReady) {
            loadTransactions();
        }
    }, [JSON.stringify(filters)]);

    /**
     * Auto-refresh on Sync (Login/Background Sync)
     */
    useEffect(() => {
        const unsubscribe = syncManager.addListener(() => {
            console.log('useTransactions: Sync complete, reloading data...');
            loadTransactions(true); // Force refresh from DB
        });
        return unsubscribe;
    }, [loadTransactions]);

    /**
     * Add a new transaction
     */
    const addTransaction = async (input: CreateTransactionInput): Promise<void> => {
        if (!isDbReady) {
            throw new Error('Database not ready yet');
        }

        try {
            const newTransaction = await transactionService.createTransaction(input);

            // Update cache
            transactionCache.addTransaction(newTransaction);

            // Optimistic update
            setTransactions((prev) => [newTransaction, ...prev]);

            // Trigger sync
            syncNow();
        } catch (error) {
            console.error('Failed to add transaction:', error);
            throw error;
        }
    };

    /**
     * Update an existing transaction
     */
    const updateTransaction = async (
        id: string,
        input: UpdateTransactionInput
    ): Promise<void> => {
        if (!isDbReady) {
            throw new Error('Database not ready yet');
        }

        try {
            const updated = await transactionService.updateTransaction(id, input);

            if (updated) {
                // Update cache
                transactionCache.updateTransaction(id, updated);

                // Optimistic update
                setTransactions((prev) =>
                    prev.map((tx) => (tx.id === id ? updated : tx))
                );

                // Trigger sync
                syncNow();
            }
        } catch (error) {
            console.error('Failed to update transaction:', error);
            throw error;
        }
    };

    /**
     * Delete a transaction
     */
    const deleteTransaction = async (id: string): Promise<void> => {
        if (!isDbReady) {
            throw new Error('Database not ready yet');
        }

        try {
            await transactionService.deleteTransaction(id);

            // Update cache
            transactionCache.removeTransaction(id);

            // Optimistic update
            setTransactions((prev) => prev.filter((tx) => tx.id !== id));

            // Trigger sync
            syncNow();
        } catch (error) {
            console.error('Failed to delete transaction:', error);
            throw error;
        }
    };

    /**
     * Refresh transactions from database
     */
    const refresh = async (): Promise<void> => {
        console.log('useTransactions: Force refreshing from SQLite');
        await loadTransactions(true);
    };

    return {
        transactions,
        isLoading,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        refresh,
    };
}
