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
        await db.runAsync(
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
        await db.runAsync(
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

        await db.runAsync(
            `UPDATE transactions SET ${updates.join(', ')} WHERE id = ?`,
            values
        );

        // Add to sync queue
        await db.runAsync(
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
        await db.runAsync(
            'UPDATE transactions SET sync_status = ?, updated_at = ? WHERE id = ?',
            ['pending', now, id]
        );

        // Add to sync queue
        await db.runAsync(
            'INSERT INTO sync_queue (transaction_id, operation, created_at) VALUES (?, ?, ?)',
            [id, 'delete', now]
        );
    }

    /**
     * Get transaction by ID
     */
    async getTransactionById(id: string): Promise<Transaction | null> {
        const db = database.getDb();

        const row = await db.getFirstAsync<any>(
            'SELECT * FROM transactions WHERE id = ?',
            [id]
        );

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

        const rows = await db.getAllAsync<any>(query, params);
        return rows.map((row) => this.mapRowToTransaction(row));
    }

    /**
     * Get pending transactions for sync
     */
    async getPendingSync(): Promise<Transaction[]> {
        const db = database.getDb();

        const rows = await db.getAllAsync<any>(
            "SELECT * FROM transactions WHERE sync_status = 'pending' ORDER BY updated_at ASC"
        );

        return rows.map((row) => this.mapRowToTransaction(row));
    }

    /**
     * Mark transaction as synced
     */
    async markAsSynced(id: string, convexId: string): Promise<void> {
        const db = database.getDb();
        const now = Date.now();

        await db.runAsync(
            'UPDATE transactions SET sync_status = ?, convex_id = ?, last_synced_at = ? WHERE id = ?',
            ['synced', convexId, now, id]
        );

        // Remove from sync queue
        await db.runAsync(
            'DELETE FROM sync_queue WHERE transaction_id = ?',
            [id]
        );
    }

    /**
     * Mark transaction as sync failed
     */
    async markAsFailed(id: string): Promise<void> {
        const db = database.getDb();

        await db.runAsync(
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
}

export const transactionService = new TransactionService();
