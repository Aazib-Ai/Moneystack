import { accountService } from '@/services/accountService';
import { database } from '@/services/database';
import { goalService } from '@/services/goalService';
import { loanService } from '@/services/loanService';

jest.mock('expo-crypto', () => ({
    randomUUID: jest.fn(() => 'test-uuid'),
}));

jest.mock('@/services/database', () => ({
    database: {
        waitForReady: jest.fn().mockResolvedValue(undefined),
        getDb: jest.fn(),
    },
}));

jest.mock('@/services/accountService', () => ({
    accountService: {
        getAccountById: jest.fn(),
    },
}));

jest.mock('@/services/loanService', () => ({
    loanService: {
        getLoanById: jest.fn(),
    },
}));

describe('GoalService Unit Tests', () => {
    let mockDb: any;

    beforeEach(() => {
        jest.clearAllMocks();
        mockDb = {
            executeSync: jest.fn().mockReturnValue({ rows: [] }),
        };
        (database.getDb as jest.Mock).mockReturnValue(mockDb);
    });

    describe('createGoal', () => {
        it('should create a savings goal with initial allocation', async () => {
            const input = {
                name: 'Test Savings',
                type: 'savings' as const,
                targetAmount: 1000,
                fundingSourceType: 'account' as const,
                fundingSourceId: 'acc-1',
                initialAllocation: 200,
            };

            const goal = await goalService.createGoal(input);

            expect(goal.id).toBe('test-uuid');
            expect(goal.name).toBe('Test Savings');
            expect(mockDb.executeSync).toHaveBeenCalledWith(
                expect.stringContaining('INSERT INTO goals'),
                expect.arrayContaining(['test-uuid', 'savings', 'Test Savings', 1000])
            );
            // Should call setAllocation due to initialAllocation
            expect(mockDb.executeSync).toHaveBeenCalledWith(
                expect.stringContaining('INSERT INTO goal_allocations'),
                expect.arrayContaining(['test-uuid', 'acc-1', 200])
            );
        });

        it('should create a debt goal without allocation', async () => {
            const input = {
                name: 'Test Debt',
                type: 'debt' as const,
                targetAmount: 5000,
                fundingSourceType: 'loan' as const,
                fundingSourceId: 'loan-1',
            };

            const goal = await goalService.createGoal(input);

            expect(goal.id).toBe('test-uuid');
            expect(mockDb.executeSync).toHaveBeenCalledTimes(1);
            expect(mockDb.executeSync).not.toHaveBeenCalledWith(
                expect.stringContaining('INSERT INTO goal_allocations'),
                expect.anything()
            );
        });
    });

    describe('computeProgress', () => {
        it('should compute progress for savings goal (underfunded)', async () => {
            const goal = {
                id: 'goal-1',
                type: 'savings' as const,
                targetAmount: 1000,
                fundingSourceId: 'acc-1',
                fundingSourceType: 'account' as const,
                createdAt: Date.now(),
            } as any;

            mockDb.executeSync.mockReturnValueOnce({
                rows: [{ id: 'alloc-1', goal_id: 'goal-1', account_id: 'acc-1', allocated_amount: 500 }]
            });

            (accountService.getAccountById as jest.Mock).mockResolvedValue({
                id: 'acc-1',
                name: 'Main Account',
                balance: 10000,
            });

            const result = await (goalService as any).computeProgress(goal);

            expect(result.fundedAmount).toBe(500);
            expect(result.progressPercent).toBe(50);
            expect(result.fundingSourceName).toBe('Main Account');
        });

        it('should cap fundedAmount at account balance for savings', async () => {
            const goal = {
                id: 'goal-1',
                type: 'savings' as const,
                targetAmount: 1000,
                fundingSourceId: 'acc-1',
                fundingSourceType: 'account' as const,
                createdAt: Date.now(),
            } as any;

            mockDb.executeSync.mockReturnValueOnce({
                rows: [{ id: 'alloc-1', goal_id: 'goal-1', account_id: 'acc-1', allocated_amount: 500 }]
            });

            (accountService.getAccountById as jest.Mock).mockResolvedValue({
                id: 'acc-1',
                name: 'Main Account',
                balance: 300, // Balance is lower than allocation
            });

            const result = await (goalService as any).computeProgress(goal);

            expect(result.fundedAmount).toBe(300);
            expect(result.progressPercent).toBe(30);
        });

        it('should compute progress for debt goal', async () => {
            const goal = {
                id: 'goal-2',
                type: 'debt' as const,
                targetAmount: 5000,
                fundingSourceId: 'loan-1',
                fundingSourceType: 'loan' as const,
                createdAt: Date.now(),
            } as any;

            (loanService.getLoanById as jest.Mock).mockResolvedValue({
                id: 'loan-1',
                name: 'Car Loan',
                remainingBalance: 3000,
            });

            const result = await (goalService as any).computeProgress(goal);

            // fundedAmount = targetAmount - remainingBalance = 5000 - 3000 = 2000
            expect(result.fundedAmount).toBe(2000);
            expect(result.progressPercent).toBe(40);
            expect(result.fundingSourceName).toBe('Car Loan');
        });

        it('should fallback when accountService throws', async () => {
            const goal = { id: 'goal-1', type: 'savings', targetAmount: 1000, fundingSourceId: 'acc-1', fundingSourceType: 'account' } as any;
            mockDb.executeSync.mockReturnValueOnce({ rows: [{ id: 'alloc-1', allocated_amount: 500 }] });
            (accountService.getAccountById as jest.Mock).mockRejectedValue(new Error('err'));
            const result = await (goalService as any).computeProgress(goal);
            expect(result.fundedAmount).toBe(500);
        });

        it('should fallback when loanService throws', async () => {
            const goal = { id: 'goal-2', type: 'debt', targetAmount: 5000, fundingSourceId: 'loan-1', fundingSourceType: 'loan' } as any;
            (loanService.getLoanById as jest.Mock).mockRejectedValue(new Error('err'));
            const result = await (goalService as any).computeProgress(goal);
            expect(result.fundedAmount).toBe(0);
        });

        it('should handle zero target amount', async () => {
            const goal = { id: '1', type: 'savings', targetAmount: 0 } as any;
            const result = await (goalService as any).computeProgress(goal);
            expect(result.progressPercent).toBe(0);
        });

        it('should handle unknown goal type', async () => {
            const goal = { id: '1', type: 'unknown', targetAmount: 1000 } as any;
            const result = await (goalService as any).computeProgress(goal);
            expect(result.fundedAmount).toBe(0);
        });

        it('should treat missing allocation as zero for savings goals', async () => {
            const goal = {
                id: 'goal-no-alloc',
                type: 'savings' as const,
                targetAmount: 2000,
                fundingSourceId: 'acc-1',
                fundingSourceType: 'account' as const,
                createdAt: Date.now(),
            } as any;

            mockDb.executeSync.mockReturnValueOnce({ rows: [] });

            (accountService.getAccountById as jest.Mock).mockResolvedValue({
                id: 'acc-1',
                name: 'Main Account',
                balance: 5000,
            });

            const result = await (goalService as any).computeProgress(goal);

            expect(result.allocationAmount).toBe(0);
            expect(result.fundedAmount).toBe(0);
            expect(result.progressPercent).toBe(0);
        });
    });

    describe('computePacing', () => {
        it('should return on_track if no targetDate', () => {
            const goal = { targetAmount: 1000, targetDate: undefined } as any;
            const result = (goalService as any).computePacing(goal, 500);
            expect(result.pacingStatus).toBe('on_track');
            expect(result.requiredMonthly).toBe(0);
        });

        it('should compute ahead status', () => {
            const now = Date.now();
            const start = now - 2 * 30 * 24 * 60 * 60 * 1000;
            const target = now + 8 * 30 * 24 * 60 * 60 * 1000;
            const goal = { targetAmount: 1000, targetDate: target, createdAt: start } as any;
            const result = (goalService as any).computePacing(goal, 300);
            expect(result.pacingStatus).toBe('ahead');
            expect(result.requiredMonthly).toBe(87.5);
        });

        it('should compute behind status', () => {
            const now = Date.now();
            const start = now - 5 * 30 * 24 * 60 * 60 * 1000;
            const target = now + 5 * 30 * 24 * 60 * 60 * 1000;
            const goal = { targetAmount: 1000, targetDate: target, createdAt: start } as any;
            const result = (goalService as any).computePacing(goal, 400);
            expect(result.pacingStatus).toBe('behind');
            expect(result.requiredMonthly).toBe(120);
        });

        it('should compute on_track pacing', () => {
            const now = Date.now();
            const start = now - 5 * 30 * 24 * 60 * 60 * 1000;
            const target = now + 5 * 30 * 24 * 60 * 60 * 1000;
            const goal = { targetAmount: 1000, targetDate: target, createdAt: start } as any;
            const result = (goalService as any).computePacing(goal, 480);
            expect(result.pacingStatus).toBe('on_track');
        });
    });

    describe('Lifecycle and Sync', () => {
        it('should get all goals (empty)', async () => {
            mockDb.executeSync.mockReturnValue({ rows: [] });
            const goals = await goalService.getGoals();
            expect(goals).toEqual([]);
        });

        it('should get all goals', async () => {
            mockDb.executeSync.mockReturnValueOnce({ rows: [{ id: '1', type: 'savings', name: 'Real Goal', target_amount: 1000, created_at: Date.now() }] })
                .mockReturnValueOnce({ rows: [] });
            (accountService.getAccountById as jest.Mock).mockResolvedValue({ name: 'Acc' });
            const goals = await goalService.getGoals();
            expect(goals).toHaveLength(1);
            expect(goals[0].name).toBe('Real Goal');
        });

        it('should get goal by id', async () => {
            mockDb.executeSync.mockReturnValueOnce({ rows: [{ id: '1', type: 'savings', name: 'Goal 1', target_amount: 1000, created_at: Date.now() }] })
                .mockReturnValueOnce({ rows: [] });
            const goal = await goalService.getGoalById('1');
            expect(goal?.name).toBe('Goal 1');
        });

        it('should return null if goal not found', async () => {
            mockDb.executeSync.mockReturnValue({ rows: [] });
            const goal = await goalService.getGoalById('non-existent');
            expect(goal).toBeNull();
        });

        it('should get goals summary', async () => {
            const goals = [
                { id: '1', status: 'active', type: 'savings', targetAmount: 1000, fundedAmount: 500, requiredMonthly: 100 },
                { id: '2', status: 'active', type: 'debt', targetAmount: 500, fundedAmount: 100, requiredMonthly: 50 },
            ];
            jest.spyOn(goalService, 'getGoals').mockResolvedValue(goals as any);
            const summary = await goalService.getGoalsSummary();
            expect(summary.totalGoals).toBe(2);
            expect(summary.monthlyRequired).toBe(150);
        });

        it('should get pending sync goals', async () => {
            mockDb.executeSync.mockReturnValue({ rows: [{ id: '1', name: 'Pending', sync_status: 'pending' }] });
            const pending = await goalService.getPendingSync();
            expect(pending).toHaveLength(1);
        });

        it('should handle pending sync goals (empty)', async () => {
            mockDb.executeSync.mockReturnValue({ rows: null });
            const pending = await goalService.getPendingSync();
            expect(pending).toEqual([]);
        });

        it('should mark as synced', async () => {
            await goalService.markAsSynced('1', 'convex-1');
            expect(mockDb.executeSync).toHaveBeenCalledWith(expect.stringContaining('UPDATE goals'), expect.anything());
        });

        it('should update all goal fields', async () => {
            jest.spyOn(goalService, 'getGoalById').mockResolvedValue({ id: '1' } as any);
            await goalService.updateGoal('1', {
                name: 'New',
                targetAmount: 5000,
                targetDate: 12345,
                icon: '💰',
                status: 'completed'
            });
            expect(mockDb.executeSync).toHaveBeenCalledWith(
                expect.stringContaining('UPDATE goals SET name = ?, target_amount = ?, target_date = ?, icon = ?, status = ?, updated_at = ?'),
                ['New', 5000, 12345, '💰', 'completed', expect.any(Number), '1']
            );
        });

        it('should archive a goal via archiveGoal method', async () => {
            jest.spyOn(goalService, 'getGoalById').mockResolvedValue({ id: '1', status: 'archived' } as any);
            await goalService.archiveGoal('1');
            expect(mockDb.executeSync).toHaveBeenCalledWith(
                expect.stringContaining('status = ?'),
                expect.arrayContaining(['archived'])
            );
        });

        it('should complete a goal via completeGoal method', async () => {
            jest.spyOn(goalService, 'getGoalById').mockResolvedValue({ id: '1', status: 'completed' } as any);
            await goalService.completeGoal('1');
            expect(mockDb.executeSync).toHaveBeenCalledWith(
                expect.stringContaining('status = ?'),
                expect.arrayContaining(['completed'])
            );
        });

        it('should delete a goal', async () => {
            await goalService.deleteGoal('1');
            expect(mockDb.executeSync).toHaveBeenCalledWith(expect.stringContaining('UPDATE goals SET deleted_at = ?'), expect.anything());
        });

        it('should update existing allocation in setAllocation', async () => {
            mockDb.executeSync.mockReturnValueOnce({ rows: [{ id: 'alloc-1' }] });
            await goalService.setAllocation('g1', 'a1', 500);
            expect(mockDb.executeSync).toHaveBeenCalledWith(expect.stringContaining('UPDATE goal_allocations SET allocated_amount = ?'), expect.anything());
        });

        it('should get allocations for account', async () => {
            mockDb.executeSync.mockReturnValue({ rows: [{ id: 'alloc-1' }] });
            const allocs = await goalService.getAllocationsForAccount('a1');
            expect(allocs).toHaveLength(1);
        });

        it('should get allocations for account (empty)', async () => {
            mockDb.executeSync.mockReturnValue({ rows: undefined });
            const allocs = await goalService.getAllocationsForAccount('a1');
            expect(allocs).toEqual([]);
        });

        it('should clear all goals', async () => {
            await goalService.clearAllGoals();
            expect(mockDb.executeSync).toHaveBeenCalledWith(expect.stringContaining('DELETE FROM goals'));
        });
    });
});
