/**
 * useTransactions Hook
 * 
 * React hook for transaction operations with local-first data access.
 * Automatically handles sync and provides optimistic updates.
 */

import { database } from '@/services/database';
import { useSyncManager } from '@/services/syncManager';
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
     * Load transactions from local database
     */
    const loadTransactions = async () => {
        try {
            setIsLoading(true);
            const data = await transactionService.getTransactions(filters);
            setTransactions(data);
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
     * Add a new transaction
     */
    const addTransaction = async (input: CreateTransactionInput): Promise<void> => {
        if (!isDbReady) {
            throw new Error('Database not ready yet');
        }

        try {
            const newTransaction = await transactionService.createTransaction(input);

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
        await loadTransactions();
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
