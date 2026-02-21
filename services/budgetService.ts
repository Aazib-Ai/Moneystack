/**
 * Budget Service
 * 
 * Local-first budget management with SQLite.
 * Handles config, periods, category budgets, bills, and overview computation.
 * Follows loanService.ts / goalService.ts patterns.
 */

import {
    Bill,
    BudgetConfig,
    BudgetOverviewData,
    BudgetPeriod,
    BudgetStatusLevel,
    CategoryBudgetSetting,
    CategoryBudgetSummary,
    CreateBillInput,
    UpdateBillInput,
    UpdateBudgetConfigInput,
    UpdateCategoryBudgetInput
} from '@/types/budget';
import { database } from './database';

// Generate a simple UUID
function generateId(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
}

class BudgetService {
    // ─── Config ─────────────────────────────────────────────────

    /**
     * Get or create the user's budget config.
     */
    async getOrCreateConfig(): Promise<BudgetConfig> {
        await database.waitForReady();
        const db = database.getDb();

        const result = db.executeSync('SELECT * FROM budget_config LIMIT 1');
        if (result.rows && result.rows.length > 0) {
            return this.mapConfig(result.rows[0]);
        }

        // Create default config
        const now = Date.now();
        const config: BudgetConfig = {
            id: generateId(),
            userId: '',
            defaultPeriodType: 'monthly',
            periodStartDay: 1,
            needTargetPercent: 50,
            wantTargetPercent: 30,
            excludeTargetPercent: 20,
            currency: 'PKR',
            createdAt: now,
            updatedAt: now,
        };

        db.executeSync(
            `INSERT INTO budget_config (id, user_id, default_period_type, period_start_day, need_target_percent, want_target_percent, exclude_target_percent, currency, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [config.id, config.userId, config.defaultPeriodType, config.periodStartDay, config.needTargetPercent, config.wantTargetPercent, config.excludeTargetPercent, config.currency, config.createdAt, config.updatedAt]
        );

        return config;
    }

    /**
     * Update budget config.
     */
    async updateConfig(input: UpdateBudgetConfigInput): Promise<BudgetConfig> {
        await database.waitForReady();
        const db = database.getDb();
        const config = await this.getOrCreateConfig();

        const needPercent = input.needTargetPercent ?? config.needTargetPercent;
        const wantPercent = input.wantTargetPercent ?? config.wantTargetPercent;
        const excludePercent = 100 - needPercent - wantPercent;

        const now = Date.now();
        db.executeSync(
            `UPDATE budget_config SET 
                default_period_type = ?,
                period_start_day = ?,
                need_target_percent = ?,
                want_target_percent = ?,
                exclude_target_percent = ?,
                currency = ?,
                updated_at = ?
             WHERE id = ?`,
            [
                input.defaultPeriodType ?? config.defaultPeriodType,
                input.periodStartDay ?? config.periodStartDay,
                needPercent,
                wantPercent,
                excludePercent,
                input.currency ?? config.currency,
                now,
                config.id,
            ]
        );

        return this.getOrCreateConfig();
    }

    /**
     * Check if budget has been configured (config exists).
     */
    async isConfigured(): Promise<boolean> {
        await database.waitForReady();
        const db = database.getDb();
        const result = db.executeSync('SELECT COUNT(*) as count FROM budget_config');
        return result.rows?.[0]?.count > 0;
    }

    // ─── Periods ────────────────────────────────────────────────

    /**
     * Get or create the current budget period based on config.
     */
    async getOrCreateCurrentPeriod(): Promise<BudgetPeriod> {
        await database.waitForReady();
        const db = database.getDb();
        const config = await this.getOrCreateConfig();
        const now = Date.now();

        // Check for active period containing today
        const result = db.executeSync(
            'SELECT * FROM budget_periods WHERE start_date <= ? AND end_date >= ? ORDER BY start_date DESC LIMIT 1',
            [now, now]
        );

        if (result.rows && result.rows.length > 0) {
            return this.mapPeriod(result.rows[0]);
        }

        // Create new period
        const { start, end, label } = this.computePeriodBounds(config, new Date());
        const period: BudgetPeriod = {
            id: generateId(),
            userId: config.userId,
            startDate: start,
            endDate: end,
            type: config.defaultPeriodType,
            displayLabel: label,
            createdAt: now,
            updatedAt: now,
        };

        db.executeSync(
            `INSERT INTO budget_periods (id, user_id, start_date, end_date, type, display_label, manual_income_override, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [period.id, period.userId, period.startDate, period.endDate, period.type, period.displayLabel, null, period.createdAt, period.updatedAt]
        );

        return period;
    }

    /**
     * Update income override for a specific period.
     */
    async setIncomeOverride(periodId: string, amount: number): Promise<void> {
        await database.waitForReady();
        const db = database.getDb();
        db.executeSync(
            'UPDATE budget_periods SET manual_income_override = ?, updated_at = ? WHERE id = ?',
            [amount, Date.now(), periodId]
        );
    }

    /**
     * Compute income baseline for a period.
     * Priority: manual override → rolling average → 0
     */
    async computeIncomeBaseline(period: BudgetPeriod): Promise<number> {
        if (period.manualIncomeOverride && period.manualIncomeOverride > 0) {
            return period.manualIncomeOverride;
        }

        await database.waitForReady();
        const db = database.getDb();

        // Compute rolling average from last 3 months of income
        const threeMonthsAgo = period.startDate - (90 * 24 * 60 * 60 * 1000);
        const result = db.executeSync(
            `SELECT SUM(t.amount) as total, COUNT(DISTINCT strftime('%Y-%m', t.date / 1000, 'unixepoch')) as months
             FROM transactions t
             JOIN categories c ON t.category_id = c.id
             WHERE c.type = 'income' AND t.date >= ? AND t.date <= ? AND t.deleted_at IS NULL`,
            [threeMonthsAgo, period.startDate]
        );

        const row = result.rows?.[0];
        if (row && row.total && row.months > 0) {
            return Math.round(row.total / row.months);
        }

        return 0;
    }

    // ─── Category Budget Settings ───────────────────────────────

    /**
     * Get budget setting for a specific category.
     */
    async getCategoryBudgetSetting(categoryId: string): Promise<CategoryBudgetSetting | null> {
        await database.waitForReady();
        const db = database.getDb();
        const result = db.executeSync(
            'SELECT * FROM category_budget_settings WHERE category_id = ?',
            [categoryId]
        );
        if (result.rows && result.rows.length > 0) {
            return this.mapCategoryBudgetSetting(result.rows[0]);
        }
        return null;
    }

    /**
     * Get all category budget settings.
     */
    async getAllCategoryBudgetSettings(): Promise<CategoryBudgetSetting[]> {
        await database.waitForReady();
        const db = database.getDb();
        const result = db.executeSync('SELECT * FROM category_budget_settings');
        return (result.rows || []).map(this.mapCategoryBudgetSetting);
    }

    /**
     * Create or update a category budget setting.
     */
    async upsertCategoryBudget(input: UpdateCategoryBudgetInput): Promise<CategoryBudgetSetting> {
        await database.waitForReady();
        const db = database.getDb();
        const now = Date.now();
        const existing = await this.getCategoryBudgetSetting(input.categoryId);

        if (existing) {
            db.executeSync(
                `UPDATE category_budget_settings SET 
                    mode = ?, fixed_amount = ?, percent_of_income = ?,
                    include_bills_in_budget = ?, rollover_enabled = ?,
                    priority = ?, updated_at = ?
                 WHERE category_id = ?`,
                [
                    input.mode,
                    input.fixedAmount ?? null,
                    input.percentOfIncome ?? null,
                    input.includeBillsInBudget ? 1 : 0,
                    input.rolloverEnabled ? 1 : 0,
                    input.priority ?? existing.priority,
                    now,
                    input.categoryId,
                ]
            );
        } else {
            const id = generateId();
            db.executeSync(
                `INSERT INTO category_budget_settings (id, user_id, category_id, mode, fixed_amount, percent_of_income, include_bills_in_budget, rollover_enabled, priority, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    id, '', input.categoryId, input.mode,
                    input.fixedAmount ?? null,
                    input.percentOfIncome ?? null,
                    input.includeBillsInBudget ? 1 : 0,
                    input.rolloverEnabled ? 1 : 0,
                    input.priority ?? 'normal',
                    now, now,
                ]
            );
        }

        return (await this.getCategoryBudgetSetting(input.categoryId))!;
    }

    // ─── Bills ──────────────────────────────────────────────────

    /**
     * Get all active bills, optionally filtered by category.
     */
    async getBills(categoryId?: string): Promise<Bill[]> {
        await database.waitForReady();
        const db = database.getDb();
        let query = 'SELECT * FROM bills WHERE deleted_at IS NULL AND is_active = 1';
        const params: any[] = [];

        if (categoryId) {
            query += ' AND category_id = ?';
            params.push(categoryId);
        }

        query += ' ORDER BY period_anchor_date ASC';
        const result = db.executeSync(query, params);
        return (result.rows || []).map(this.mapBill);
    }

    /**
     * Create a new bill.
     */
    async createBill(input: CreateBillInput): Promise<Bill> {
        await database.waitForReady();
        const db = database.getDb();
        const now = Date.now();
        const id = generateId();

        db.executeSync(
            `INSERT INTO bills (id, user_id, category_id, name, amount, recurrence, period_anchor_date, is_system_locked, linked_loan_id, linked_goal_id, is_active, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id, '', input.categoryId, input.name, input.amount,
                input.recurrence, input.periodAnchorDate,
                input.isSystemLocked ? 1 : 0,
                input.linkedLoanId ?? null,
                input.linkedGoalId ?? null,
                1, now, now,
            ]
        );

        const result = db.executeSync('SELECT * FROM bills WHERE id = ?', [id]);
        return this.mapBill(result.rows[0]);
    }

    /**
     * Update a bill. System-locked bills cannot be modified.
     */
    async updateBill(id: string, input: UpdateBillInput): Promise<void> {
        await database.waitForReady();
        const db = database.getDb();

        // Check if system locked
        const existing = db.executeSync('SELECT is_system_locked FROM bills WHERE id = ?', [id]);
        if (existing.rows?.[0]?.is_system_locked) {
            throw new Error('Cannot modify system-locked bill (EMI or goal)');
        }

        const sets: string[] = [];
        const params: any[] = [];

        if (input.name !== undefined) { sets.push('name = ?'); params.push(input.name); }
        if (input.amount !== undefined) { sets.push('amount = ?'); params.push(input.amount); }
        if (input.recurrence !== undefined) { sets.push('recurrence = ?'); params.push(input.recurrence); }
        if (input.periodAnchorDate !== undefined) { sets.push('period_anchor_date = ?'); params.push(input.periodAnchorDate); }
        if (input.isActive !== undefined) { sets.push('is_active = ?'); params.push(input.isActive ? 1 : 0); }

        if (sets.length === 0) return;

        sets.push('updated_at = ?');
        params.push(Date.now());
        params.push(id);

        db.executeSync(`UPDATE bills SET ${sets.join(', ')} WHERE id = ?`, params);
    }

    /**
     * Soft delete a bill. System-locked bills cannot be deleted.
     */
    async deleteBill(id: string): Promise<void> {
        await database.waitForReady();
        const db = database.getDb();

        const existing = db.executeSync('SELECT is_system_locked FROM bills WHERE id = ?', [id]);
        if (existing.rows?.[0]?.is_system_locked) {
            throw new Error('Cannot delete system-locked bill (EMI or goal)');
        }

        db.executeSync(
            'UPDATE bills SET deleted_at = ?, updated_at = ? WHERE id = ?',
            [Date.now(), Date.now(), id]
        );
    }

    // ─── Budget Overview Computation ────────────────────────────

    /**
     * Compute full budget overview for the current period.
     */
    async getBudgetOverview(): Promise<BudgetOverviewData> {
        await database.waitForReady();
        const db = database.getDb();

        const config = await this.getOrCreateConfig();
        const period = await this.getOrCreateCurrentPeriod();
        const incomeBaseline = await this.computeIncomeBaseline(period);

        // 50/30/20 targets
        const needTargetAmount = Math.round(incomeBaseline * config.needTargetPercent / 100);
        const wantTargetAmount = Math.round(incomeBaseline * config.wantTargetPercent / 100);
        const excludeTargetAmount = Math.round(incomeBaseline * config.excludeTargetPercent / 100);

        // Get all expense categories with their budget rules
        const categoriesResult = db.executeSync(
            "SELECT * FROM categories WHERE type = 'expense' AND deleted_at IS NULL"
        );
        const categories = categoriesResult.rows || [];

        // Get all category budget settings
        const settings = await this.getAllCategoryBudgetSettings();
        const settingsMap = new Map(settings.map(s => [s.categoryId, s]));

        // Compute actual spend per category for this period
        const spendResult = db.executeSync(
            `SELECT category_id, SUM(amount) as total_spent
             FROM transactions
             WHERE type = 'expense' AND date >= ? AND date <= ? AND deleted_at IS NULL
             GROUP BY category_id`,
            [period.startDate, period.endDate]
        );
        const spendMap = new Map<string, number>();
        (spendResult.rows || []).forEach((row: any) => {
            spendMap.set(row.category_id, row.total_spent || 0);
        });

        // Compute actual income for this period
        const incomeResult = db.executeSync(
            `SELECT SUM(amount) as total_income
             FROM transactions
             WHERE type = 'income' AND date >= ? AND date <= ? AND deleted_at IS NULL`,
            [period.startDate, period.endDate]
        );
        const actualIncome = incomeResult.rows?.[0]?.total_income || 0;

        // Get bills
        const bills = await this.getBills();
        const billsByCategory = new Map<string, number>();
        bills.forEach(bill => {
            const current = billsByCategory.get(bill.categoryId) || 0;
            billsByCategory.set(bill.categoryId, current + bill.amount);
        });

        // Build category summaries
        const needsSummaries: CategoryBudgetSummary[] = [];
        const wantsSummaries: CategoryBudgetSummary[] = [];
        const problemCategories: CategoryBudgetSummary[] = [];

        let totalActualNeeds = 0;
        let totalActualWants = 0;
        let totalActualExclude = 0;

        for (const cat of categories) {
            const setting = settingsMap.get(cat.id);
            const actualSpent = spendMap.get(cat.id) || 0;
            const billsTotal = billsByCategory.get(cat.id) || 0;

            // Compute budgeted amount based on mode
            let budgetedAmount = 0;
            const mode = setting?.mode || 'off';

            if (mode === 'fixed') {
                budgetedAmount = setting?.fixedAmount || 0;
            } else if (mode === 'percent_of_income') {
                budgetedAmount = Math.round(incomeBaseline * (setting?.percentOfIncome || 0) / 100);
            } else if (mode === 'bill_based') {
                budgetedAmount = billsTotal + (setting?.fixedAmount || 0); // bills + buffer
            }

            const rolledOverAmount = 0; // TODO: compute from previous period
            const effectiveBudget = budgetedAmount + rolledOverAmount;
            const remainingAmount = effectiveBudget - actualSpent;
            const percentUsed = effectiveBudget > 0 ? Math.round((actualSpent / effectiveBudget) * 100) : 0;

            let status: BudgetStatusLevel = 'under';
            if (effectiveBudget > 0) {
                if (actualSpent > effectiveBudget) status = 'over';
                else if (actualSpent >= 0.8 * effectiveBudget) status = 'approaching';
            }

            const summary: CategoryBudgetSummary = {
                categoryId: cat.id,
                categoryName: cat.name,
                categoryIcon: cat.icon,
                categoryColor: cat.color,
                budgetRule: cat.budget_rule,
                mode,
                budgetedAmount,
                rolledOverAmount,
                effectiveBudget,
                actualSpent,
                remainingAmount,
                percentUsed,
                status,
                rolloverEnabled: setting?.rolloverEnabled || false,
                priority: setting?.priority || 'normal',
                billsTotal,
            };

            // Aggregate by budget rule
            if (cat.budget_rule === 'need') {
                needsSummaries.push(summary);
                totalActualNeeds += actualSpent;
            } else if (cat.budget_rule === 'want') {
                wantsSummaries.push(summary);
                totalActualWants += actualSpent;
                if (summary.priority === 'problem_category') {
                    problemCategories.push(summary);
                }
            } else {
                totalActualExclude += actualSpent;
            }
        }

        // Bills summary
        const totalBillsAmount = bills.reduce((sum, b) => sum + b.amount, 0);
        const billsPaid = bills.filter(b => b.paidTransactionId).length;
        const billsUpcoming = bills.filter(b => !b.paidTransactionId).length;

        return {
            period,
            config,
            incomeBaseline: incomeBaseline || actualIncome,
            needTargetAmount,
            wantTargetAmount,
            excludeTargetAmount,
            totalActualNeeds,
            totalActualWants,
            totalActualExclude,
            needsSummaries,
            wantsSummaries,
            problemCategories,
            bills,
            totalBillsAmount,
            billsPaid,
            billsUpcoming,
        };
    }

    // ─── Period Bounds Helpers ───────────────────────────────────

    private computePeriodBounds(config: BudgetConfig, now: Date): { start: number; end: number; label: string } {
        if (config.defaultPeriodType === 'weekly') {
            const day = now.getDay();
            const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Monday start
            const start = new Date(now.getFullYear(), now.getMonth(), diff);
            start.setHours(0, 0, 0, 0);
            const end = new Date(start);
            end.setDate(end.getDate() + 6);
            end.setHours(23, 59, 59, 999);

            const startLabel = start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            const endLabel = end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

            return {
                start: start.getTime(),
                end: end.getTime(),
                label: `Week of ${startLabel}–${endLabel}`,
            };
        }

        // Monthly (default)
        const startDay = config.periodStartDay || 1;
        let year = now.getFullYear();
        let month = now.getMonth();

        // If we haven't reached the start day yet this month, the period started last month
        if (now.getDate() < startDay) {
            month -= 1;
            if (month < 0) {
                month = 11;
                year -= 1;
            }
        }

        const start = new Date(year, month, startDay, 0, 0, 0, 0);
        let endMonth = month + 1;
        let endYear = year;
        if (endMonth > 11) {
            endMonth = 0;
            endYear += 1;
        }
        const end = new Date(endYear, endMonth, startDay - 1, 23, 59, 59, 999);

        const label = start.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

        return {
            start: start.getTime(),
            end: end.getTime(),
            label,
        };
    }

    // ─── Row Mappers ────────────────────────────────────────────

    private mapConfig(row: any): BudgetConfig {
        return {
            id: row.id,
            userId: row.user_id || '',
            defaultPeriodType: row.default_period_type,
            periodStartDay: row.period_start_day,
            needTargetPercent: row.need_target_percent,
            wantTargetPercent: row.want_target_percent,
            excludeTargetPercent: row.exclude_target_percent,
            currency: row.currency,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        };
    }

    private mapPeriod(row: any): BudgetPeriod {
        return {
            id: row.id,
            userId: row.user_id || '',
            startDate: row.start_date,
            endDate: row.end_date,
            type: row.type,
            displayLabel: row.display_label,
            manualIncomeOverride: row.manual_income_override ?? undefined,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        };
    }

    private mapCategoryBudgetSetting(row: any): CategoryBudgetSetting {
        return {
            id: row.id,
            userId: row.user_id || '',
            categoryId: row.category_id,
            mode: row.mode,
            fixedAmount: row.fixed_amount ?? undefined,
            percentOfIncome: row.percent_of_income ?? undefined,
            includeBillsInBudget: !!row.include_bills_in_budget,
            rolloverEnabled: !!row.rollover_enabled,
            priority: row.priority,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        };
    }

    private mapBill(row: any): Bill {
        return {
            id: row.id,
            userId: row.user_id || '',
            categoryId: row.category_id,
            name: row.name,
            amount: row.amount,
            recurrence: row.recurrence,
            periodAnchorDate: row.period_anchor_date,
            isSystemLocked: !!row.is_system_locked,
            linkedLoanId: row.linked_loan_id ?? undefined,
            linkedGoalId: row.linked_goal_id ?? undefined,
            isActive: !!row.is_active,
            paidTransactionId: row.paid_transaction_id ?? undefined,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            deletedAt: row.deleted_at ?? null,
        };
    }
}

export const budgetService = new BudgetService();
