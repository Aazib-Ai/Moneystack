import { renderHook, act, waitFor } from "@testing-library/react-native";

import { useInfiniteTransactions } from "@/hooks/useInfiniteTransactions";
import { Transaction } from "@/types/transaction";

jest.mock("@/services/database", () => ({
  database: {
    init: jest.fn().mockResolvedValue(undefined),
    waitForReady: jest.fn().mockResolvedValue(undefined),
    getDb: jest.fn(),
  },
}));

const mockGetTransactions = jest.fn();

jest.mock("@/services/transactionService", () => ({
  transactionService: {
    getTransactions: (...args: any[]) => mockGetTransactions(...args),
  },
}));

function makeTransaction(partial: Partial<Transaction> & { id: string }): Transaction {
  const now = Date.now();
  return {
    id: partial.id,
    type: partial.type ?? "expense",
    amount: partial.amount ?? 0,
    currency: partial.currency ?? "PKR",
    note: partial.note,
    categoryId: partial.categoryId,
    accountId: partial.accountId ?? "acc-1",
    date: partial.date ?? now,
    createdAt: partial.createdAt ?? now,
    updatedAt: partial.updatedAt ?? now,
    syncStatus: partial.syncStatus ?? "synced",
    lastSyncedAt: partial.lastSyncedAt,
    deletedAt: partial.deletedAt ?? null,
    merchant: partial.merchant,
    location: partial.location,
    tags: partial.tags,
    confidence: partial.confidence,
    source: partial.source,
  };
}

describe("useInfiniteTransactions core behavior", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("loads initial page once DB is ready with initial filters", async () => {
    const firstPage: Transaction[] = [
      makeTransaction({ id: "t1", type: "income" }),
      makeTransaction({ id: "t2", type: "expense" }),
    ];

    mockGetTransactions.mockResolvedValueOnce(firstPage);

    const { result } = renderHook(() =>
      useInfiniteTransactions({ type: "income" }),
    );

    act(() => {
      jest.runAllTimers();
    });

    await waitFor(() => {
      expect(result.current.transactions).toEqual(firstPage);
    });

    expect(mockGetTransactions).toHaveBeenCalledWith({
      type: "income",
      limit: 50,
      offset: 0,
    });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.hasMore).toBe(false);
  });

  it("applies search debounce when updating searchQuery", async () => {
    const pageWithSearch: Transaction[] = [makeTransaction({ id: "s1", note: "Coffee" })];

    mockGetTransactions.mockResolvedValue(pageWithSearch);

    const { result } = renderHook(() =>
      useInfiniteTransactions(),
    );

    await waitFor(() => {
      expect(mockGetTransactions).toHaveBeenCalled();
    });
    mockGetTransactions.mockClear();

    act(() => {
      result.current.updateFilter({ searchQuery: "cof" });
    });

    expect(mockGetTransactions).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(300);
    });

    await waitFor(() => {
      expect(mockGetTransactions).toHaveBeenCalled();
    });

    expect(mockGetTransactions).toHaveBeenCalledWith({
      searchQuery: "cof",
      limit: 50,
      offset: 0,
    });
    expect(result.current.transactions).toEqual(pageWithSearch);
  });

  it("loads additional pages with loadMore and appends results", async () => {
    const firstPage: Transaction[] = Array.from({ length: 50 }).map((_, index) =>
      makeTransaction({ id: `p1-${index}` }),
    );
    const secondPage: Transaction[] = Array.from({ length: 10 }).map((_, index) =>
      makeTransaction({ id: `p2-${index}` }),
    );

    mockGetTransactions
      .mockResolvedValueOnce(firstPage)
      .mockResolvedValueOnce(secondPage);

    const { result } = renderHook(() =>
      useInfiniteTransactions(),
    );

    act(() => {
      jest.runAllTimers();
    });

    await waitFor(() => {
      expect(result.current.transactions).toHaveLength(50);
    });

    expect(result.current.transactions).toHaveLength(50);
    expect(result.current.hasMore).toBe(true);

    await act(async () => {
      result.current.loadMore();
    });

    await waitFor(() => {
      expect(mockGetTransactions).toHaveBeenLastCalledWith({
        limit: 50,
        offset: 50,
      });
    });

    expect(result.current.transactions).toHaveLength(60);
    expect(result.current.hasMore).toBe(false);
    expect(result.current.isLoadingMore).toBe(false);
  });

  it("refresh replaces data and toggles refreshing flags", async () => {
    const firstPage: Transaction[] = [makeTransaction({ id: "initial" })];
    const refreshedPage: Transaction[] = [makeTransaction({ id: "refreshed" })];

    mockGetTransactions
      .mockResolvedValueOnce(firstPage)
      .mockResolvedValueOnce(refreshedPage);

    const { result } = renderHook(() =>
      useInfiniteTransactions(),
    );

    act(() => {
      jest.runAllTimers();
    });

    await waitFor(() => {
      expect(result.current.transactions[0].id).toBe("initial");
    });

    expect(result.current.transactions[0].id).toBe("initial");

    await act(async () => {
      result.current.refresh();
    });

    await waitFor(() => {
      expect(mockGetTransactions).toHaveBeenLastCalledWith({
        limit: 50,
        offset: 0,
      });
    });
    expect(result.current.transactions[0].id).toBe("refreshed");
    expect(result.current.isRefreshing).toBe(false);
    expect(result.current.isLoading).toBe(false);
  });
});
