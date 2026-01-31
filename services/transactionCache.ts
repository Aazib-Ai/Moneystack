/**
 * Transaction Cache Service
 * 
 * In-memory cache for transactions to reduce SQLite reads during navigation.
 * Cache is invalidated after mutations or after 30 seconds.
 */

import { Transaction } from '@/types/transaction';

const CACHE_VALIDITY_MS = 30000; // 30 seconds

class TransactionCache {
    private transactions: Transaction[] = [];
    private lastLoadedAt: number | null = null;
    private isStaleFlag: boolean = true;

    /**
     * Get cached transactions if valid
     */
    getTransactions(): Transaction[] | null {
        if (!this.isValid()) {
            return null;
        }
        console.log('TransactionCache: Returning cached transactions', this.transactions.length);
        return this.transactions;
    }

    /**
     * Set transactions in cache
     */
    setTransactions(txs: Transaction[]): void {
        this.transactions = txs;
        this.lastLoadedAt = Date.now();
        this.isStaleFlag = false;
        console.log('TransactionCache: Cached', txs.length, 'transactions');
    }

    /**
     * Mark cache as stale (needs reload)
     */
    markStale(): void {
        this.isStaleFlag = true;
        console.log('TransactionCache: Marked as stale');
    }

    /**
     * Check if cache is valid
     */
    isValid(): boolean {
        if (this.isStaleFlag) {
            return false;
        }

        if (this.lastLoadedAt === null) {
            return false;
        }

        const age = Date.now() - this.lastLoadedAt;
        const isValid = age < CACHE_VALIDITY_MS;

        if (!isValid) {
            console.log('TransactionCache: Cache expired (age:', age, 'ms)');
        }

        return isValid;
    }

    /**
     * Clear cache completely
     */
    clear(): void {
        this.transactions = [];
        this.lastLoadedAt = null;
        this.isStaleFlag = true;
        console.log('TransactionCache: Cleared');
    }

    /**
     * Update a single transaction in cache
     */
    updateTransaction(id: string, updatedTx: Transaction): void {
        const index = this.transactions.findIndex(tx => tx.id === id);
        if (index !== -1) {
            this.transactions[index] = updatedTx;
            console.log('TransactionCache: Updated transaction', id);
        }
    }

    /**
     * Add a transaction to cache
     */
    addTransaction(tx: Transaction): void {
        this.transactions = [tx, ...this.transactions];
        console.log('TransactionCache: Added transaction', tx.id);
    }

    /**
     * Remove a transaction from cache
     */
    removeTransaction(id: string): void {
        this.transactions = this.transactions.filter(tx => tx.id !== id);
        console.log('TransactionCache: Removed transaction', id);
    }
}

// Singleton instance
export const transactionCache = new TransactionCache();
