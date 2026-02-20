import { renderHook, act, waitFor } from "@testing-library/react-native";

import { useTransactions } from "@/hooks/useTransactions";
import { Transaction } from "@/types/transaction";

const mockInit = jest.fn().mockResolvedValue(undefined);

let transactionsState: Transaction[] = [];

const mockGetTransactions = jest.fn(async () => transactionsState);
const mockCreateTransaction = jest.fn(async (input: any) => {
    const now = Date.now();
    const tx: Transaction = {
        id: `tx-${now}`,
        convexId: undefined,
        type: input.type || "expense",
        amount: input.amount ?? 0,
        currency: input.currency || "PKR",
        note: input.note,
        categoryId: input.categoryId,
        accountId: input.accountId || "acc-1",
        date: input.date || now,
        createdAt: now,
        updatedAt: now,
        syncStatus: "pending",
        lastSyncedAt: undefined,
        deletedAt: null,
        merchant: input.merchant,
        location: input.location,
        tags: input.tags || [],
        confidence: input.confidence,
        source: input.source,
    };
    transactionsState = [tx, ...transactionsState];
    return tx;
});

const mockUpdateTransaction = jest.fn(async (id: string, input: any) => {
    const existing = transactionsState.find((t) => t.id === id);
    if (!existing) return null;
    const updated: Transaction = {
        ...existing,
        ...input,
        updatedAt: Date.now(),
    };
    transactionsState = transactionsState.map((t) =>
        t.id === id ? updated : t
    );
    return updated;
});

const mockDeleteTransaction = jest.fn(async (id: string) => {
    transactionsState = transactionsState.filter((t) => t.id !== id);
});

const syncListeners: (() => void)[] = [];
const mockSyncNow = jest.fn();

jest.mock("@/services/database", () => ({
    database: {
        init: (...args: any[]) => mockInit(...args),
    },
}));

jest.mock("@/services/transactionService", () => ({
    transactionService: {
        getTransactions: (...args: any[]) => mockGetTransactions(...args),
        createTransaction: (...args: any[]) => mockCreateTransaction(...args),
        updateTransaction: (...args: any[]) => mockUpdateTransaction(...args),
        deleteTransaction: (...args: any[]) => mockDeleteTransaction(...args),
    },
}));

jest.mock("@/services/transactionCache", () => ({
    transactionCache: {
        getTransactions: jest.fn(() => null),
        setTransactions: jest.fn(),
        addTransaction: jest.fn(),
        updateTransaction: jest.fn(),
        removeTransaction: jest.fn(),
    },
}));

jest.mock("@/services/syncManager", () => ({
    syncManager: {
        addListener: (cb: () => void) => {
            syncListeners.push(cb);
            return () => {};
        },
    },
    useSyncManager: () => ({
        syncNow: (...args: any[]) => mockSyncNow(...args),
    }),
}));

describe("useTransactions – SYNC-01/02 offline behavior", () => {
    beforeEach(() => {
        transactionsState = [];
        jest.clearAllMocks();
        mockInit.mockResolvedValue(undefined);
        mockGetTransactions.mockImplementation(async () => transactionsState);
        syncListeners.length = 0;
    });

    it("SYNC-01: creates transactions offline and refreshes after sync completion", async () => {
        const { result } = renderHook(() => useTransactions());

        await waitFor(() => expect(mockInit).toHaveBeenCalled());
        await waitFor(() => expect(mockGetTransactions).toHaveBeenCalled());

        expect(result.current.transactions).toEqual([]);

        await act(async () => {
            await result.current.addTransaction({
                type: "expense",
                amount: 2500,
                currency: "PKR",
                note: "Offline Groceries",
                accountId: "acc-1",
            } as any);
        });

        await waitFor(() => {
            expect(mockCreateTransaction).toHaveBeenCalled();
            expect(result.current.transactions.length).toBe(1);
            expect(result.current.transactions[0].note).toBe(
                "Offline Groceries"
            );
            expect(result.current.transactions[0].syncStatus).toBe("pending");
            expect(mockSyncNow).toHaveBeenCalled();
        });

        transactionsState = transactionsState.map((tx) => ({
            ...tx,
            syncStatus: "synced",
        }));

        const callsBeforeSync = mockGetTransactions.mock.calls.length;

        await act(async () => {
            syncListeners.forEach((fn) => fn());
        });

        await waitFor(() => {
            expect(
                mockGetTransactions.mock.calls.length,
            ).toBeGreaterThan(callsBeforeSync);
            expect(result.current.transactions[0].syncStatus).toBe("synced");
        });
    });

    it("SYNC-02: updates and deletes transactions offline with optimistic state and sync triggers", async () => {
        const now = Date.now();
        transactionsState = [
            {
                id: "tx-1",
                convexId: undefined,
                type: "expense",
                amount: 1000,
                currency: "PKR",
                note: "Original",
                categoryId: "cat-1",
                accountId: "acc-1",
                date: now,
                createdAt: now,
                updatedAt: now,
                syncStatus: "pending",
                lastSyncedAt: undefined,
                deletedAt: null,
                merchant: undefined,
                location: undefined,
                tags: [],
                confidence: undefined,
                source: "manual",
            },
        ];

        const { result } = renderHook(() => useTransactions());

        await waitFor(() => expect(mockInit).toHaveBeenCalled());
        await waitFor(() => expect(mockGetTransactions).toHaveBeenCalled());

        expect(result.current.transactions).toHaveLength(1);

        await act(async () => {
            await result.current.updateTransaction("tx-1", {
                note: "Updated",
                amount: 2000,
            } as any);
        });

        await waitFor(() => {
            expect(mockUpdateTransaction).toHaveBeenCalledWith("tx-1", {
                note: "Updated",
                amount: 2000,
            });
            expect(result.current.transactions[0].note).toBe("Updated");
            expect(result.current.transactions[0].amount).toBe(2000);
            expect(mockSyncNow).toHaveBeenCalled();
        });

        await act(async () => {
            await result.current.deleteTransaction("tx-1");
        });

        await waitFor(() => {
            expect(mockDeleteTransaction).toHaveBeenCalledWith("tx-1");
            expect(result.current.transactions).toHaveLength(0);
            expect(mockSyncNow).toHaveBeenCalledTimes(2);
        });
    });
});
