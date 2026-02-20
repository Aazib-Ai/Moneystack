import { useGoals } from '@/hooks/useGoals';
import { database } from '@/services/database';
import { goalService } from '@/services/goalService';
import { syncManager } from '@/services/syncManager';
import { act, renderHook, waitFor } from '@testing-library/react-native';

jest.mock('@/services/database', () => ({
    database: {
        waitForReady: jest.fn().mockResolvedValue(undefined),
    },
}));

jest.mock('@/services/goalService', () => ({
    goalService: {
        getGoals: jest.fn(),
        getGoalsSummary: jest.fn(),
        createGoal: jest.fn(),
        updateGoal: jest.fn(),
        deleteGoal: jest.fn(),
        archiveGoal: jest.fn(),
        completeGoal: jest.fn(),
        setAllocation: jest.fn(),
    },
}));

jest.mock('@/services/syncManager', () => ({
    syncManager: {
        addListener: jest.fn(() => jest.fn()),
    },
}));

describe('useGoals Hook Unit Tests', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should load goals and summary on mount', async () => {
        const mockGoals = [{ id: '1', name: 'Goal 1' }];
        const mockSummary = { totalGoals: 1 };
        (goalService.getGoals as jest.Mock).mockResolvedValue(mockGoals);
        (goalService.getGoalsSummary as jest.Mock).mockResolvedValue(mockSummary);

        const { result } = renderHook(() => useGoals());

        expect(result.current.isLoading).toBe(true);

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        expect(result.current.goals).toEqual(mockGoals);
        expect(result.current.summary).toEqual(mockSummary);
        expect(database.waitForReady).toHaveBeenCalled();
        expect(goalService.getGoals).toHaveBeenCalled();
    });

    it('should handle load errors gracefully', async () => {
        (goalService.getGoals as jest.Mock).mockRejectedValue(new Error('Load failed'));

        const { result } = renderHook(() => useGoals());

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        expect(result.current.goals).toEqual([]);
        expect(result.current.summary).toBeNull();
    });

    it('should refresh data when sync occurs', async () => {
        let syncCallback: () => void = () => { };
        (syncManager.addListener as jest.Mock).mockImplementation((cb) => {
            syncCallback = cb;
            return jest.fn();
        });

        (goalService.getGoals as jest.Mock).mockResolvedValue([]);
        (goalService.getGoalsSummary as jest.Mock).mockResolvedValue(null);

        renderHook(() => useGoals());

        await waitFor(() => expect(goalService.getGoals).toHaveBeenCalledTimes(1));

        // Trigger sync
        await act(async () => {
            syncCallback();
        });

        expect(goalService.getGoals).toHaveBeenCalledTimes(2);
    });

    it('should create a goal and reload data', async () => {
        (goalService.getGoals as jest.Mock).mockResolvedValue([]);
        (goalService.createGoal as jest.Mock).mockResolvedValue({ id: 'new-goal' });

        const { result } = renderHook(() => useGoals());
        await waitFor(() => expect(result.current.isLoading).toBe(false));

        await act(async () => {
            await result.current.createGoal({ name: 'New' } as any);
        });

        expect(goalService.createGoal).toHaveBeenCalledWith({ name: 'New' });
        expect(goalService.getGoals).toHaveBeenCalledTimes(2);
    });

    it('should throw error if database is not ready during creation', async () => {
        (database.waitForReady as jest.Mock).mockReturnValue(new Promise(() => { })); // Never resolves

        const { result } = renderHook(() => useGoals());

        // Wait a bit to ensure it doesn't resolve
        await act(async () => {
            try {
                await result.current.createGoal({ name: 'New' } as any);
            } catch (e: any) {
                expect(e.message).toBe('Database not ready yet');
            }
        });
    });
});
