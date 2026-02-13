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

        // 1. Verify Account exists
        // We need to check if the account exists to link it properly
        // Dynamic import to avoid circular dependency if accountService uses transactionService
        const { accountService } = require('./accountService');
        const account = await accountService.getAccountById(input.accountId);

        if (!account) {
            throw new Error(`Account not found with ID: ${input.accountId}`);
        }

        // 2. Validate Balance (Business Rule: No Overdrafts)
        if (input.type === 'expense') {
            // Check if expense exceeds current balance
            // Note: account.balance is already computed from DB
            if (input.amount > account.balance) {
                throw new Error(`Insufficient balance. Available: ${account.balance}, Required: ${input.amount}`);
            }
        }

        const db = database.getDb();
        const now = Date.now();

        const transaction: Transaction = {
            id: this.generateId(),
            type: input.type,
            amount: input.amount,
            currency: input.currency || this.getDefaultCurrency(),
            note: input.note,
            categoryId: input.categoryId,
            accountId: input.accountId, // Ensure accountId is set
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
        id, type, amount, currency, note, category_id, account_id, date,
        created_at, updated_at, sync_status, source
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                transaction.id,
                transaction.type,
                transaction.amount,
                transaction.currency,
                transaction.note || null,
                transaction.categoryId || null,
                transaction.accountId || null,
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
        if (input.accountId !== undefined) {
            updates.push('account_id = ?');
            values.push(input.accountId);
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

        // Mark as pending deletion and set deleted_at
        db.executeSync(
            'UPDATE transactions SET sync_status = ?, updated_at = ?, deleted_at = ? WHERE id = ?',
            ['pending', now, now, id]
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
            'SELECT * FROM transactions WHERE id = ? AND deleted_at IS NULL',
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

        let query = 'SELECT * FROM transactions WHERE deleted_at IS NULL';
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

        if (filters?.accountId) {
            query += ' AND account_id = ?';
            params.push(filters.accountId);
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
        await database.waitForReady();
        const db = database.getDb();

        db.executeSync(`
      UPDATE transactions 
      SET convex_id = ?, sync_status = 'synced', last_synced_at = ?
      WHERE id = ?
    `, [convexId, Date.now(), id]);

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
     * Bulk mark multiple transactions as synced (performance optimization)
     */
    async bulkMarkAsSynced(updates: Array<{ localId: string; convexId: string }>): Promise<void> {
        if (updates.length === 0) return;

        await database.waitForReady();
        const db = database.getDb();
        const now = Date.now();

        // Use a transaction for atomicity and performance
        db.executeSync('BEGIN TRANSACTION');
        try {
            for (const { localId, convexId } of updates) {
                db.executeSync(`
                    UPDATE transactions 
                    SET convex_id = ?, sync_status = 'synced', last_synced_at = ?
                    WHERE id = ?
                `, [convexId, now, localId]);

                // Remove from sync queue
                db.executeSync('DELETE FROM sync_queue WHERE transaction_id = ?', [localId]);
            }
            db.executeSync('COMMIT');
        } catch (error) {
            db.executeSync('ROLLBACK');
            throw error;
        }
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
            accountId: row.account_id || undefined,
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
            deletedAt: row.deleted_at || null,
        };
    }
    /**
     * Sync local database with remote transactions (Pull & Reconcile)
     */
    async syncWithRemote(remoteTransactions: Transaction[]): Promise<void> {
        const startTime = Date.now();
        await database.waitForReady();
        const db = database.getDb();

        if (remoteTransactions.length === 0) {
            return;
        }

        // Wrap all operations in a transaction for performance and atomicity
        db.executeSync('BEGIN TRANSACTION');
        try {
            let deletedCount = 0;
            let upsertedCount = 0;

            // Get all local transactions for comparison
            const localResult = db.executeSync(`
                SELECT id, updated_at, deleted_at 
                FROM transactions 
                WHERE deleted_at IS NULL
            `);
            const localMap = new Map<string, { updatedAt: number; deletedAt: number | null }>(
                (localResult.rows?._array || localResult.rows || []).map((row: any) => [
                    row.id,
                    { updatedAt: row.updated_at, deletedAt: row.deleted_at }
                ])
            );

            const remoteIds = new Set(remoteTransactions.map(tx => tx.id));

            // 1. Delete local transactions that don't exist remotely (were deleted on another device)
            for (const [localId, localData] of localMap) {
                if (!remoteIds.has(localId) && !localData.deletedAt) {
                    db.executeSync(`
                        UPDATE transactions 
                        SET deleted_at = ?, sync_status = 'synced'
                        WHERE id = ?
                    `, [Date.now(), localId]);
                    deletedCount++;
                }
            }

            // 2. Insert or update remote transactions
            for (const remote of remoteTransactions) {
                const local = localMap.get(remote.id);

                if (!local) {
                    // Insert new remote transaction
                    db.executeSync(`
                        INSERT INTO transactions (
                            id, convex_id, type, amount, currency, note, category_id, account_id,
                            date, created_at, updated_at, sync_status, last_synced_at,
                            merchant, location, tags, confidence, source, deleted_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    `, [
                        remote.id,
                        remote.convexId,
                        remote.type,
                        remote.amount,
                        remote.currency,
                        remote.note || null,
                        remote.categoryId || null,
                        remote.accountId || null,
                        remote.date,
                        remote.createdAt,
                        remote.updatedAt,
                        'synced',
                        Date.now(),
                        remote.merchant || null,
                        remote.location || null,
                        remote.tags ? JSON.stringify(remote.tags) : null,
                        remote.confidence || null,
                        remote.source || null,
                        null // not deleted
                    ]);
                    upsertedCount++;
                } else if (remote.updatedAt > local.updatedAt) {
                    // Update if remote is newer
                    db.executeSync(`
                        UPDATE transactions 
                        SET convex_id = ?, type = ?, amount = ?, currency = ?, note = ?, 
                            category_id = ?, account_id = ?, date = ?, updated_at = ?, 
                            sync_status = ?, last_synced_at = ?,
                            merchant = ?, location = ?, tags = ?, confidence = ?, source = ?
                        WHERE id = ?
                    `, [
                        remote.convexId,
                        remote.type,
                        remote.amount,
                        remote.currency,
                        remote.note || null,
                        remote.categoryId || null,
                        remote.accountId || null,
                        remote.date,
                        remote.updatedAt,
                        'synced',
                        Date.now(),
                        remote.merchant || null,
                        remote.location || null,
                        remote.tags ? JSON.stringify(remote.tags) : null,
                        remote.confidence || null,
                        remote.source || null,
                        remote.id
                    ]);
                    upsertedCount++;
                }
            }

            db.executeSync('COMMIT');
            const duration = Date.now() - startTime;
            console.log(`TransactionService: Sync complete. Deleted ${deletedCount}, Upserted ${upsertedCount}. Took ${duration}ms`);
        } catch (error) {
            db.executeSync('ROLLBACK');
            console.error('TransactionService: Sync failed, rolled back:', error);
            throw error;
        }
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
