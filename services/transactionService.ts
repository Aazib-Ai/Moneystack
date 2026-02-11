/**
 * Transaction Service
 * 
 * High-level API for transaction operations.
 * Handles local storage and queues changes for sync.
 */

import {
    CreateTransactionInput,
    Transaction,
    TransactionFilters,
    UpdateTransactionInput,
} from '@/types/transaction';
import { database } from './database';

class TransactionService {
    /**
     * Get default currency from device locale
     */
    private getDefaultCurrency(): string {
        // TODO: Detect from device locale
        // For now, default to PKR
        return 'PKR';
    }

    /**
     * Generate UUID v4
     */
    private generateId(): string {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
            const r = (Math.random() * 16) | 0;
            const v = c === 'x' ? r : (r & 0x3) | 0x8;
            return v.toString(16);
        });
    }

    /**
     * Create a new transaction
     */
    async createTransaction(input: CreateTransactionInput): Promise<Transaction> {
        console.log('Creating transaction with input:', input);

        const db = database.getDb();
        const now = Date.now();

        const transaction: Transaction = {
            id: this.generateId(),
            type: input.type,
            amount: input.amount,
            currency: input.currency || this.getDefaultCurrency(),
            note: input.note,
            categoryId: input.categoryId,
            date: input.date || now,
            createdAt: now,
            updatedAt: now,
            syncStatus: 'pending',
            source: 'manual',
        };

        console.log('Transaction object created:', transaction);

        // Insert into database
        db.executeSync(
            `INSERT INTO transactions (
        id, type, amount, currency, note, category_id, date,
        created_at, updated_at, sync_status, source
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                transaction.id,
                transaction.type,
                transaction.amount,
                transaction.currency,
                transaction.note || null,
                transaction.categoryId || null,
                transaction.date,
                transaction.createdAt,
                transaction.updatedAt,
                transaction.syncStatus,
                transaction.source || null,
            ]
        );

        console.log('Transaction inserted into database');

        // Add to sync queue
        db.executeSync(
            'INSERT INTO sync_queue (transaction_id, operation, created_at) VALUES (?, ?, ?)',
            [transaction.id, 'create', now]
        );

        return transaction;
    }

    /**
     * Update an existing transaction
     */
    async updateTransaction(
        id: string,
        input: UpdateTransactionInput
    ): Promise<Transaction | null> {
        const db = database.getDb();
        const now = Date.now();

        // Build update query dynamically
        const updates: string[] = [];
        const values: any[] = [];

        if (input.type !== undefined) {
            updates.push('type = ?');
            values.push(input.type);
        }
        if (input.amount !== undefined) {
            updates.push('amount = ?');
            values.push(input.amount);
        }
        if (input.currency !== undefined) {
            updates.push('currency = ?');
            values.push(input.currency);
        }
        if (input.note !== undefined) {
            updates.push('note = ?');
            values.push(input.note);
        }
        if (input.date !== undefined) {
            updates.push('date = ?');
            values.push(input.date);
        }
        if (input.categoryId !== undefined) {
            updates.push('category_id = ?');
            values.push(input.categoryId);
        }

        if (updates.length === 0) {
            // No changes
            return this.getTransactionById(id);
        }

        // Always update timestamp and sync status
        updates.push('updated_at = ?', 'sync_status = ?');
        values.push(now, 'pending');
        values.push(id);

        db.executeSync(
            `UPDATE transactions SET ${updates.join(', ')} WHERE id = ?`,
            values
        );

        // Add to sync queue
        db.executeSync(
            'INSERT INTO sync_queue (transaction_id, operation, created_at) VALUES (?, ?, ?)',
            [id, 'update', now]
        );

        return this.getTransactionById(id);
    }

    /**
     * Delete a transaction (soft delete)
     */
    async deleteTransaction(id: string): Promise<void> {
        const db = database.getDb();
        const now = Date.now();

        // Mark as pending deletion
        db.executeSync(
            'UPDATE transactions SET sync_status = ?, updated_at = ? WHERE id = ?',
            ['pending', now, id]
        );

        // Add to sync queue
        db.executeSync(
            'INSERT INTO sync_queue (transaction_id, operation, created_at) VALUES (?, ?, ?)',
            [id, 'delete', now]
        );
    }

    /**
     * Get transaction by ID
     */
    async getTransactionById(id: string): Promise<Transaction | null> {
        const db = database.getDb();

        const result = db.executeSync(
            'SELECT * FROM transactions WHERE id = ?',
            [id]
        );
        const row = result.rows?.[0];

        if (!row) return null;

        return this.mapRowToTransaction(row);
    }

    /**
     * Get all transactions with optional filters
     */
    async getTransactions(filters?: TransactionFilters): Promise<Transaction[]> {
        // Ensure database is ready before querying
        await database.waitForReady();

        const db = database.getDb();

        let query = 'SELECT * FROM transactions WHERE 1=1';
        const params: any[] = [];

        if (filters?.type) {
            query += ' AND type = ?';
            params.push(filters.type);
        }

        if (filters?.startDate) {
            query += ' AND date >= ?';
            params.push(filters.startDate);
        }

        if (filters?.endDate) {
            query += ' AND date <= ?';
            params.push(filters.endDate);
        }

        if (filters?.categoryId) {
            query += ' AND category_id = ?';
            params.push(filters.categoryId);
        }

        if (filters?.searchQuery) {
            query += ' AND (note LIKE ? OR merchant LIKE ?)';
            const searchPattern = `%${filters.searchQuery}%`;
            params.push(searchPattern, searchPattern);
        }

        query += ' ORDER BY date DESC';

        // Add Pagination
        if (filters?.limit) {
            query += ' LIMIT ?';
            params.push(filters.limit);
        }

        if (filters?.offset) {
            query += ' OFFSET ?';
            params.push(filters.offset);
        }

        const result = db.executeSync(query, params);
        return (result.rows || []).map((row: any) => this.mapRowToTransaction(row));
    }

    /**
     * Get pending transactions for sync
     */
    async getPendingSync(): Promise<Transaction[]> {
        const db = database.getDb();

        const result = db.executeSync(
            "SELECT * FROM transactions WHERE sync_status = 'pending' ORDER BY updated_at ASC"
        );

        return (result.rows || []).map((row: any) => this.mapRowToTransaction(row));
    }

    /**
     * Mark transaction as synced
     */
    async markAsSynced(id: string, convexId: string): Promise<void> {
        const db = database.getDb();
        const now = Date.now();

        db.executeSync(
            'UPDATE transactions SET sync_status = ?, convex_id = ?, last_synced_at = ? WHERE id = ?',
            ['synced', convexId, now, id]
        );

        // Remove from sync queue
        db.executeSync(
            'DELETE FROM sync_queue WHERE transaction_id = ?',
            [id]
        );
    }

    /**
     * Mark transaction as sync failed
     */
    async markAsFailed(id: string): Promise<void> {
        const db = database.getDb();

        db.executeSync(
            'UPDATE transactions SET sync_status = ? WHERE id = ?',
            ['failed', id]
        );
    }

    /**
     * Map database row to Transaction object
     */
    private mapRowToTransaction(row: any): Transaction {
        return {
            id: row.id,
            convexId: row.convex_id || undefined,
            type: row.type,
            amount: row.amount,
            currency: row.currency,
            note: row.note || undefined,
            categoryId: row.category_id || undefined,
            date: row.date,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            syncStatus: row.sync_status,
            lastSyncedAt: row.last_synced_at || undefined,
            merchant: row.merchant || undefined,
            location: row.location || undefined,
            tags: database.parseTags(row.tags),
            confidence: row.confidence || undefined,
            source: row.source || undefined,
        };
    }
    /**
     * Sync local database with remote transactions (Pull & Reconcile)
     */
    async syncWithRemote(remoteTransactions: Transaction[]): Promise<void> {
        const db = database.getDb();
        const start = Date.now();

        console.log(`TransactionService: Reconciling ${remoteTransactions.length} remote transactions`);

        // 1. Map remote IDs for quick lookup
        const remoteLocalIdMap = new Set(remoteTransactions.map((t) => t.id));

        // 2. Get all local 'synced' transactions
        // We only delete 'synced' ones that are missing from server.
        const localSyncedResult = db.executeSync(
            "SELECT id FROM transactions WHERE sync_status = 'synced'"
        );
        // Handle op-sqlite result format
        const localSynced = localSyncedResult.rows?._array || (localSyncedResult.rows && Array.from(localSyncedResult.rows)) || [];

        // 3. Identify and Delete Orphans
        const orphans: string[] = [];
        // Iterate depending on structure
        for (let i = 0; i < localSynced.length; i++) {
            // op-sqlite might return array of objects directly if configured, or { item: ... }
            // Based on `getTransactions` implementation: `(result.rows || []).map` implies it is an array-like or array.
            // safely handle both
            const tx = localSynced[i];
            if (tx && tx.id && !remoteLocalIdMap.has(tx.id)) {
                orphans.push(tx.id);
            }
        }

        if (orphans.length > 0) {
            console.log(`TransactionService: Found ${orphans.length} orphaned transactions to delete`);
            const placeholders = orphans.map(() => '?').join(',');
            db.executeSync(
                `DELETE FROM transactions WHERE id IN (${placeholders})`,
                orphans
            );
        }

        // 4. Upsert Remote Transactions
        let upsertCount = 0;

        try {
            db.executeSync('BEGIN TRANSACTION');

            for (const remoteTx of remoteTransactions) {
                // Check local status to avoid overwriting pending edits
                const existingResult = db.executeSync(
                    'SELECT sync_status FROM transactions WHERE id = ?',
                    [remoteTx.id]
                );
                const existing = existingResult.rows?.[0];

                if (existing && existing.sync_status === 'pending') {
                    // Local edit pending. Skip overwriting with server data.
                    continue;
                }

                // Upsert
                db.executeSync(
                    `INSERT OR REPLACE INTO transactions (
                        id, convex_id, type, amount, currency, note, category_id, date,
                        created_at, updated_at, sync_status, source, last_synced_at,
                        merchant, location, tags, confidence
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        remoteTx.id,
                        remoteTx.convexId,
                        remoteTx.type,
                        remoteTx.amount,
                        remoteTx.currency,
                        remoteTx.note || null,
                        remoteTx.categoryId || null,
                        remoteTx.date,
                        remoteTx.createdAt,
                        remoteTx.updatedAt,
                        'synced', // matches server
                        remoteTx.source || null,
                        Date.now(),
                        remoteTx.merchant || null,
                        remoteTx.location || null,
                        database.stringifyTags(remoteTx.tags),
                        remoteTx.confidence || null,
                    ]
                );
                upsertCount++;
            }

            db.executeSync('COMMIT');
        } catch (e) {
            console.error('TransactionService: Sync failed, rolling back', e);
            db.executeSync('ROLLBACK');
            throw e;
        }

        console.log(
            `TransactionService: Sync complete. Deleted ${orphans.length}, Upserted ${upsertCount}. Took ${Date.now() - start
            }ms`
        );
    }

    /**
     * Clear all local transactions (Wipe on Logout)
     */
    async clearAllTransactions(): Promise<void> {
        const db = database.getDb();
        console.log('TransactionService: Wiping all local transactions...');

        db.executeSync('DELETE FROM transactions');
        db.executeSync('DELETE FROM sync_queue');

        console.log('TransactionService: Wipe complete');
    }
}

export const transactionService = new TransactionService();
