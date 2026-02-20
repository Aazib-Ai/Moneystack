import { database } from '@/services/database';
import { billService } from '@/services/billService';

jest.mock('@/services/database', () => ({
    database: {
        waitForReady: jest.fn().mockResolvedValue(undefined),
        getDb: jest.fn(),
    },
}));

describe('BillService Unit Tests', () => {
    let mockDb: any;

    beforeEach(() => {
        jest.clearAllMocks();
        mockDb = {
            executeSync: jest.fn(),
        };
        (database.getDb as jest.Mock).mockReturnValue(mockDb);
    });

    it('loads bills and maps rows correctly', async () => {
        mockDb.executeSync.mockReturnValue({
            rows: [
                {
                    id: 'bill-1',
                    convex_id: 'cvx-1',
                    category_id: 'cat-1',
                    name: 'Netflix',
                    amount: 1999,
                    recurrence: 'monthly',
                    period_anchor_date: 123,
                    is_system_locked: 0,
                    linked_loan_id: null,
                    linked_goal_id: null,
                    is_active: 1,
                    created_at: 10,
                    updated_at: 20,
                    sync_status: 'pending',
                    deleted_at: null,
                },
            ],
        });

        const bills = await billService.getBills();

        expect(database.waitForReady).toHaveBeenCalled();
        expect(mockDb.executeSync).toHaveBeenCalledWith(
            expect.stringContaining('SELECT * FROM bills'),
        );
        expect(bills).toHaveLength(1);
        expect(bills[0].id).toBe('bill-1');
        expect(bills[0].isSystemLocked).toBe(false);
        expect(bills[0].isActive).toBe(true);
    });

    it('creates a bill and marks it pending for sync', async () => {
        mockDb.executeSync
            .mockReturnValueOnce({}) 
            .mockReturnValueOnce({
                rows: [
                    {
                        id: 'bill-1',
                        convex_id: null,
                        category_id: 'cat-1',
                        name: 'Rent',
                        amount: 50000,
                        recurrence: 'monthly',
                        period_anchor_date: 123,
                        is_system_locked: 0,
                        linked_loan_id: null,
                        linked_goal_id: null,
                        is_active: 1,
                        created_at: 10,
                        updated_at: 10,
                        sync_status: 'pending',
                        deleted_at: null,
                    },
                ],
            });

        const bill = await billService.createBill({
            categoryId: 'cat-1',
            name: 'Rent',
            amount: 50000,
            recurrence: 'monthly',
            periodAnchorDate: 123,
            isSystemLocked: false,
            linkedLoanId: undefined,
            linkedGoalId: undefined,
            isActive: true,
        });

        expect(mockDb.executeSync).toHaveBeenCalledWith(
            expect.stringContaining('INSERT INTO bills'),
            expect.any(Array),
        );
        expect(bill.name).toBe('Rent');
        expect(bill.syncStatus).toBe('pending');
    });

    it('soft deletes a bill and marks it pending for sync', async () => {
        await billService.deleteBill('bill-1');

        expect(database.waitForReady).toHaveBeenCalled();
        expect(mockDb.executeSync).toHaveBeenCalledWith(
            expect.stringContaining('UPDATE bills SET deleted_at = ?'),
            expect.any(Array),
        );
    });
});
