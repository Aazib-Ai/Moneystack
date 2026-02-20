import { renderHook, act, waitFor } from "@testing-library/react-native";

import { useGoals } from "@/hooks/useGoals";
import { GoalWithProgress } from "@/types/goal";

const mockWaitForReady = jest.fn().mockResolvedValue(undefined);

let goalsState: GoalWithProgress[] = [];

const mockGetGoals = jest.fn(async () => goalsState);
const mockGetGoalsSummary = jest.fn(async () => ({
    totalGoals: goalsState.length,
    totalTargetAmount: goalsState.reduce((sum, g) => sum + g.targetAmount, 0),
    totalFundedAmount: goalsState.reduce((sum, g) => sum + g.fundedAmount, 0),
    savingsGoalsCount: goalsState.filter((g) => g.type === "savings").length,
    debtGoalsCount: goalsState.filter((g) => g.type === "debt").length,
    monthlyRequired: goalsState.reduce((sum, g) => sum + g.requiredMonthly, 0),
}));

let nextId = 1;

const mockCreateGoal = jest.fn(async (input: any) => {
    const now = Date.now();
    const goal: GoalWithProgress = {
        id: `goal-${nextId++}`,
        type: input.type,
        name: input.name,
        targetAmount: input.targetAmount,
        targetDate: input.targetDate,
        currency: input.currency || "PKR",
        fundingSourceType: input.fundingSourceType,
        fundingSourceId: input.fundingSourceId,
        status: "active",
        icon: input.icon || "🎯",
        createdAt: now,
        updatedAt: now,
        syncStatus: "pending",
        lastSyncedAt: undefined,
        deletedAt: null,
        fundedAmount: 0,
        progressPercent: 0,
        pacingStatus: "on_track",
        requiredMonthly: 0,
        remainingAmount: input.targetAmount,
        remainingMonths: 0,
        fundingSourceName: "Mock Source",
        allocationAmount: input.initialAllocation,
    };
    goalsState = [goal];
    return goal;
});

const syncListeners: (() => void)[] = [];

jest.mock("@/services/database", () => ({
    database: {
        waitForReady: (...args: any[]) => mockWaitForReady(...args),
    },
}));

jest.mock("@/services/goalService", () => ({
    goalService: {
        getGoals: (...args: any[]) => mockGetGoals(...args),
        getGoalsSummary: (...args: any[]) => mockGetGoalsSummary(...args),
        createGoal: (...args: any[]) => mockCreateGoal(...args),
        updateGoal: jest.fn(),
        deleteGoal: jest.fn(),
        archiveGoal: jest.fn(),
        completeGoal: jest.fn(),
        setAllocation: jest.fn(),
    },
}));

jest.mock("@/services/syncManager", () => ({
    syncManager: {
        addListener: (cb: () => void) => {
            syncListeners.push(cb);
            return () => {};
        },
    },
}));

describe("useGoals – GOAL-08 offline behavior and edge cases", () => {
    beforeEach(() => {
        goalsState = [];
        nextId = 1;
        jest.clearAllMocks();
        mockWaitForReady.mockResolvedValue(undefined);
        mockGetGoals.mockImplementation(async () => goalsState);
        mockGetGoalsSummary.mockImplementation(async () => ({
            totalGoals: goalsState.length,
            totalTargetAmount: goalsState.reduce((sum, g) => sum + g.targetAmount, 0),
            totalFundedAmount: goalsState.reduce((sum, g) => sum + g.fundedAmount, 0),
            savingsGoalsCount: goalsState.filter((g) => g.type === "savings").length,
            debtGoalsCount: goalsState.filter((g) => g.type === "debt").length,
            monthlyRequired: goalsState.reduce((sum, g) => sum + g.requiredMonthly, 0),
        }));
        mockCreateGoal.mockImplementation(async (input: any) => {
            const now = Date.now();
            const goal: GoalWithProgress = {
                id: `goal-${nextId++}`,
                type: input.type,
                name: input.name,
                targetAmount: input.targetAmount,
                targetDate: input.targetDate,
                currency: input.currency || "PKR",
                fundingSourceType: input.fundingSourceType,
                fundingSourceId: input.fundingSourceId,
                status: "active",
                icon: input.icon || "🎯",
                createdAt: now,
                updatedAt: now,
                syncStatus: "pending",
                lastSyncedAt: undefined,
                deletedAt: null,
                fundedAmount: 0,
                progressPercent: 0,
                pacingStatus: "on_track",
                requiredMonthly: 0,
                remainingAmount: input.targetAmount,
                remainingMonths: 0,
                fundingSourceName: "Mock Source",
                allocationAmount: input.initialAllocation,
            };
            goalsState = [goal];
            return goal;
        });
        syncListeners.length = 0;
    });

    it("GOAL-08: creates goals offline and refreshes after sync completion", async () => {
        const { result } = renderHook(() => useGoals());

        await waitFor(() => expect(mockWaitForReady).toHaveBeenCalled());
        await waitFor(() => expect(mockGetGoals).toHaveBeenCalled());

        expect(result.current.goals).toEqual([]);

        await act(async () => {
            await result.current.createGoal({
                name: "Offline Goal",
                type: "savings",
                targetAmount: 100000,
                fundingSourceType: "account",
                fundingSourceId: "acc-1",
            } as any);
        });

        await waitFor(() => {
            expect(mockCreateGoal).toHaveBeenCalled();
            expect(mockGetGoals).toHaveBeenCalledTimes(2);
            expect(result.current.goals[0].name).toBe("Offline Goal");
            expect(result.current.goals[0].syncStatus).toBe("pending");
        });

        goalsState = [
            {
                ...goalsState[0],
                syncStatus: "synced",
            },
        ];

        await act(async () => {
            syncListeners.forEach((fn) => fn());
        });

        await waitFor(() => {
            expect(mockGetGoals).toHaveBeenCalledTimes(3);
            expect(result.current.goals[0].syncStatus).toBe("synced");
        });
    });

    it("GOAL-08 edge: handles goalService errors on initial load without crashing", async () => {
        mockGetGoals.mockImplementationOnce(async () => {
            throw new Error("mock failure");
        });

        const { result } = renderHook(() => useGoals());

        await waitFor(() => expect(mockWaitForReady).toHaveBeenCalled());
        await waitFor(() => expect(mockGetGoals).toHaveBeenCalled());

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        expect(result.current.goals).toEqual([]);
        expect(result.current.summary).toBeNull();
        expect(mockGetGoalsSummary).not.toHaveBeenCalled();
    });

    it("GOAL-08 edge: refreshes multiple pending goals after sync completion", async () => {
        mockCreateGoal.mockImplementationOnce(async (input: any) => {
            const now = Date.now();
            const base: Omit<GoalWithProgress, "id" | "name"> = {
                type: input.type,
                targetAmount: input.targetAmount,
                targetDate: input.targetDate,
                currency: input.currency || "PKR",
                fundingSourceType: input.fundingSourceType,
                fundingSourceId: input.fundingSourceId,
                status: "active",
                icon: input.icon || "🎯",
                createdAt: now,
                updatedAt: now,
                syncStatus: "pending",
                lastSyncedAt: undefined,
                deletedAt: null,
                fundedAmount: 0,
                progressPercent: 0,
                pacingStatus: "on_track",
                requiredMonthly: 0,
                remainingAmount: input.targetAmount,
                remainingMonths: 0,
                fundingSourceName: "Mock Source",
                allocationAmount: input.initialAllocation,
            };

            const g1: GoalWithProgress = {
                ...base,
                id: `goal-${nextId++}`,
                name: "Offline Goal 1",
            };
            const g2: GoalWithProgress = {
                ...base,
                id: `goal-${nextId++}`,
                name: "Offline Goal 2",
            };

            goalsState = [g1, g2];
            return g1;
        });

        const { result } = renderHook(() => useGoals());

        await waitFor(() => expect(mockWaitForReady).toHaveBeenCalled());
        await waitFor(() => expect(mockGetGoals).toHaveBeenCalled());

        expect(result.current.goals).toEqual([]);

        await act(async () => {
            await result.current.createGoal({
                name: "Offline Goal 1",
                type: "savings",
                targetAmount: 100000,
                fundingSourceType: "account",
                fundingSourceId: "acc-1",
            } as any);
        });

        await waitFor(() => {
            expect(mockCreateGoal).toHaveBeenCalled();
            expect(mockGetGoals).toHaveBeenCalledTimes(2);
            expect(result.current.goals.length).toBe(2);
            expect(result.current.goals[0].syncStatus).toBe("pending");
            expect(result.current.goals[1].syncStatus).toBe("pending");
        });

        goalsState = goalsState.map((g) => ({
            ...g,
            syncStatus: "synced",
        }));

        await act(async () => {
            syncListeners.forEach((fn) => fn());
        });

        await waitFor(() => {
            expect(mockGetGoals).toHaveBeenCalledTimes(3);
            expect(result.current.goals.length).toBe(2);
            expect(result.current.goals[0].syncStatus).toBe("synced");
            expect(result.current.goals[1].syncStatus).toBe("synced");
        });
    });
});
