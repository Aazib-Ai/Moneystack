/**
 * Loan Service
 * 
 * High-level API for loan operations.
 * Handles local storage, EMI computation, payment logging, and sync.
 */

import {
    CreateLoanInput,
    Loan,
    LoanPayment,
    LoanWithSummary,
    LogPaymentInput,
    StrategyMode,
    StrategyPlan,
    UpdateLoanInput,
} from '@/types/loan';
import * as Crypto from 'expo-crypto';
import { database } from './database';
import { calculateEMI, calculateRemainingTerm, computeLoanSummary } from './loanCalculations';

class LoanService {
    // Generate UUID v4
    private generateId(): string {
        return Crypto.randomUUID();
    }

    /**
     * Create a new loan with auto-computed EMI or derived term
     */
    async createLoan(input: CreateLoanInput): Promise<Loan> {
        await database.waitForReady();
        const db = database.getDb();
        const now = Date.now();
        const id = this.generateId();

        let emi = input.knownEMI || 0;
        let termMonths = input.termMonths;

        if (emi > 0 && termMonths === 0) {
            // Derive remaining term for existing loan based on Balance (passed as principal), APR, and EMI
            termMonths = calculateRemainingTerm(input.principal, input.interestRate, emi);
        } else if (emi === 0 && termMonths > 0) {
            // Standard new loan calculation
            emi = calculateEMI(input.principal, input.interestRate, termMonths);
        }

        const loan: Loan = {
            id,
            principal: input.principal,
            interestRate: input.interestRate,
            termMonths,
            emi,
            name: input.name || 'Loan',
            startDate: input.startDate || now,
            loanType: input.loanType || 'personal',
            lender: input.lender,
            dueDay: input.dueDay || 1,
            paymentFrequency: 'monthly',
            interestMethod: 'amortizing',
            notes: input.notes,
            icon: input.icon || '💰',
            color: input.color || 'loanAccent',
            createdAt: now,
            updatedAt: now,
            syncStatus: 'pending',
        };

        db.executeSync(
            `INSERT INTO loans (id, name, principal, interest_rate, term_months, start_date, emi, loan_type, lender, due_day, payment_frequency, interest_method, notes, icon, color, created_at, updated_at, sync_status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                loan.id, loan.name, loan.principal, loan.interestRate, loan.termMonths,
                loan.startDate, loan.emi, loan.loanType, loan.lender || null,
                loan.dueDay || 1, loan.paymentFrequency, loan.interestMethod,
                loan.notes || null, loan.icon, loan.color, loan.createdAt, loan.updatedAt, loan.syncStatus,
            ]
        );

        return loan;
    }

    /**
     * Get all active loans with computed summaries
     */
    async getLoans(): Promise<LoanWithSummary[]> {
        await database.waitForReady();
        const db = database.getDb();

        const result = db.executeSync(
            'SELECT * FROM loans WHERE deleted_at IS NULL ORDER BY created_at DESC'
        );

        const loans: Loan[] = (result.rows || []).map((row: any) => this.mapRowToLoan(row));
        const summaries: LoanWithSummary[] = [];

        for (const loan of loans) {
            const payments = await this.getPayments(loan.id);
            summaries.push(computeLoanSummary(loan, payments));
        }

        return summaries;
    }

    /**
     * Get a single loan by ID with summary
     */
    async getLoanById(id: string): Promise<LoanWithSummary | null> {
        await database.waitForReady();
        const db = database.getDb();

        const result = db.executeSync(
            'SELECT * FROM loans WHERE id = ? AND deleted_at IS NULL',
            [id]
        );

        if (!result.rows || result.rows.length === 0) return null;

        const loan = this.mapRowToLoan(result.rows[0]);
        const payments = await this.getPayments(loan.id);
        return computeLoanSummary(loan, payments);
    }

    /**
     * Update a loan
     */
    async updateLoan(id: string, input: UpdateLoanInput): Promise<Loan | null> {
        await database.waitForReady();
        const db = database.getDb();
        const now = Date.now();

        // Get existing loan
        const existing = await this.getLoanById(id);
        if (!existing) return null;

        // Recompute EMI if financial terms changed
        const principal = input.principal ?? existing.principal;
        const rate = input.interestRate ?? existing.interestRate;
        const term = input.termMonths ?? existing.termMonths;
        const emi = calculateEMI(principal, rate, term);

        const updates: string[] = [];
        const values: any[] = [];

        if (input.name !== undefined) { updates.push('name = ?'); values.push(input.name); }
        if (input.principal !== undefined) { updates.push('principal = ?'); values.push(input.principal); }
        if (input.interestRate !== undefined) { updates.push('interest_rate = ?'); values.push(input.interestRate); }
        if (input.termMonths !== undefined) { updates.push('term_months = ?'); values.push(input.termMonths); }
        if (input.loanType !== undefined) { updates.push('loan_type = ?'); values.push(input.loanType); }
        if (input.lender !== undefined) { updates.push('lender = ?'); values.push(input.lender); }
        if (input.dueDay !== undefined) { updates.push('due_day = ?'); values.push(input.dueDay); }
        if (input.icon !== undefined) { updates.push('icon = ?'); values.push(input.icon); }
        if (input.color !== undefined) { updates.push('color = ?'); values.push(input.color); }
        if (input.notes !== undefined) { updates.push('notes = ?'); values.push(input.notes); }

        // Always update EMI and timestamps
        updates.push('emi = ?'); values.push(emi);
        updates.push('updated_at = ?'); values.push(now);
        updates.push('sync_status = ?'); values.push('pending');
        values.push(id);

        db.executeSync(
            `UPDATE loans SET ${updates.join(', ')} WHERE id = ?`,
            values
        );

        const updated = db.executeSync(
            'SELECT * FROM loans WHERE id = ?',
            [id]
        );

        if (!updated.rows || updated.rows.length === 0) return null;
        return this.mapRowToLoan(updated.rows[0]);
    }

    /**
     * Delete a loan (soft delete)
     */
    async deleteLoan(id: string): Promise<void> {
        await database.waitForReady();
        const db = database.getDb();
        const now = Date.now();

        db.executeSync(
            'UPDATE loans SET deleted_at = ?, updated_at = ?, sync_status = ? WHERE id = ?',
            [now, now, 'pending', id]
        );
    }

    /**
     * Log a payment for a loan
     */
    async logPayment(input: LogPaymentInput): Promise<LoanPayment> {
        await database.waitForReady();
        const db = database.getDb();
        const now = Date.now();
        const id = this.generateId();

        // Get loan to auto-calculate allocation
        const loan = await this.getLoanById(input.loanId);
        if (!loan) throw new Error('Loan not found');

        const monthlyRate = loan.interestRate / 100 / 12;
        const interestPortion = input.interestPortion ?? (loan.remainingBalance * monthlyRate);
        const principalPortion = input.principalPortion ?? (input.amount - interestPortion);

        const payment: LoanPayment = {
            id,
            loanId: input.loanId,
            amount: input.amount,
            date: input.date || now,
            principalPortion: Math.round(principalPortion * 100) / 100,
            interestPortion: Math.round(interestPortion * 100) / 100,
            feePortion: 0,
            isExtra: input.isExtra || false,
            note: input.note,
            createdAt: now,
            updatedAt: now,
            syncStatus: 'pending',
        };

        db.executeSync(
            `INSERT INTO loan_payments (id, loan_id, amount, date, principal_portion, interest_portion, fee_portion, is_extra, note, created_at, updated_at, sync_status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                payment.id, payment.loanId, payment.amount, payment.date,
                payment.principalPortion, payment.interestPortion, payment.feePortion || 0,
                payment.isExtra ? 1 : 0, payment.note || null,
                payment.createdAt, payment.updatedAt, payment.syncStatus,
            ]
        );

        return payment;
    }

    /**
     * Get all payments for a loan
     */
    async getPayments(loanId: string): Promise<LoanPayment[]> {
        await database.waitForReady();
        const db = database.getDb();

        const result = db.executeSync(
            'SELECT * FROM loan_payments WHERE loan_id = ? AND deleted_at IS NULL ORDER BY date DESC',
            [loanId]
        );

        return (result.rows || []).map((row: any) => this.mapRowToPayment(row));
    }

    /**
     * Get strategy plan (or create default)
     */
    async getStrategyPlan(): Promise<StrategyPlan> {
        await database.waitForReady();
        const db = database.getDb();

        const result = db.executeSync('SELECT * FROM strategy_plans LIMIT 1');

        if (result.rows && result.rows.length > 0) {
            const row = result.rows[0];
            return {
                id: row.id,
                strategyMode: row.strategy_mode as StrategyMode,
                extraMonthly: row.extra_monthly || 0,
                extraYearly: row.extra_yearly || 0,
                updatedAt: row.updated_at,
            };
        }

        // Create default plan
        const id = this.generateId();
        const now = Date.now();
        db.executeSync(
            'INSERT INTO strategy_plans (id, strategy_mode, extra_monthly, extra_yearly, updated_at) VALUES (?, ?, ?, ?, ?)',
            [id, 'avalanche', 0, 0, now]
        );

        return {
            id,
            strategyMode: 'avalanche',
            extraMonthly: 0,
            extraYearly: 0,
            updatedAt: now,
        };
    }

    /**
     * Save strategy plan
     */
    async saveStrategyPlan(plan: Partial<StrategyPlan>): Promise<void> {
        await database.waitForReady();
        const db = database.getDb();
        const existing = await this.getStrategyPlan();

        db.executeSync(
            'UPDATE strategy_plans SET strategy_mode = ?, extra_monthly = ?, extra_yearly = ?, updated_at = ? WHERE id = ?',
            [
                plan.strategyMode || existing.strategyMode,
                plan.extraMonthly ?? existing.extraMonthly,
                plan.extraYearly ?? existing.extraYearly,
                Date.now(),
                existing.id,
            ]
        );
    }

    /**
     * Get loans pending sync
     */
    async getPendingSync(): Promise<Loan[]> {
        await database.waitForReady();
        const db = database.getDb();

        const result = db.executeSync(
            "SELECT * FROM loans WHERE sync_status = 'pending' ORDER BY updated_at ASC"
        );

        return (result.rows || []).map((row: any) => this.mapRowToLoan(row));
    }

    /**
     * Get loan payments pending sync
     */
    async getPendingPaymentSync(): Promise<LoanPayment[]> {
        await database.waitForReady();
        const db = database.getDb();

        const result = db.executeSync(
            "SELECT * FROM loan_payments WHERE sync_status = 'pending' ORDER BY updated_at ASC"
        );

        return (result.rows || []).map((row: any) => this.mapRowToPayment(row));
    }

    /**
     * Mark loan as synced
     */
    async markLoanAsSynced(id: string, convexId: string): Promise<void> {
        await database.waitForReady();
        const db = database.getDb();
        db.executeSync(
            'UPDATE loans SET sync_status = ?, convex_id = ?, last_synced_at = ? WHERE id = ?',
            ['synced', convexId, Date.now(), id]
        );
    }

    /**
     * Mark payment as synced
     */
    async markPaymentAsSynced(id: string, convexId: string): Promise<void> {
        await database.waitForReady();
        const db = database.getDb();
        db.executeSync(
            'UPDATE loan_payments SET sync_status = ?, convex_id = ?, last_synced_at = ? WHERE id = ?',
            ['synced', convexId, Date.now(), id]
        );
    }

    /**
     * Sync loans with remote data (Pull & Reconcile)
     */
    async syncWithRemote(remoteLoans: any[]): Promise<void> {
        await database.waitForReady();
        const db = database.getDb();

        if (!remoteLoans || remoteLoans.length === 0) return;

        const now = Date.now();

        db.executeSync('BEGIN TRANSACTION');
        try {
            const localResult = db.executeSync(`
                SELECT id, updated_at, deleted_at, sync_status
                FROM loans
                WHERE deleted_at IS NULL
            `);

            const localRows = (localResult.rows?._array || localResult.rows || []) as any[];
            const localMap = new Map<string, { updatedAt: number; syncStatus: string }>(
                localRows.map((row: any) => [row.id, { updatedAt: row.updated_at, syncStatus: row.sync_status }])
            );

            const remoteIds = new Set<string>(remoteLoans.map((l: any) => l.id));

            for (const [localId, local] of localMap) {
                if (local.syncStatus === 'synced' && !remoteIds.has(localId)) {
                    db.executeSync(
                        `UPDATE loans
                         SET deleted_at = ?, sync_status = 'synced', last_synced_at = ?
                         WHERE id = ? AND deleted_at IS NULL`,
                        [now, now, localId]
                    );
                }
            }

            for (const remote of remoteLoans) {
                const local = localMap.get(remote.id);

                const loanType = remote.loanType ?? 'personal';
                const dueDay = remote.dueDay ?? 1;
                const icon = remote.icon ?? '💰';
                const color = remote.color ?? 'loanAccent';

                if (!local) {
                    db.executeSync(
                        `INSERT INTO loans (
                            id, convex_id, name, principal, interest_rate, term_months,
                            start_date, emi, loan_type, lender, due_day, payment_frequency, interest_method,
                            notes, icon, color, created_at, updated_at, deleted_at, sync_status, last_synced_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                        [
                            remote.id,
                            remote.convexId,
                            remote.name,
                            remote.principal,
                            remote.interestRate,
                            remote.termMonths,
                            remote.startDate,
                            remote.emi,
                            loanType,
                            remote.lender || null,
                            dueDay,
                            'monthly',
                            'amortizing',
                            remote.notes || null,
                            icon,
                            color,
                            remote.createdAt,
                            remote.updatedAt,
                            remote.deletedAt || null,
                            'synced',
                            now,
                        ]
                    );
                } else if (local.syncStatus !== 'pending' && remote.updatedAt > local.updatedAt) {
                    db.executeSync(
                        `UPDATE loans SET
                            convex_id = ?, name = ?, principal = ?, interest_rate = ?, term_months = ?,
                            start_date = ?, emi = ?, loan_type = ?, lender = ?, due_day = ?,
                            notes = ?, icon = ?, color = ?, updated_at = ?, deleted_at = ?, sync_status = 'synced',
                            last_synced_at = ?
                         WHERE id = ?`,
                        [
                            remote.convexId,
                            remote.name,
                            remote.principal,
                            remote.interestRate,
                            remote.termMonths,
                            remote.startDate,
                            remote.emi,
                            loanType,
                            remote.lender || null,
                            dueDay,
                            remote.notes || null,
                            icon,
                            color,
                            remote.updatedAt,
                            remote.deletedAt || null,
                            now,
                            remote.id,
                        ]
                    );
                }
            }

            db.executeSync('COMMIT');
        } catch (error) {
            db.executeSync('ROLLBACK');
            throw error;
        }
    }

    /**
     * Sync loan payments with remote data (Pull & Reconcile)
     */
    async syncPaymentsWithRemote(remotePayments: any[]): Promise<void> {
        await database.waitForReady();
        const db = database.getDb();

        if (!remotePayments || remotePayments.length === 0) return;

        const now = Date.now();

        db.executeSync('BEGIN TRANSACTION');
        try {
            const localResult = db.executeSync(`
                SELECT id, updated_at, deleted_at, sync_status
                FROM loan_payments
                WHERE deleted_at IS NULL
            `);

            const localRows = (localResult.rows?._array || localResult.rows || []) as any[];
            const localMap = new Map<string, { updatedAt: number; syncStatus: string }>(
                localRows.map((row: any) => [row.id, { updatedAt: row.updated_at, syncStatus: row.sync_status }])
            );

            const remoteIds = new Set<string>(remotePayments.map((p: any) => p.id));

            for (const [localId, local] of localMap) {
                if (local.syncStatus === 'synced' && !remoteIds.has(localId)) {
                    db.executeSync(
                        `UPDATE loan_payments
                         SET deleted_at = ?, sync_status = 'synced', last_synced_at = ?
                         WHERE id = ? AND deleted_at IS NULL`,
                        [now, now, localId]
                    );
                }
            }

            for (const remote of remotePayments) {
                const local = localMap.get(remote.id);

                const isExtra = remote.isExtra ? 1 : 0;

                if (!local) {
                    db.executeSync(
                        `INSERT INTO loan_payments (
                            id, convex_id, loan_id, amount, date,
                            principal_portion, interest_portion, fee_portion, is_extra, note,
                            created_at, updated_at, deleted_at, sync_status, last_synced_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                        [
                            remote.id,
                            remote.convexId,
                            remote.loanId,
                            remote.amount,
                            remote.date,
                            remote.principalPortion ?? null,
                            remote.interestPortion ?? null,
                            remote.feePortion ?? null,
                            isExtra,
                            remote.note || null,
                            remote.createdAt,
                            remote.updatedAt,
                            remote.deletedAt || null,
                            'synced',
                            now,
                        ]
                    );
                } else if (local.syncStatus !== 'pending' && remote.updatedAt > local.updatedAt) {
                    db.executeSync(
                        `UPDATE loan_payments SET
                            convex_id = ?, loan_id = ?, amount = ?, date = ?,
                            principal_portion = ?, interest_portion = ?, fee_portion = ?,
                            is_extra = ?, note = ?, updated_at = ?, deleted_at = ?,
                            sync_status = 'synced', last_synced_at = ?
                         WHERE id = ?`,
                        [
                            remote.convexId,
                            remote.loanId,
                            remote.amount,
                            remote.date,
                            remote.principalPortion ?? null,
                            remote.interestPortion ?? null,
                            remote.feePortion ?? null,
                            isExtra,
                            remote.note || null,
                            remote.updatedAt,
                            remote.deletedAt || null,
                            now,
                            remote.id,
                        ]
                    );
                }
            }

            db.executeSync('COMMIT');
        } catch (error) {
            db.executeSync('ROLLBACK');
            throw error;
        }
    }

    /**
     * Clear all loan data (for logout)
     */
    async clearAllLoans(): Promise<void> {
        await database.waitForReady();
        const db = database.getDb();
        db.executeSync('DELETE FROM loan_payments');
        db.executeSync('DELETE FROM loans');
        db.executeSync('DELETE FROM strategy_plans');
    }

    /**
     * Map DB row to Loan object
     */
    private mapRowToLoan(row: any): Loan {
        return {
            id: row.id,
            convexId: row.convex_id || undefined,
            name: row.name,
            principal: row.principal,
            interestRate: row.interest_rate,
            termMonths: row.term_months,
            startDate: row.start_date,
            emi: row.emi,
            loanType: row.loan_type || 'personal',
            lender: row.lender || undefined,
            dueDay: row.due_day || 1,
            paymentFrequency: row.payment_frequency || 'monthly',
            interestMethod: row.interest_method || 'amortizing',
            notes: row.notes || undefined,
            icon: row.icon || '💰',
            color: row.color || 'loanAccent',
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            syncStatus: row.sync_status || 'pending',
            lastSyncedAt: row.last_synced_at || undefined,
            deletedAt: row.deleted_at || undefined,
        };
    }

    /**
     * Map DB row to LoanPayment object
     */
    private mapRowToPayment(row: any): LoanPayment {
        return {
            id: row.id,
            convexId: row.convex_id || undefined,
            loanId: row.loan_id,
            amount: row.amount,
            date: row.date,
            principalPortion: row.principal_portion,
            interestPortion: row.interest_portion,
            feePortion: row.fee_portion || 0,
            isExtra: row.is_extra === 1,
            note: row.note || undefined,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            syncStatus: row.sync_status || 'pending',
            lastSyncedAt: row.last_synced_at || undefined,
            deletedAt: row.deleted_at || undefined,
        };
    }
}

export const loanService = new LoanService();
