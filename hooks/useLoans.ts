/**
 * useLoans Hook
 * 
 * React hook for loan operations with local-first data access.
 * Automatically handles sync and provides computed summaries.
 */

import { database } from '@/services/database';
import { loanService } from '@/services/loanService';
import { syncManager } from '@/services/syncManager';
import {
    CreateLoanInput,
    Loan,
    LoanPayment,
    LoanWithSummary,
    LogPaymentInput,
    StrategyPlan,
    UpdateLoanInput,
} from '@/types/loan';
import { useCallback, useEffect, useState } from 'react';

export function useLoans() {
    const [loans, setLoans] = useState<LoanWithSummary[]>([]);
    const [strategyPlan, setStrategyPlan] = useState<StrategyPlan | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isDbReady, setIsDbReady] = useState(false);

    /**
     * Load loans from local database
     */
    const loadLoans = useCallback(async () => {
        try {
            setIsLoading(true);
            const data = await loanService.getLoans();
            setLoans(data);

            const plan = await loanService.getStrategyPlan();
            setStrategyPlan(plan);
        } catch (error) {
            console.error('Failed to load loans:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    /**
     * Initialize database and load loans
     */
    useEffect(() => {
        const init = async () => {
            try {
                await database.waitForReady();
                setIsDbReady(true);
                await loadLoans();
            } catch (error) {
                console.error('Failed to initialize database for loans:', error);
                setIsLoading(false);
            }
        };

        init();
    }, [loadLoans]);

    /**
     * Auto-refresh on Sync changes
     */
    useEffect(() => {
        const unsubscribe = syncManager.addListener(() => {
            console.log('useLoans: Sync complete, reloading data...');
            loadLoans();
        });
        return unsubscribe;
    }, [loadLoans]);

    /**
     * Create a new loan
     */
    const createLoan = async (input: CreateLoanInput): Promise<Loan> => {
        if (!isDbReady) throw new Error('Database not ready yet');

        try {
            const newLoan = await loanService.createLoan(input);
            await loadLoans();
            return newLoan;
        } catch (error) {
            console.error('Failed to create loan:', error);
            throw error;
        }
    };

    /**
     * Update an existing loan
     */
    const updateLoan = async (id: string, input: UpdateLoanInput): Promise<void> => {
        if (!isDbReady) throw new Error('Database not ready yet');

        try {
            await loanService.updateLoan(id, input);
            await loadLoans();
        } catch (error) {
            console.error('Failed to update loan:', error);
            throw error;
        }
    };

    /**
     * Delete a loan
     */
    const deleteLoan = async (id: string): Promise<void> => {
        if (!isDbReady) throw new Error('Database not ready yet');

        try {
            await loanService.deleteLoan(id);
            await loadLoans();
        } catch (error) {
            console.error('Failed to delete loan:', error);
            throw error;
        }
    };

    /**
     * Log a payment
     */
    const logPayment = async (input: LogPaymentInput): Promise<LoanPayment> => {
        if (!isDbReady) throw new Error('Database not ready yet');

        try {
            const payment = await loanService.logPayment(input);
            await loadLoans();
            return payment;
        } catch (error) {
            console.error('Failed to log payment:', error);
            throw error;
        }
    };

    /**
     * Get payments for a specific loan
     */
    const getPayments = async (loanId: string): Promise<LoanPayment[]> => {
        if (!isDbReady) throw new Error('Database not ready yet');
        return loanService.getPayments(loanId);
    };

    /**
     * Update strategy plan
     */
    const updateStrategy = async (plan: Partial<StrategyPlan>): Promise<void> => {
        if (!isDbReady) throw new Error('Database not ready yet');

        try {
            await loanService.saveStrategyPlan(plan);
            await loadLoans();
        } catch (error) {
            console.error('Failed to update strategy:', error);
            throw error;
        }
    };

    /**
     * Refresh loans manually
     */
    const refresh = async (): Promise<void> => {
        await loadLoans();
    };

    return {
        loans,
        strategyPlan,
        isLoading,
        createLoan,
        updateLoan,
        deleteLoan,
        logPayment,
        getPayments,
        updateStrategy,
        refresh,
    };
}
