import { database } from '@/services/database';
import { budgetService } from '@/services/budgetService';

jest.mock('@/services/database', () => ({
    database: {
        waitForReady: jest.fn().mockResolvedValue(undefined),
        getDb: jest.fn(),
    },
}));

describe('BudgetService Unit Tests', () => {
    let mockDb: any;

    beforeEach(() => {
        jest.clearAllMocks();
        mockDb = {
            executeSync: jest.fn(),
        };
        (database.getDb as jest.Mock).mockReturnValue(mockDb);
    });

    it('returns null when no budget config exists', async () => {
        mockDb.executeSync.mockReturnValue({ rows: [] });

        const config = await budgetService.getBudgetConfig();

        expect(database.waitForReady).toHaveBeenCalled();
        expect(config).toBeNull();
    });

    it('maps existing budget config row correctly', async () => {
        mockDb.executeSync.mockReturnValue({
            rows: [
                {
                    id: 'cfg-1',
                    convex_id: 'cvx-1',
                    default_period_type: 'monthly',
                    period_start_day: 5,
                    need_target_percent: 40,
                    want_target_percent: 40,
                    currency: 'PKR',
                    created_at: 10,
                    updated_at: 20,
                    sync_status: 'synced',
                    deleted_at: null,
                },
            ],
        });

        const config = await budgetService.getBudgetConfig();

        expect(config).not.toBeNull();
        expect(config!.id).toBe('cfg-1');
        expect(config!.convexId).toBe('cvx-1');
        expect(config!.needTargetPercent).toBe(40);
        expect(config!.wantTargetPercent).toBe(40);
        expect(config!.excludeTargetPercent).toBe(20);
        expect(config!.currency).toBe('PKR');
    });

    it('creates a new budget config with sensible defaults when none exists', async () => {
        mockDb.executeSync
            .mockReturnValueOnce({ rows: [] })
            .mockReturnValueOnce({}) 
            .mockReturnValueOnce({
                rows: [
                    {
                        id: 'cfg-1',
                        convex_id: null,
                        default_period_type: 'monthly',
                        period_start_day: 1,
                        need_target_percent: 50,
                        want_target_percent: 30,
                        currency: 'PKR',
                        created_at: 100,
                        updated_at: 100,
                        sync_status: 'pending',
                        deleted_at: null,
                    },
                ],
            });

        const config = await budgetService.upsertBudgetConfig({});

        expect(mockDb.executeSync).toHaveBeenCalledWith(
            expect.stringContaining('INSERT INTO budget_configs'),
            expect.any(Array),
        );
        expect(config.id).toBe('cfg-1');
        expect(config.defaultPeriodType).toBe('monthly');
        expect(config.needTargetPercent).toBe(50);
        expect(config.wantTargetPercent).toBe(30);
    });

    it('updates an existing budget config', async () => {
        const existing = {
            id: 'cfg-1',
            defaultPeriodType: 'monthly',
            periodStartDay: 1,
            needTargetPercent: 50,
            wantTargetPercent: 30,
            excludeTargetPercent: 20,
            currency: 'PKR',
            createdAt: 0,
            updatedAt: 0,
            syncStatus: 'pending',
        } as any;

        const updated = { ...existing, needTargetPercent: 60, excludeTargetPercent: 10 };

        const spy = jest
            .spyOn(budgetService, 'getBudgetConfig')
            .mockResolvedValueOnce(existing)
            .mockResolvedValueOnce(updated);

        const result = await budgetService.upsertBudgetConfig({ needTargetPercent: 60 });

        expect(spy).toHaveBeenCalledTimes(2);
        expect(mockDb.executeSync).toHaveBeenCalledWith(
            expect.stringContaining('UPDATE budget_configs'),
            expect.arrayContaining([60]),
        );
        expect(result.needTargetPercent).toBe(60);
    });

    it('maps budget periods correctly', async () => {
        mockDb.executeSync.mockReturnValue({
            rows: [
                {
                    id: 'period-1',
                    convex_id: 'cvx-1',
                    start_date: 1000,
                    end_date: 2000,
                    type: 'monthly',
                    display_label: 'Jan 2025',
                    manual_income_override: 50000,
                    created_at: 10,
                    updated_at: 20,
                    sync_status: 'synced',
                    deleted_at: null,
                },
            ],
        });

        const periods = await budgetService.getPeriods();

        expect(periods).toHaveLength(1);
        expect(periods[0].id).toBe('period-1');
        expect(periods[0].manualIncomeOverride).toBe(50000);
        expect(periods[0].displayLabel).toBe('Jan 2025');
    });

    it('upserts category budget settings for new category', async () => {
        const categoryId = 'cat-1';

        mockDb.executeSync
            .mockReturnValueOnce({ rows: [] })
            .mockReturnValueOnce({})
            .mockReturnValueOnce({
                rows: [
                    {
                        id: 'setting-1',
                        convex_id: null,
                        category_id: categoryId,
                        mode: 'fixed',
                        fixed_amount: 10000,
                        percent_of_income: null,
                        include_bills_in_budget: 1,
                        rollover_enabled: 0,
                        priority: 'normal',
                        created_at: 0,
                        updated_at: 0,
                        sync_status: 'pending',
                        deleted_at: null,
                    },
                ],
            });

        const setting = await budgetService.upsertCategorySetting(categoryId, {
            mode: 'fixed',
            fixedAmount: 10000,
            includeBillsInBudget: true,
        });

        expect(mockDb.executeSync).toHaveBeenCalledWith(
            expect.stringContaining('INSERT INTO category_budget_settings'),
            expect.any(Array),
        );
        expect(setting.categoryId).toBe(categoryId);
        expect(setting.mode).toBe('fixed');
        expect(setting.fixedAmount).toBe(10000);
        expect(setting.includeBillsInBudget).toBe(true);
    });
});

