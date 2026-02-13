/**
 * Account Service
 * 
 * High-level API for account operations.
 * Handles local storage and balance calculation.
 */

import { Account, AccountWithBalance, CreateAccountInput, UpdateAccountInput } from '@/types/account';
import * as Crypto from 'expo-crypto';
import { database } from './database';

class AccountService {
    // Generate UUID v4
    generateId(): string {
        return Crypto.randomUUID();
    }

    /**
     * Create a new account
     */
    async createAccount(input: CreateAccountInput): Promise<Account> {
        await database.waitForReady();
        const db = database.getDb();

        const id = this.generateId();
        const now = Date.now();

        const account: Account = {
            id,
            name: input.name,
            currency: input.currency || 'PKR',
            icon: input.icon || '🏦',
            createdAt: now,
            updatedAt: now,
            syncStatus: 'pending',
        };

        db.executeSync(`
            INSERT INTO accounts (id, name, currency, icon, created_at, updated_at, sync_status)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [
            account.id,
            account.name,
            account.currency,
            account.icon,
            account.createdAt,
            account.updatedAt,
            account.syncStatus
        ]);

        // Handle Initial Balance (if provided)
        if (input.initialBalance && input.initialBalance > 0) {
            try {
                // Dynamic import to avoid circular dependency
                const { transactionService } = require('./transactionService');
                await transactionService.createTransaction({
                    type: 'income',
                    amount: input.initialBalance,
                    accountId: account.id,
                    note: 'Initial Balance',
                    date: account.createdAt,
                    currency: account.currency,
                });
            } catch (error) {
                console.error('Failed to create initial balance transaction:', error);
                // We don't fail the account creation, just log the error
            }
        }

        return account;
    }

    /**
     * Adjust account balance (Add/Withdraw Money)
     * Creates a transaction to reflect the change.
     */
    async adjustBalance(accountId: string, amount: number, type: 'income' | 'expense', note?: string): Promise<void> {
        // Dynamic import to avoid circular dependency
        const { transactionService } = require('./transactionService');
        await transactionService.createTransaction({
            type,
            amount,
            accountId,
            note: note || 'Balance Adjustment',
            date: Date.now(),
        });
    }

    /**
     * Get all accounts with computed balances
     */
    async getAccounts(): Promise<AccountWithBalance[]> {
        await database.waitForReady();
        const db = database.getDb();

        // Query accounts and compute balance from transactions
        // Formula: SUM(income) - SUM(expense)
        const result = db.executeSync(`
            SELECT 
                a.*,
                COALESCE((
                    SELECT SUM(CASE WHEN t.type = 'income' THEN t.amount ELSE -t.amount END)
                    FROM transactions t
                    WHERE t.account_id = a.id AND t.deleted_at IS NULL
                ), 0) as balance
            FROM accounts a
            WHERE a.deleted_at IS NULL
            ORDER BY a.name ASC
        `);

        return (result.rows?._array || result.rows || []).map((row: any) => this.mapRowToAccountWithBalance(row));
    }

    /**
     * Get a single account by ID
     */
    async getAccountById(id: string): Promise<AccountWithBalance | null> {
        await database.waitForReady();
        const db = database.getDb();

        const result = db.executeSync(`
            SELECT 
                a.*,
                COALESCE((
                    SELECT SUM(CASE WHEN t.type = 'income' THEN t.amount ELSE -t.amount END)
                    FROM transactions t
                    WHERE t.account_id = a.id AND t.deleted_at IS NULL
                ), 0) as balance
            FROM accounts a
            WHERE a.id = ? AND a.deleted_at IS NULL
        `, [id]);

        const row = result.rows?.[0];
        return row ? this.mapRowToAccountWithBalance(row) : null;
    }

    /**
     * Update an account
     */
    async updateAccount(id: string, input: UpdateAccountInput): Promise<Account | null> {
        await database.waitForReady();
        const db = database.getDb();

        const now = Date.now();
        const fields: string[] = [];
        const values: any[] = [];

        if (input.name !== undefined) {
            fields.push('name = ?');
            values.push(input.name);
        }
        if (input.currency !== undefined) {
            fields.push('currency = ?');
            values.push(input.currency);
        }
        if (input.icon !== undefined) {
            fields.push('icon = ?');
            values.push(input.icon);
        }

        if (fields.length === 0) return this.getAccountById(id);

        fields.push('updated_at = ?');
        values.push(now);
        fields.push('sync_status = ?');
        values.push('pending');

        values.push(id);

        db.executeSync(`
            UPDATE accounts 
            SET ${fields.join(', ')}
            WHERE id = ?
        `, values);

        return this.getAccountById(id);
    }

    /**
     * Delete an account (soft delete)
     * Marks account as deleted and sets sync_status to pending for Convex sync
     */
    async deleteAccount(id: string): Promise<void> {
        await database.waitForReady();
        const db = database.getDb();

        const now = Date.now();

        // Soft delete: set deleted_at and mark as pending for sync
        db.executeSync(`
            UPDATE accounts 
            SET deleted_at = ?, sync_status = 'pending', updated_at = ?
            WHERE id = ? AND deleted_at IS NULL
        `, [now, now, id]);

        // Note: Transactions remain linked to the account but account is hidden from queries
        // This preserves transaction history for reporting/auditing
    }

    /**
     * Get accounts pending sync
     */
    async getPendingSync(): Promise<Account[]> {
        await database.waitForReady();
        const db = database.getDb();
        const result = db.executeSync(`
            SELECT * FROM accounts 
            WHERE sync_status = 'pending'
        `);
        return (result.rows?._array || result.rows || []).map((row: any) => this.mapRowToAccount(row));
    }

    /**
     * Mark account as synced
     */
    async markAsSynced(id: string, convexId: string): Promise<void> {
        await database.waitForReady();
        const db = database.getDb();
        db.executeSync(`
            UPDATE accounts 
            SET convex_id = ?, sync_status = 'synced', last_synced_at = ?
            WHERE id = ?
        `, [convexId, Date.now(), id]);
    }

    /**
     * Mark as sync failed
     */
    async markAsFailed(id: string): Promise<void> {
        await database.waitForReady();
        const db = database.getDb();
        db.executeSync(`
            UPDATE accounts 
            SET sync_status = 'failed'
            WHERE id = ?
        `, [id]);
    }

    /**
     * Sync with remote data (Pull & Reconcile)
     */
    async syncWithRemote(remoteAccounts: Account[]): Promise<void> {
        await database.waitForReady();
        const db = database.getDb();

        if (remoteAccounts.length === 0) {
            return;
        }

        // Wrap all operations in a transaction for performance and atomicity
        db.executeSync('BEGIN TRANSACTION');
        try {
            for (const remote of remoteAccounts) {
                const result = db.executeSync('SELECT * FROM accounts WHERE id = ?', [remote.id]);
                const local = result.rows?.[0];

                if (!local) {
                    // Insert new remote account
                    db.executeSync(`
                        INSERT INTO accounts (id, convex_id, name, currency, icon, created_at, updated_at, sync_status, last_synced_at)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    `, [
                        remote.id,
                        remote.convexId,
                        remote.name,
                        remote.currency,
                        remote.icon,
                        remote.createdAt,
                        remote.updatedAt,
                        'synced',
                        Date.now()
                    ]);
                } else if (remote.updatedAt > local.updated_at) {
                    // Update local if remote is newer
                    db.executeSync(`
                        UPDATE accounts 
                        SET convex_id = ?, name = ?, currency = ?, icon = ?, updated_at = ?, sync_status = ?, last_synced_at = ?
                        WHERE id = ?
                    `, [
                        remote.convexId,
                        remote.name,
                        remote.currency,
                        remote.icon,
                        remote.updatedAt,
                        'synced',
                        Date.now(),
                        remote.id
                    ]);
                }
            }
            db.executeSync('COMMIT');
        } catch (error) {
            db.executeSync('ROLLBACK');
            console.error('AccountService: Sync failed, rolled back:', error);
            throw error;
        }
    }

    /**
     * Map DB row to Account object (Standard)
     */
    private mapRowToAccount(row: any): Account {
        return {
            id: row.id,
            convexId: row.convex_id,
            name: row.name,
            currency: row.currency,
            icon: row.icon,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            syncStatus: row.sync_status,
            lastSyncedAt: row.last_synced_at,
            deletedAt: row.deleted_at || null,
        };
    }

    /**
     * Clear all accounts (Logout)
     */
    async clearAllAccounts(): Promise<void> {
        await database.waitForReady();
        const db = database.getDb();
        db.executeSync('DELETE FROM accounts');
    }

    /**
     * Map DB row to Account object
     */
    private mapRowToAccountWithBalance(row: any): AccountWithBalance {
        return {
            id: row.id,
            convexId: row.convex_id,
            name: row.name,
            currency: row.currency,
            icon: row.icon,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            syncStatus: row.sync_status,
            lastSyncedAt: row.last_synced_at,
            balance: row.balance || 0,
            deletedAt: row.deleted_at || null,
        };
    }
}

export const accountService = new AccountService();
