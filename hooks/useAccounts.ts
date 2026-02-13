/**
 * useAccounts Hook
 * 
 * React hook for account operations with local-first data access.
 * Automatically handles sync and provides balance computation.
 */

import { accountService } from '@/services/accountService';
import { database } from '@/services/database';
import { syncManager } from '@/services/syncManager';
import { Account, AccountWithBalance, CreateAccountInput, UpdateAccountInput } from '@/types/account';
import { useCallback, useEffect, useState } from 'react';

export function useAccounts() {
    const [accounts, setAccounts] = useState<AccountWithBalance[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isDbReady, setIsDbReady] = useState(false);

    /**
     * Load accounts from local database
     */
    const loadAccounts = useCallback(async () => {
        try {
            setIsLoading(true);
            const data = await accountService.getAccounts();
            setAccounts(data);
        } catch (error) {
            console.error('Failed to load accounts:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    /**
     * Initialize database and load accounts
     */
    useEffect(() => {
        const init = async () => {
            try {
                await database.waitForReady();
                setIsDbReady(true);
                await loadAccounts();
            } catch (error) {
                console.error('Failed to initialize database for accounts:', error);
                setIsLoading(false);
            }
        };

        init();
    }, [loadAccounts]);

    /**
     * Auto-refresh on Sync or Transaction changes
     */
    useEffect(() => {
        const unsubscribe = syncManager.addListener(() => {
            console.log('useAccounts: Sync complete, reloading data...');
            loadAccounts();
        });
        return unsubscribe;
    }, [loadAccounts]);

    /**
     * Create a new account
     */
    const createAccount = async (input: CreateAccountInput): Promise<Account> => {
        if (!isDbReady) {
            throw new Error('Database not ready yet');
        }

        try {
            const newAccount = await accountService.createAccount(input);
            // Refresh list to include new account (with 0 balance)
            await loadAccounts();
            return newAccount;
        } catch (error) {
            console.error('Failed to create account:', error);
            throw error;
        }
    };

    /**
     * Update an existing account
     */
    const updateAccount = async (
        id: string,
        input: UpdateAccountInput
    ): Promise<void> => {
        if (!isDbReady) {
            throw new Error('Database not ready yet');
        }

        try {
            await accountService.updateAccount(id, input);
            await loadAccounts();
        } catch (error) {
            console.error('Failed to update account:', error);
            throw error;
        }
    };

    /**
     * Delete an account
     */
    const deleteAccount = async (id: string): Promise<void> => {
        if (!isDbReady) {
            throw new Error('Database not ready yet');
        }

        try {
            await accountService.deleteAccount(id);
            await loadAccounts();
        } catch (error) {
            console.error('Failed to delete account:', error);
            throw error;
        }
    };

    /**
     * Adjust account balance
     */
    const adjustBalance = async (
        id: string,
        amount: number,
        type: 'income' | 'expense',
        note?: string
    ): Promise<void> => {
        if (!isDbReady) {
            throw new Error('Database not ready yet');
        }

        try {
            await accountService.adjustBalance(id, amount, type, note);
            await loadAccounts();
        } catch (error) {
            console.error('Failed to adjust balance:', error);
            throw error;
        }
    };

    /**
     * Refresh accounts manually
     */
    const refresh = async (): Promise<void> => {
        await loadAccounts();
    };

    return {
        accounts,
        isLoading,
        createAccount,
        updateAccount,
        deleteAccount,
        adjustBalance,
        refresh,
    };
}
