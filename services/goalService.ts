/**
 * Goal Service
 * 
 * High-level API for goal operations.
 * Handles local storage, virtual envelope allocations, pacing calculations,
 * and progress derivation from linked accounts/loans.
 */

import {
    CreateGoalInput,
    Goal,
    GoalAllocation,
    GoalsSummary,
    GoalWithProgress,
    PacingStatus,
    UpdateGoalInput,
} from '@/types/goal';
import * as Crypto from 'expo-crypto';
import { accountService } from './accountService';
import { database } from './database';
import { loanService } from './loanService';

class GoalService {
    // Generate UUID v4
    generateId(): string {
        return Crypto.randomUUID();
    }

    async createGoal(input: CreateGoalInput): Promise<Goal> {
        await database.waitForReady();
        const db = database.getDb();
        const now = Date.now();
        const id = this.generateId();

        const goal: Goal = {
            id,
            type: input.type,
            name: input.name,
            targetAmount: input.targetAmount,
            targetDate: input.targetDate,
            currency: input.currency || 'PKR',
            fundingSourceType: input.fundingSourceType,
            fundingSourceId: input.fundingSourceId,
            status: 'active',
            icon: input.icon || '🎯',
            createdAt: now,
            updatedAt: now,
            syncStatus: 'pending',
        };

        db.executeSync(
            `INSERT INTO goals (id, type, name, target_amount, target_date, currency, funding_source_type, funding_source_id, status, icon, created_at, updated_at, sync_status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                goal.id,
                goal.type,
                goal.name,
                goal.targetAmount,
                goal.targetDate || null,
                goal.currency,
                goal.fundingSourceType,
                goal.fundingSourceId,
                goal.status,
                goal.icon,
                goal.createdAt,
                goal.updatedAt,
                goal.syncStatus,
            ]
        );

        // Create initial allocation for savings goals
        if (input.type === 'savings' && input.initialAllocation && input.initialAllocation > 0) {
            await this.setAllocation(id, input.fundingSourceId, input.initialAllocation);
        }

        return goal;
    }

    async getGoals(): Promise<GoalWithProgress[]> {
        await database.waitForReady();
        const db = database.getDb();
        const result = db.executeSync(
            `SELECT * FROM goals WHERE deleted_at IS NULL AND status != 'cancelled' ORDER BY created_at DESC`
        );

        const goals: GoalWithProgress[] = [];
        if (result.rows && result.rows.length > 0) {
            for (const row of result.rows) {
                const goal = this.mapRowToGoal(row);
                const withProgress = await this.computeProgress(goal);
                goals.push(withProgress);
            }
        }
        return goals;
    }

    async getGoalById(id: string): Promise<GoalWithProgress | null> {
        await database.waitForReady();
        const db = database.getDb();
        const result = db.executeSync(
            `SELECT * FROM goals WHERE id = ? AND deleted_at IS NULL`,
            [id]
        );
        if (!result.rows || result.rows.length === 0) return null;
        const goal = this.mapRowToGoal(result.rows[0]);
        return this.computeProgress(goal);
    }

    async updateGoal(id: string, input: UpdateGoalInput): Promise<Goal | null> {
        await database.waitForReady();
        const db = database.getDb();
        const now = Date.now();
        const setClauses: string[] = [];
        const values: any[] = [];

        if (input.name !== undefined) {
            setClauses.push('name = ?');
            values.push(input.name);
        }
        if (input.targetAmount !== undefined) {
            setClauses.push('target_amount = ?');
            values.push(input.targetAmount);
        }
        if (input.targetDate !== undefined) {
            setClauses.push('target_date = ?');
            values.push(input.targetDate);
        }
        if (input.icon !== undefined) {
            setClauses.push('icon = ?');
            values.push(input.icon);
        }
        if (input.status !== undefined) {
            setClauses.push('status = ?');
            values.push(input.status);
        }

        setClauses.push('updated_at = ?');
        values.push(now);
        setClauses.push("sync_status = 'pending'");

        values.push(id);

        db.executeSync(
            `UPDATE goals SET ${setClauses.join(', ')} WHERE id = ? AND deleted_at IS NULL`,
            values
        );

        return this.getGoalById(id) as any;
    }

    async deleteGoal(id: string): Promise<void> {
        await database.waitForReady();
        const db = database.getDb();
        const now = Date.now();
        db.executeSync(
            `UPDATE goals SET deleted_at = ?, updated_at = ?, sync_status = 'pending' WHERE id = ?`,
            [now, now, id]
        );
        // Also soft-delete allocations for this goal
        db.executeSync(
            `UPDATE goal_allocations SET deleted_at = ?, updated_at = ?, sync_status = 'pending' WHERE goal_id = ? AND deleted_at IS NULL`,
            [now, now, id]
        );
    }

    // Archive a completed goal
    async archiveGoal(id: string): Promise<void> {
        await this.updateGoal(id, { status: 'archived' });
    }

    // Mark a goal as completed
    async completeGoal(id: string): Promise<void> {
        await this.updateGoal(id, { status: 'completed' });
    }

    async setAllocation(goalId: string, accountId: string, amount: number): Promise<GoalAllocation> {
        await database.waitForReady();
        const db = database.getDb();
        const now = Date.now();

        // Check if allocation exists
        const existing = db.executeSync(
            `SELECT * FROM goal_allocations WHERE goal_id = ? AND account_id = ? AND deleted_at IS NULL`,
            [goalId, accountId]
        );

        if (existing.rows && existing.rows.length > 0) {
            // Update existing
            db.executeSync(
                `UPDATE goal_allocations SET allocated_amount = ?, updated_at = ?, sync_status = 'pending' WHERE goal_id = ? AND account_id = ? AND deleted_at IS NULL`,
                [amount, now, goalId, accountId]
            );
            return this.mapRowToAllocation({
                ...existing.rows[0],
                allocated_amount: amount,
                updated_at: now,
            });
        } else {
            // Create new
            const id = this.generateId();
            db.executeSync(
                `INSERT INTO goal_allocations (id, goal_id, account_id, allocated_amount, created_at, updated_at, sync_status)
                 VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
                [id, goalId, accountId, amount, now, now]
            );
            return {
                id,
                goalId,
                accountId,
                allocatedAmount: amount,
                createdAt: now,
                updatedAt: now,
                syncStatus: 'pending',
            };
        }
    }

    async getAllocationForGoal(goalId: string): Promise<GoalAllocation | null> {
        await database.waitForReady();
        const db = database.getDb();
        const result = db.executeSync(
            `SELECT * FROM goal_allocations WHERE goal_id = ? AND deleted_at IS NULL LIMIT 1`,
            [goalId]
        );
        if (!result.rows || result.rows.length === 0) return null;
        return this.mapRowToAllocation(result.rows[0]);
    }

    async getAllocationsForAccount(accountId: string): Promise<GoalAllocation[]> {
        await database.waitForReady();
        const db = database.getDb();
        const result = db.executeSync(
            `SELECT * FROM goal_allocations WHERE account_id = ? AND deleted_at IS NULL`,
            [accountId]
        );
        return (result.rows || []).map((row: any) => this.mapRowToAllocation(row));
    }

    // Compute progress for a goal
    private async computeProgress(goal: Goal): Promise<GoalWithProgress> {
        let fundedAmount = 0;
        let fundingSourceName = 'Unknown';
        let allocationAmount: number | undefined;

        if (goal.type === 'savings') {
            // Get allocation for this goal
            const allocation = await this.getAllocationForGoal(goal.id);
            allocationAmount = allocation?.allocatedAmount || 0;

            // Get account balance
            try {
                const account = await accountService.getAccountById(goal.fundingSourceId);
                if (account) {
                    fundingSourceName = account.name;
                    // Effective allocation: min(allocated, account balance)
                    const effectiveAllocation = Math.min(allocationAmount, Math.max(0, account.balance));
                    // Funded: min(target, effective)
                    fundedAmount = Math.min(goal.targetAmount, effectiveAllocation);
                }
            } catch {
                fundedAmount = Math.min(goal.targetAmount, allocationAmount);
            }
        } else if (goal.type === 'debt') {
            // Get loan remaining balance
            try {
                const loan = await loanService.getLoanById(goal.fundingSourceId);
                if (loan) {
                    fundingSourceName = loan.name;
                    // fundedAmount = max(0, targetAmount - remainingBalance)
                    fundedAmount = Math.max(0, goal.targetAmount - loan.remainingBalance);
                }
            } catch {
                fundedAmount = 0;
            }
        }

        const progressPercent = goal.targetAmount > 0
            ? Math.min(100, Math.round((fundedAmount / goal.targetAmount) * 100))
            : 0;

        const remainingAmount = Math.max(0, goal.targetAmount - fundedAmount);

        // Compute pacing
        const { pacingStatus, requiredMonthly, remainingMonths } = this.computePacing(
            goal, fundedAmount
        );

        return {
            ...goal,
            fundedAmount,
            progressPercent,
            pacingStatus,
            requiredMonthly,
            remainingAmount,
            remainingMonths,
            fundingSourceName,
            allocationAmount,
        };
    }

    // Compute pacing status and required monthly contribution
    private computePacing(
        goal: Goal,
        fundedAmount: number,
    ): { pacingStatus: PacingStatus; requiredMonthly: number; remainingMonths: number } {
        if (!goal.targetDate) {
            // No target date — always "on_track", no strict pace
            const remainingAmount = Math.max(0, goal.targetAmount - fundedAmount);
            return {
                pacingStatus: 'on_track',
                requiredMonthly: 0,
                remainingMonths: 0,
            };
        }

        const now = Date.now();
        const startDate = goal.createdAt;
        const targetDate = goal.targetDate;

        // Calculate months
        const totalMonths = Math.max(1, this.monthsBetween(startDate, targetDate));
        const elapsedMonths = Math.min(totalMonths, Math.max(0, this.monthsBetween(startDate, now)));

        // Ideal funded by now
        const idealF = (elapsedMonths / totalMonths) * goal.targetAmount;

        // Status determination (from Goals.md Section 7.1)
        let pacingStatus: PacingStatus;
        if (fundedAmount >= idealF * 1.05) {
            pacingStatus = 'ahead';
        } else if (fundedAmount >= idealF * 0.9) {
            pacingStatus = 'on_track';
        } else {
            pacingStatus = 'behind';
        }

        // Required monthly pace
        const remainingAmount = Math.max(0, goal.targetAmount - fundedAmount);
        const remainingMonths = Math.max(1, this.monthsBetween(now, targetDate));
        const requiredMonthly = remainingAmount / remainingMonths;

        return { pacingStatus, requiredMonthly, remainingMonths };
    }

    async getGoalsSummary(): Promise<GoalsSummary> {
        await database.waitForReady();
        const goals = await this.getGoals();
        const activeGoals = goals.filter(g => g.status === 'active');

        const totalTargetAmount = activeGoals.reduce((sum, g) => sum + g.targetAmount, 0);
        const totalFundedAmount = activeGoals.reduce((sum, g) => sum + g.fundedAmount, 0);
        const savingsGoalsCount = activeGoals.filter(g => g.type === 'savings').length;
        const debtGoalsCount = activeGoals.filter(g => g.type === 'debt').length;
        const monthlyRequired = activeGoals.reduce((sum, g) => sum + g.requiredMonthly, 0);

        return {
            totalGoals: activeGoals.length,
            totalTargetAmount,
            totalFundedAmount,
            savingsGoalsCount,
            debtGoalsCount,
            monthlyRequired,
        };
    }

    async getPendingSync(): Promise<Goal[]> {
        await database.waitForReady();
        const db = database.getDb();
        const result = db.executeSync(
            `SELECT * FROM goals WHERE sync_status = 'pending'`
        );
        return (result.rows || []).map((row: any) => this.mapRowToGoal(row));
    }

    async markAsSynced(id: string, convexId: string): Promise<void> {
        await database.waitForReady();
        const db = database.getDb();
        db.executeSync(
            `UPDATE goals SET convex_id = ?, sync_status = 'synced', last_synced_at = ? WHERE id = ?`,
            [convexId, Date.now(), id]
        );
    }

    async clearAllGoals(): Promise<void> {
        await database.waitForReady();
        const db = database.getDb();
        db.executeSync('DELETE FROM goal_allocations');
        db.executeSync('DELETE FROM goals');
    }

    // Helper: months between two timestamps
    private monthsBetween(start: number, end: number): number {
        const startDate = new Date(start);
        const endDate = new Date(end);
        return (
            (endDate.getFullYear() - startDate.getFullYear()) * 12 +
            (endDate.getMonth() - startDate.getMonth())
        );
    }

    // Map DB row to Goal object
    mapRowToGoal(row: any): Goal {
        return {
            id: row.id,
            convexId: row.convex_id || undefined,
            type: row.type,
            name: row.name,
            targetAmount: row.target_amount,
            targetDate: row.target_date || undefined,
            currency: row.currency,
            fundingSourceType: row.funding_source_type,
            fundingSourceId: row.funding_source_id,
            status: row.status,
            icon: row.icon,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            syncStatus: row.sync_status,
            lastSyncedAt: row.last_synced_at || undefined,
            deletedAt: row.deleted_at || null,
        };
    }

    // Map DB row to GoalAllocation object
    mapRowToAllocation(row: any): GoalAllocation {
        return {
            id: row.id,
            convexId: row.convex_id || undefined,
            goalId: row.goal_id,
            accountId: row.account_id,
            allocatedAmount: row.allocated_amount,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            syncStatus: row.sync_status,
            lastSyncedAt: row.last_synced_at || undefined,
            deletedAt: row.deleted_at || null,
        };
    }
}

export const goalService = new GoalService();
