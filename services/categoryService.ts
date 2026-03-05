/**
 * Category Service
 * 
 * High-level API for category operations.
 * Handles local storage and queues changes for sync.
 */

import {
    Category,
    CategoryFilters,
    CreateCategoryInput,
    UpdateCategoryInput,
} from '@/types/category';
import { database } from './database';

class CategoryService {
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
     * Create a new category
     */
    async createCategory(input: CreateCategoryInput): Promise<Category> {
        console.log('Creating category with input:', input);

        const db = database.getDb();
        const now = Date.now();

        const category: Category = {
            id: this.generateId(),
            name: input.name,
            type: input.type,
            icon: input.icon || '📦',
            color: input.color || 'categoryGrey',
            budgetRule: input.budgetRule || 'want',
            isMoneyDial: input.isMoneyDial || false,
            isVisible: true,
            isDefault: false,
            sortOrder: input.sortOrder ?? await this.getNextSortOrder(input.type),
            createdAt: now,
            updatedAt: now,
            syncStatus: 'pending',
        };

        console.log('Category object created:', category);

        // Insert into database
        db.executeSync(
            `INSERT INTO categories (
        id, name, type, icon, color, budget_rule, is_money_dial,
        is_visible, is_default, sort_order, sync_status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                category.id,
                category.name,
                category.type,
                category.icon,
                category.color,
                category.budgetRule,
                category.isMoneyDial ? 1 : 0,
                category.isVisible ? 1 : 0,
                category.isDefault ? 1 : 0,
                category.sortOrder,
                category.syncStatus,
                category.createdAt,
                category.updatedAt,
            ]
        );

        console.log('Category inserted into database');

        return category;
    }

    /**
     * Update an existing category
     */
    async updateCategory(
        id: string,
        input: UpdateCategoryInput
    ): Promise<Category | null> {
        const db = database.getDb();
        const now = Date.now();

        // Build update query dynamically
        const updates: string[] = [];
        const values: any[] = [];

        if (input.name !== undefined) {
            updates.push('name = ?');
            values.push(input.name);
        }
        if (input.type !== undefined) {
            updates.push('type = ?');
            values.push(input.type);
        }
        if (input.icon !== undefined) {
            updates.push('icon = ?');
            values.push(input.icon);
        }
        if (input.color !== undefined) {
            updates.push('color = ?');
            values.push(input.color);
        }
        if (input.budgetRule !== undefined) {
            updates.push('budget_rule = ?');
            values.push(input.budgetRule);
        }
        if (input.isMoneyDial !== undefined) {
            updates.push('is_money_dial = ?');
            values.push(input.isMoneyDial ? 1 : 0);
        }
        if (input.isVisible !== undefined) {
            updates.push('is_visible = ?');
            values.push(input.isVisible ? 1 : 0);
        }
        if (input.sortOrder !== undefined) {
            updates.push('sort_order = ?');
            values.push(input.sortOrder);
        }

        if (updates.length === 0) {
            // No changes
            return this.getCategoryById(id);
        }

        // Always update timestamp and sync status
        updates.push('updated_at = ?', 'sync_status = ?');
        values.push(now, 'pending');
        values.push(id);

        db.executeSync(
            `UPDATE categories SET ${updates.join(', ')} WHERE id = ?`,
            values
        );

        return this.getCategoryById(id);
    }

    /**
     * Delete a category (soft delete)
     * Note: Use migrateTransactions first if category has transactions
     */
    async deleteCategory(id: string): Promise<void> {
        const db = database.getDb();

        // Hard delete (since we handle migration separately)
        db.executeSync('DELETE FROM categories WHERE id = ?', [id]);
    }

    /**
     * Get category by ID
     */
    async getCategoryById(id: string): Promise<Category | null> {
        const db = database.getDb();

        const result = db.executeSync(
            'SELECT * FROM categories WHERE id = ?',
            [id]
        );
        const row = result.rows?.[0];

        if (!row) return null;

        return this.mapRowToCategory(row);
    }

    /**
     * Get all categories with optional filters
     */
    async getCategories(filters?: CategoryFilters): Promise<Category[]> {
        // Ensure database is ready before querying
        await database.waitForReady();

        const db = database.getDb();

        let query = 'SELECT * FROM categories WHERE 1=1';
        const params: any[] = [];

        if (filters?.type) {
            query += ' AND type = ?';
            params.push(filters.type);
        }

        if (filters?.isVisible !== undefined) {
            query += ' AND is_visible = ?';
            params.push(filters.isVisible ? 1 : 0);
        }

        if (filters?.searchQuery) {
            query += ' AND name LIKE ?';
            params.push(`%${filters.searchQuery}%`);
        }

        query += ' ORDER BY sort_order ASC, name ASC';

        const result = db.executeSync(query, params);
        return (result.rows || []).map((row: any) => this.mapRowToCategory(row));
    }

    /**
     * Get pending categories for sync
     */
    async getPendingSync(): Promise<Category[]> {
        const db = database.getDb();

        const result = db.executeSync(
            "SELECT * FROM categories WHERE sync_status = 'pending' ORDER BY updated_at ASC"
        );

        return (result.rows || []).map((row: any) => this.mapRowToCategory(row));
    }

    /**
     * Mark category as synced
     */
    async markAsSynced(id: string, convexId: string): Promise<void> {
        const db = database.getDb();
        const now = Date.now();

        db.executeSync(
            'UPDATE categories SET sync_status = ?, convex_id = ? WHERE id = ?',
            ['synced', convexId, id]
        );
    }

    /**
     * Mark category as sync failed
     */
    async markAsFailed(id: string): Promise<void> {
        const db = database.getDb();

        db.executeSync(
            'UPDATE categories SET sync_status = ? WHERE id = ?',
            ['failed', id]
        );
    }

    /**
     * Get transaction count for a category
     */
    async getTransactionCountForCategory(categoryId: string): Promise<number> {
        const db = database.getDb();

        const result = db.executeSync(
            'SELECT COUNT(*) as count FROM transactions WHERE category_id = ?',
            [categoryId]
        );

        return result.rows?.[0]?.count || 0;
    }

    /**
     * Migrate transactions from one category to another
     */
    async migrateTransactions(fromCategoryId: string, toCategoryId: string): Promise<number> {
        const db = database.getDb();
        const now = Date.now();

        // Update all transactions
        db.executeSync(
            'UPDATE transactions SET category_id = ?, updated_at = ?, sync_status = ? WHERE category_id = ?',
            [toCategoryId, now, 'pending', fromCategoryId]
        );

        // Get count of migrated transactions
        const count = await this.getTransactionCountForCategory(toCategoryId);
        return count;
    }

    /**
     * Seed default categories (called on first app launch)
     */
    async seedDefaultCategories(): Promise<void> {
        const existing = await this.getCategories();
        if (existing.length > 0) {
            console.log('Categories already seeded, skipping');
            return;
        }

        const now = Date.now();
        const defaults = [
            // ── Income ──
            { name: "Salary", type: "income" as const, icon: "💰", color: "categoryGreen", budgetRule: "exclude" as const, sortOrder: 0 },
            { name: "Freelance", type: "income" as const, icon: "💻", color: "categoryBlue", budgetRule: "exclude" as const, sortOrder: 1 },
            { name: "Investments", type: "income" as const, icon: "📈", color: "categoryPurple", budgetRule: "exclude" as const, sortOrder: 2 },
            { name: "Gift", type: "income" as const, icon: "🎁", color: "categoryPink", budgetRule: "exclude" as const, sortOrder: 3 },

            // ── Needs ──
            { name: "Rent", type: "expense" as const, icon: "🏠", color: "categoryDeepGreen", budgetRule: "need" as const, sortOrder: 10 },
            { name: "Groceries", type: "expense" as const, icon: "🛒", color: "categoryGreen", budgetRule: "need" as const, sortOrder: 11 },
            { name: "Utilities", type: "expense" as const, icon: "💡", color: "categoryOrange", budgetRule: "need" as const, sortOrder: 12 },
            { name: "Transport", type: "expense" as const, icon: "🚗", color: "categoryBlue", budgetRule: "need" as const, sortOrder: 13 },
            { name: "Healthcare", type: "expense" as const, icon: "🏥", color: "categoryPink", budgetRule: "need" as const, sortOrder: 14 },

            // ── Wants ──
            { name: "Dining Out", type: "expense" as const, icon: "🍔", color: "categoryOrange", budgetRule: "want" as const, sortOrder: 20 },
            { name: "Entertainment", type: "expense" as const, icon: "🎬", color: "categoryPurple", budgetRule: "want" as const, sortOrder: 21 },
            { name: "Shopping", type: "expense" as const, icon: "🛍️", color: "categoryPink", budgetRule: "want" as const, sortOrder: 22 },
            { name: "Travel", type: "expense" as const, icon: "✈️", color: "categoryBlue", budgetRule: "want" as const, sortOrder: 23 },
            { name: "Coffee", type: "expense" as const, icon: "☕", color: "categoryOrange", budgetRule: "want" as const, sortOrder: 24 },
            { name: "Fitness", type: "expense" as const, icon: "💪", color: "categoryGreen", budgetRule: "want" as const, sortOrder: 25 },

            // ── Savings / Exclude ──
            { name: "Savings", type: "expense" as const, icon: "🏦", color: "categoryDeepPurple", budgetRule: "exclude" as const, sortOrder: 30 },
            { name: "Taxes", type: "expense" as const, icon: "📋", color: "categoryGrey", budgetRule: "exclude" as const, sortOrder: 31 },
        ];

        const db = database.getDb();

        for (const def of defaults) {
            // Use deterministic IDs matching the backend seedCategories pattern.
            // This prevents duplicates when both local and remote seeding happen.
            const id = `default-${def.name.toLowerCase().replace(/\s+/g, '-')}`;
            db.executeSync(
                `INSERT INTO categories (
          id, name, type, icon, color, budget_rule, is_money_dial,
          is_visible, is_default, sort_order, sync_status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    id,
                    def.name,
                    def.type,
                    def.icon,
                    def.color,
                    def.budgetRule,
                    0, // isMoneyDial
                    1, // isVisible
                    1, // isDefault
                    def.sortOrder,
                    'pending', // Will sync on next sync cycle
                    now,
                    now,
                ]
            );
        }

        console.log(`Seeded ${defaults.length} default categories`);
    }

    /**
     * Sync local database with remote categories (Pull & Reconcile)
     */
    async syncWithRemote(remoteCategories: Category[]): Promise<void> {
        const db = database.getDb();
        const start = Date.now();

        console.log(`CategoryService: Reconciling ${remoteCategories.length} remote categories`);

        // 1. Map remote IDs for quick lookup
        const remoteLocalIdMap = new Set(remoteCategories.map((c) => c.id));

        // 2. Get all local 'synced' categories
        const localSyncedResult = db.executeSync(
            "SELECT id FROM categories WHERE sync_status = 'synced'"
        );
        const localSynced = localSyncedResult.rows?._array || (localSyncedResult.rows && Array.from(localSyncedResult.rows)) || [];

        // 3. Identify and Delete Orphans
        const orphans: string[] = [];
        for (let i = 0; i < localSynced.length; i++) {
            const cat = localSynced[i];
            if (cat && cat.id && !remoteLocalIdMap.has(cat.id)) {
                orphans.push(cat.id);
            }
        }

        if (orphans.length > 0) {
            console.log(`CategoryService: Found ${orphans.length} orphaned categories to delete`);
            const placeholders = orphans.map(() => '?').join(',');
            db.executeSync(
                `DELETE FROM categories WHERE id IN (${placeholders})`,
                orphans
            );
        }

        // 4. Upsert Remote Categories
        let upsertCount = 0;

        try {
            db.executeSync('BEGIN TRANSACTION');

            for (const remoteCat of remoteCategories) {
                // Check local status to avoid overwriting pending edits
                const existingResult = db.executeSync(
                    'SELECT sync_status FROM categories WHERE id = ?',
                    [remoteCat.id]
                );
                const existing = existingResult.rows?.[0];

                if (existing && existing.sync_status === 'pending') {
                    // Local edit pending. Skip overwriting with server data.
                    continue;
                }

                // Upsert
                db.executeSync(
                    `INSERT OR REPLACE INTO categories (
                        id, convex_id, name, type, icon, color, budget_rule, is_money_dial,
                        is_visible, is_default, sort_order, sync_status, created_at, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        remoteCat.id,
                        remoteCat.convexId,
                        remoteCat.name,
                        remoteCat.type,
                        remoteCat.icon,
                        remoteCat.color,
                        remoteCat.budgetRule,
                        remoteCat.isMoneyDial ? 1 : 0,
                        remoteCat.isVisible ? 1 : 0,
                        remoteCat.isDefault ? 1 : 0,
                        remoteCat.sortOrder,
                        'synced', // matches server
                        remoteCat.createdAt,
                        remoteCat.updatedAt,
                    ]
                );
                upsertCount++;
            }

            db.executeSync('COMMIT');
        } catch (e) {
            console.error('CategoryService: Sync failed, rolling back', e);
            db.executeSync('ROLLBACK');
            throw e;
        }

        console.log(
            `CategoryService: Sync complete. Deleted ${orphans.length}, Upserted ${upsertCount}. Took ${Date.now() - start}ms`
        );
    }

    /**
     * Get next sort order for a category type
     */
    private async getNextSortOrder(type: 'income' | 'expense'): Promise<number> {
        const db = database.getDb();
        const result = db.executeSync(
            'SELECT MAX(sort_order) as max_order FROM categories WHERE type = ?',
            [type]
        );
        const maxOrder = result.rows?.[0]?.max_order ?? -1;
        return maxOrder + 1;
    }

    /**
     * Map database row to Category object
     */
    private mapRowToCategory(row: any): Category {
        return {
            id: row.id,
            convexId: row.convex_id || undefined,
            userId: row.user_id || undefined,
            name: row.name,
            type: row.type,
            icon: row.icon,
            color: row.color,
            budgetRule: row.budget_rule,
            isMoneyDial: Boolean(row.is_money_dial),
            isVisible: Boolean(row.is_visible),
            isDefault: Boolean(row.is_default),
            sortOrder: row.sort_order,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            syncStatus: row.sync_status,
            deletedAt: row.deleted_at || null,
        };
    }

    /**
     * Clear all local categories (Wipe on Logout)
     */
    async clearAllCategories(): Promise<void> {
        const db = database.getDb();
        console.log('CategoryService: Wiping all local categories...');

        db.executeSync('DELETE FROM categories');

        console.log('CategoryService: Wipe complete');
    }
}

export const categoryService = new CategoryService();
