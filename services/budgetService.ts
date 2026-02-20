/**
 * Budget Service
 *
 * High-level API for Budget Configuration, Periods, and Category Budget Settings.
 * Handles local storage and queues changes for sync.
 */

import {
    BudgetConfig,
    BudgetPeriod,
    BudgetPeriodType,
    CategoryBudgetSetting,
} from '@/types/budget';
import { database } from './database';

class BudgetService {
    private generateId(): string {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
            const r = (Math.random() * 16) | 0;
            const v = c === 'x' ? r : (r & 0x3) | 0x8;
            return v.toString(16);
        });
    }

    // --- Budget Config --- //

    async getBudgetConfig(): Promise<BudgetConfig | null> {
        await database.waitForReady();
        const db = database.getDb();
        const result = db.executeSync('SELECT * FROM budget_configs LIMIT 1');
        const row = result.rows?.[0];

        if (!row) return null;

        return {
            id: row.id,
            convexId: row.convex_id || undefined,
            defaultPeriodType: row.default_period_type as BudgetPeriodType,
            periodStartDay: row.period_start_day || undefined,
            needTargetPercent: row.need_target_percent,
            wantTargetPercent: row.want_target_percent,
            excludeTargetPercent: 100 - row.need_target_percent - row.want_target_percent,
            currency: row.currency,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            syncStatus: row.sync_status,
            deletedAt: row.deleted_at || null,
        };
    }

    async upsertBudgetConfig(params: Partial<BudgetConfig>): Promise<BudgetConfig> {
        await database.waitForReady();
        const db = database.getDb();
        const now = Date.now();
        const existing = await this.getBudgetConfig();

        if (existing) {
            const updates: string[] = [];
            const values: any[] = [];

            if (params.defaultPeriodType) { updates.push('default_period_type = ?'); values.push(params.defaultPeriodType); }
            if (params.periodStartDay !== undefined) { updates.push('period_start_day = ?'); values.push(params.periodStartDay); }
            if (params.needTargetPercent !== undefined) { updates.push('need_target_percent = ?'); values.push(params.needTargetPercent); }
            if (params.wantTargetPercent !== undefined) { updates.push('want_target_percent = ?'); values.push(params.wantTargetPercent); }
            if (params.currency) { updates.push('currency = ?'); values.push(params.currency); }

            updates.push('updated_at = ?', 'sync_status = ?');
            values.push(now, 'pending');
            values.push(existing.id);

            db.executeSync(`UPDATE budget_configs SET ${updates.join(', ')} WHERE id = ?`, values);
            return (await this.getBudgetConfig())!;
        } else {
            const id = this.generateId();
            const config = {
                id,
                defaultPeriodType: params.defaultPeriodType || 'monthly',
                periodStartDay: params.periodStartDay || 1,
                needTargetPercent: params.needTargetPercent ?? 50,
                wantTargetPercent: params.wantTargetPercent ?? 30,
                currency: params.currency || 'PKR',
                createdAt: now,
                updatedAt: now,
                syncStatus: 'pending' as const,
            };

            db.executeSync(
                `INSERT INTO budget_configs (id, default_period_type, period_start_day, need_target_percent, want_target_percent, currency, created_at, updated_at, sync_status) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    config.id, config.defaultPeriodType, config.periodStartDay,
                    config.needTargetPercent, config.wantTargetPercent, config.currency,
                    config.createdAt, config.updatedAt, config.syncStatus
                ]
            );
            return (await this.getBudgetConfig())!;
        }
    }

    // --- Budget Periods --- //

    async getPeriods(): Promise<BudgetPeriod[]> {
        await database.waitForReady();
        const db = database.getDb();
        const result = db.executeSync('SELECT * FROM budget_periods ORDER BY start_date DESC');
        return (result.rows || []).map((row: any) => ({
            id: row.id,
            convexId: row.convex_id || undefined,
            startDate: row.start_date,
            endDate: row.end_date,
            type: row.type as BudgetPeriodType,
            displayLabel: row.display_label,
            manualIncomeOverride: row.manual_income_override || undefined,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            syncStatus: row.sync_status,
            deletedAt: row.deleted_at || null,
        }));
    }

    async createPeriod(period: Omit<BudgetPeriod, 'id' | 'createdAt' | 'updatedAt' | 'syncStatus'>): Promise<BudgetPeriod> {
        await database.waitForReady();
        const db = database.getDb();
        const now = Date.now();
        const id = this.generateId();

        db.executeSync(
            `INSERT INTO budget_periods (id, start_date, end_date, type, display_label, manual_income_override, created_at, updated_at, sync_status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id, period.startDate, period.endDate, period.type, period.displayLabel,
                period.manualIncomeOverride || null, now, now, 'pending'
            ]
        );

        return (await this.getPeriodById(id))!;
    }

    async updatePeriod(id: string, params: Partial<BudgetPeriod>): Promise<BudgetPeriod | null> {
        await database.waitForReady();
        const db = database.getDb();
        const now = Date.now();
        const updates: string[] = [];
        const values: any[] = [];

        if (params.manualIncomeOverride !== undefined) {
            updates.push('manual_income_override = ?');
            values.push(params.manualIncomeOverride);
        }

        if (updates.length === 0) return this.getPeriodById(id);

        updates.push('updated_at = ?', 'sync_status = ?');
        values.push(now, 'pending');
        values.push(id);

        db.executeSync(`UPDATE budget_periods SET ${updates.join(', ')} WHERE id = ?`, values);
        return this.getPeriodById(id);
    }

    async getPeriodById(id: string): Promise<BudgetPeriod | null> {
        await database.waitForReady();
        const db = database.getDb();
        const result = db.executeSync('SELECT * FROM budget_periods WHERE id = ?', [id]);
        const row = result.rows?.[0];
        if (!row) return null;
        return {
            id: row.id,
            convexId: row.convex_id || undefined,
            startDate: row.start_date,
            endDate: row.end_date,
            type: row.type as BudgetPeriodType,
            displayLabel: row.display_label,
            manualIncomeOverride: row.manual_income_override || undefined,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            syncStatus: row.sync_status,
            deletedAt: row.deleted_at || null,
        };
    }

    // --- Category Budget Settings --- //

    async getCategorySettings(): Promise<CategoryBudgetSetting[]> {
        await database.waitForReady();
        const db = database.getDb();
        const result = db.executeSync('SELECT * FROM category_budget_settings');
        return (result.rows || []).map(this.mapRowToCategorySetting);
    }

    async getCategorySetting(categoryId: string): Promise<CategoryBudgetSetting | null> {
        await database.waitForReady();
        const db = database.getDb();
        const result = db.executeSync('SELECT * FROM category_budget_settings WHERE category_id = ?', [categoryId]);
        const row = result.rows?.[0];
        if (!row) return null;
        return this.mapRowToCategorySetting(row);
    }

    async upsertCategorySetting(categoryId: string, params: Partial<CategoryBudgetSetting>): Promise<CategoryBudgetSetting> {
        await database.waitForReady();
        const db = database.getDb();
        const now = Date.now();
        const existing = await this.getCategorySetting(categoryId);

        if (existing) {
            const updates: string[] = [];
            const values: any[] = [];

            if (params.mode) { updates.push('mode = ?'); values.push(params.mode); }
            if (params.fixedAmount !== undefined) { updates.push('fixed_amount = ?'); values.push(params.fixedAmount); }
            if (params.percentOfIncome !== undefined) { updates.push('percent_of_income = ?'); values.push(params.percentOfIncome); }
            if (params.includeBillsInBudget !== undefined) { updates.push('include_bills_in_budget = ?'); values.push(params.includeBillsInBudget ? 1 : 0); }
            if (params.rolloverEnabled !== undefined) { updates.push('rollover_enabled = ?'); values.push(params.rolloverEnabled ? 1 : 0); }
            if (params.priority) { updates.push('priority = ?'); values.push(params.priority); }

            updates.push('updated_at = ?', 'sync_status = ?');
            values.push(now, 'pending');
            values.push(existing.id);

            db.executeSync(`UPDATE category_budget_settings SET ${updates.join(', ')} WHERE id = ?`, values);
            return (await this.getCategorySetting(categoryId))!;
        } else {
            const id = this.generateId();
            db.executeSync(
                `INSERT INTO category_budget_settings (
                    id, category_id, mode, fixed_amount, percent_of_income, 
                    include_bills_in_budget, rollover_enabled, priority, 
                    created_at, updated_at, sync_status
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    id, categoryId, params.mode || 'off', params.fixedAmount || null, params.percentOfIncome || null,
                    params.includeBillsInBudget ? 1 : 0, params.rolloverEnabled ? 1 : 0, params.priority || 'normal',
                    now, now, 'pending'
                ]
            );
            return (await this.getCategorySetting(categoryId))!;
        }
    }

    private mapRowToCategorySetting(row: any): CategoryBudgetSetting {
        return {
            id: row.id,
            convexId: row.convex_id || undefined,
            categoryId: row.category_id,
            mode: row.mode,
            fixedAmount: row.fixed_amount || undefined,
            percentOfIncome: row.percent_of_income || undefined,
            includeBillsInBudget: Boolean(row.include_bills_in_budget),
            rolloverEnabled: Boolean(row.rollover_enabled),
            priority: row.priority,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            syncStatus: row.sync_status,
            deletedAt: row.deleted_at || null,
        };
    }
}

export const budgetService = new BudgetService();
