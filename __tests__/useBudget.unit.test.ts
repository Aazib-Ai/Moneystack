import { useBudget } from '@/hooks/useBudget';
import { budgetService } from '@/services/budgetService';
import { syncManager } from '@/services/syncManager';
import { act, renderHook, waitFor } from '@testing-library/react-native';

jest.mock('@/services/budgetService', () => ({
    budgetService: {
        getBudgetConfig: jest.fn(),
        getPeriods: jest.fn(),
        getCategorySettings: jest.fn(),
        upsertBudgetConfig: jest.fn(),
        createPeriod: jest.fn(),
        updatePeriod: jest.fn(),
        upsertCategorySetting: jest.fn(),
    },
}));

jest.mock('@/services/syncManager', () => ({
    syncManager: {
        addListener: jest.fn((cb: () => void) => {
            return jest.fn();
        }),
    },
}));

describe('useBudget Hook Unit Tests', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('loads budget data on mount and initializes config when missing', async () => {
        (budgetService.getBudgetConfig as jest.Mock).mockResolvedValueOnce(null);
        (budgetService.getPeriods as jest.Mock).mockResolvedValueOnce([]);
        (budgetService.getCategorySettings as jest.Mock).mockResolvedValueOnce([]);

        const createdConfig = {
            id: 'cfg-1',
            defaultPeriodType: 'monthly',
            needTargetPercent: 50,
            wantTargetPercent: 30,
            excludeTargetPercent: 20,
            currency: 'PKR',
            createdAt: 0,
            updatedAt: 0,
            syncStatus: 'pending',
        };

        (budgetService.upsertBudgetConfig as jest.Mock).mockResolvedValueOnce(createdConfig);

        const { result } = renderHook(() => useBudget());

        expect(result.current.isLoading).toBe(true);

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        expect(budgetService.getBudgetConfig).toHaveBeenCalled();
        expect(budgetService.upsertBudgetConfig).toHaveBeenCalledWith({});
        expect(result.current.config).toEqual(createdConfig);
        expect(result.current.periods).toEqual([]);
        expect(result.current.categorySettings).toEqual([]);
    });

    it('exposes helpers to update config and reloads derived state', async () => {
        const initialConfig = {
            id: 'cfg-1',
            defaultPeriodType: 'monthly',
            needTargetPercent: 50,
            wantTargetPercent: 30,
            excludeTargetPercent: 20,
            currency: 'PKR',
            createdAt: 0,
            updatedAt: 0,
            syncStatus: 'pending',
        };

        (budgetService.getBudgetConfig as jest.Mock).mockResolvedValue(initialConfig);
        (budgetService.getPeriods as jest.Mock).mockResolvedValue([]);
        (budgetService.getCategorySettings as jest.Mock).mockResolvedValue([]);
        (budgetService.upsertBudgetConfig as jest.Mock).mockResolvedValue({
            ...initialConfig,
            needTargetPercent: 60,
        });

        const { result } = renderHook(() => useBudget());

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        await act(async () => {
            await result.current.updateConfig({ needTargetPercent: 60 });
        });

        expect(budgetService.upsertBudgetConfig).toHaveBeenCalledWith({ needTargetPercent: 60 });
        expect(result.current.config?.needTargetPercent).toBe(60);
    });
});

