/**
 * Bill Service
 *
 * High-level API for Bills operations.
 * Handles local storage and queues changes for sync.
 */

import { Bill } from '@/types/budget';
import { database } from './database';

class BillService {
    private generateId(): string {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
            const r = (Math.random() * 16) | 0;
            const v = c === 'x' ? r : (r & 0x3) | 0x8;
            return v.toString(16);
        });
    }

    async getBills(): Promise<Bill[]> {
        await database.waitForReady();
        const db = database.getDb();
        const result = db.executeSync('SELECT * FROM bills WHERE deleted_at IS NULL ORDER BY period_anchor_date ASC');
        return (result.rows || []).map((row: any) => this.mapRowToBill(row));
    }

    async getBillsForCategory(categoryId: string): Promise<Bill[]> {
        await database.waitForReady();
        const db = database.getDb();
        const result = db.executeSync('SELECT * FROM bills WHERE category_id = ? AND deleted_at IS NULL ORDER BY period_anchor_date ASC', [categoryId]);
        return (result.rows || []).map((row: any) => this.mapRowToBill(row));
    }

    async getBillById(id: string): Promise<Bill | null> {
        await database.waitForReady();
        const db = database.getDb();
        const result = db.executeSync('SELECT * FROM bills WHERE id = ?', [id]);
        const row = result.rows?.[0];
        if (!row) return null;
        return this.mapRowToBill(row);
    }

    async createBill(bill: Omit<Bill, 'id' | 'createdAt' | 'updatedAt' | 'syncStatus'>): Promise<Bill> {
        await database.waitForReady();
        const db = database.getDb();
        const now = Date.now();
        const id = this.generateId();

        db.executeSync(
            `INSERT INTO bills (
                id, category_id, name, amount, recurrence, period_anchor_date, 
                is_system_locked, linked_loan_id, linked_goal_id, is_active, 
                created_at, updated_at, sync_status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id, bill.categoryId, bill.name, bill.amount, bill.recurrence, bill.periodAnchorDate,
                bill.isSystemLocked ? 1 : 0, bill.linkedLoanId || null, bill.linkedGoalId || null,
                bill.isActive ? 1 : 0, now, now, 'pending'
            ]
        );

        return (await this.getBillById(id))!;
    }

    async updateBill(id: string, params: Partial<Bill>): Promise<Bill | null> {
        await database.waitForReady();
        const db = database.getDb();
        const now = Date.now();

        const existing = await this.getBillById(id);
        if (!existing) return null;

        // System locked bills shouldn't be fully updatable by user, but let's allow service-level updates
        const updates: string[] = [];
        const values: any[] = [];

        if (params.name !== undefined) { updates.push('name = ?'); values.push(params.name); }
        if (params.amount !== undefined) { updates.push('amount = ?'); values.push(params.amount); }
        if (params.recurrence !== undefined) { updates.push('recurrence = ?'); values.push(params.recurrence); }
        if (params.periodAnchorDate !== undefined) { updates.push('period_anchor_date = ?'); values.push(params.periodAnchorDate); }
        if (params.isActive !== undefined) { updates.push('is_active = ?'); values.push(params.isActive ? 1 : 0); }

        if (updates.length === 0) return existing;

        updates.push('updated_at = ?', 'sync_status = ?');
        values.push(now, 'pending');
        values.push(id);

        db.executeSync(`UPDATE bills SET ${updates.join(', ')} WHERE id = ?`, values);
        return this.getBillById(id);
    }

    async deleteBill(id: string): Promise<void> {
        await database.waitForReady();
        const db = database.getDb();
        const now = Date.now();
        db.executeSync('UPDATE bills SET deleted_at = ?, updated_at = ?, sync_status = ? WHERE id = ?', [now, now, 'pending', id]);
    }

    private mapRowToBill(row: any): Bill {
        return {
            id: row.id,
            convexId: row.convex_id || undefined,
            categoryId: row.category_id,
            name: row.name,
            amount: row.amount,
            recurrence: row.recurrence,
            periodAnchorDate: row.period_anchor_date,
            isSystemLocked: Boolean(row.is_system_locked),
            linkedLoanId: row.linked_loan_id || undefined,
            linkedGoalId: row.linked_goal_id || undefined,
            isActive: Boolean(row.is_active),
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            syncStatus: row.sync_status,
            deletedAt: row.deleted_at || null,
        };
    }
}

export const billService = new BillService();
