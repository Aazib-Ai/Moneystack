import { transactionService } from "@/services/transactionService";
import { database } from "@/services/database";
import { Transaction } from "@/types/transaction";

jest.mock("@/services/database", () => ({
    database: {
        waitForReady: jest.fn().mockResolvedValue(undefined),
        getDb: jest.fn(),
        parseTags: jest.fn((tags: string | null) =>
            tags ? JSON.parse(tags) : null
        ),
    },
}));

describe("TransactionService – Offline sync and reconciliation", () => {
    let mockDb: {
        executeSync: jest.Mock;
    };

    beforeEach(() => {
        jest.clearAllMocks();
        mockDb = {
            executeSync: jest.fn(),
        };
        (database.getDb as jest.Mock).mockReturnValue(mockDb);
    });

    it("SYNC-03: getPendingSync returns mapped pending transactions ordered by updated_at", async () => {
        const rows = [
            {
                id: "tx-1",
                convex_id: "cvx-1",
                type: "expense",
                amount: 100,
                currency: "PKR",
                note: "Old",
                category_id: "cat-1",
                account_id: "acc-1",
                date: 10,
                created_at: 1,
                updated_at: 2,
                sync_status: "pending",
                last_synced_at: null,
                merchant: null,
                location: null,
                tags: '["food"]',
                confidence: null,
                source: "manual",
                deleted_at: null,
            },
            {
                id: "tx-2",
                convex_id: "cvx-2",
                type: "income",
                amount: 200,
                currency: "PKR",
                note: "New",
                category_id: "cat-2",
                account_id: "acc-2",
                date: 20,
                created_at: 3,
                updated_at: 4,
                sync_status: "pending",
                last_synced_at: null,
                merchant: null,
                location: null,
                tags: '["salary"]',
                confidence: null,
                source: "manual",
                deleted_at: null,
            },
        ];

        mockDb.executeSync.mockReturnValueOnce({ rows });

        const result = await transactionService.getPendingSync();

        expect(mockDb.executeSync).toHaveBeenCalledWith(
            "SELECT * FROM transactions WHERE sync_status = 'pending' ORDER BY updated_at ASC"
        );
        expect(result).toHaveLength(2);
        expect(result[0].id).toBe("tx-1");
        expect(result[1].id).toBe("tx-2");
        expect(result[0].tags).toEqual(["food"]);
        expect(result[1].tags).toEqual(["salary"]);
    });

    it("SYNC-03: bulkMarkAsSynced performs atomic updates and queue cleanup", async () => {
        const updates = [
            { localId: "local-1", convexId: "remote-1" },
            { localId: "local-2", convexId: "remote-2" },
        ];

        await transactionService.bulkMarkAsSynced(updates);

        expect(database.waitForReady).toHaveBeenCalled();
        expect(mockDb.executeSync).toHaveBeenCalledWith("BEGIN TRANSACTION");

        const updateCalls = mockDb.executeSync.mock.calls.filter(
            (call) =>
                typeof call[0] === "string" &&
                (call[0] as string).includes("UPDATE transactions")
        );
        const deleteCalls = mockDb.executeSync.mock.calls.filter(
            (call) =>
                typeof call[0] === "string" &&
                (call[0] as string).includes("DELETE FROM sync_queue")
        );

        expect(updateCalls).toHaveLength(2);
        expect(deleteCalls).toHaveLength(2);
        expect(mockDb.executeSync).toHaveBeenCalledWith("COMMIT");
        expect(
            mockDb.executeSync.mock.calls.find(
                (call) =>
                    typeof call[0] === "string" &&
                    (call[0] as string).includes("ROLLBACK")
            )
        ).toBeUndefined();
    });

    it("SYNC-03: bulkMarkAsSynced is a no-op when updates are empty", async () => {
        await transactionService.bulkMarkAsSynced([]);

        expect(database.waitForReady).not.toHaveBeenCalled();
        expect(mockDb.executeSync).not.toHaveBeenCalled();
    });

    it("SYNC-04: syncWithRemote inserts remote transactions on fresh device", async () => {
        const now = 1700000000000;
        jest.spyOn(Date, "now").mockReturnValue(now);

        mockDb.executeSync.mockImplementation((sql: string) => {
            if (sql.includes("SELECT id, updated_at, deleted_at")) {
                return { rows: [] };
            }
            return { rows: [] };
        });

        const remote: Transaction[] = [
            {
                id: "tx-remote-1",
                convexId: "cvx-remote-1",
                type: "expense",
                amount: 500,
                currency: "PKR",
                note: "Remote Expense",
                categoryId: "cat-1",
                accountId: "acc-1",
                date: 1000,
                createdAt: 900,
                updatedAt: 1100,
                syncStatus: "synced",
                lastSyncedAt: 1100,
                merchant: "Store",
                location: "City",
                tags: ["food"],
                confidence: 0.9,
                source: "remote",
                deletedAt: null,
            },
        ];

        await transactionService.syncWithRemote(remote);

        expect(database.waitForReady).toHaveBeenCalled();
        expect(mockDb.executeSync).toHaveBeenCalledWith("BEGIN TRANSACTION");

        const selectCall = mockDb.executeSync.mock.calls.find(
            (call) =>
                typeof call[0] === "string" &&
                (call[0] as string).includes("SELECT id, updated_at, deleted_at")
        );
        expect(selectCall).toBeDefined();

        const insertCall = mockDb.executeSync.mock.calls.find(
            (call) =>
                typeof call[0] === "string" &&
                (call[0] as string).includes("INSERT INTO transactions")
        );

        expect(insertCall).toBeDefined();
        const insertParams = insertCall?.[1] as any[];

        expect(insertParams).toEqual([
            "tx-remote-1",
            "cvx-remote-1",
            "expense",
            500,
            "PKR",
            "Remote Expense",
            "cat-1",
            "acc-1",
            1000,
            900,
            1100,
            "synced",
            now,
            "Store",
            "City",
            JSON.stringify(["food"]),
            0.9,
            "remote",
            null,
        ]);

        expect(mockDb.executeSync).toHaveBeenCalledWith("COMMIT");
    });

    it("SYNC-03: syncWithRemote applies server-wins updates for newer remote data", async () => {
        const now = 1800000000000;
        jest.spyOn(Date, "now").mockReturnValue(now);

        mockDb.executeSync.mockImplementation((sql: string) => {
            if (sql.includes("SELECT id, updated_at, deleted_at")) {
                return {
                    rows: [
                        {
                            id: "tx-1",
                            updated_at: 1000,
                            deleted_at: null,
                        },
                    ],
                };
            }
            return { rows: [] };
        });

        const remote: Transaction[] = [
            {
                id: "tx-1",
                convexId: "cvx-1",
                type: "expense",
                amount: 999,
                currency: "PKR",
                note: "Remote Updated",
                categoryId: "cat-2",
                accountId: "acc-1",
                date: 2000,
                createdAt: 900,
                updatedAt: 3000,
                syncStatus: "synced",
                lastSyncedAt: 3000,
                merchant: "New Store",
                location: "New City",
                tags: ["updated"],
                confidence: 0.8,
                source: "remote",
                deletedAt: null,
            },
        ];

        await transactionService.syncWithRemote(remote);

        const updateCall = mockDb.executeSync.mock.calls.find(
            (call) =>
                typeof call[0] === "string" &&
                (call[0] as string).includes("UPDATE transactions") &&
                (call[0] as string).includes("SET convex_id")
        );

        expect(updateCall).toBeDefined();
        const updateParams = updateCall?.[1] as any[];

        expect(updateParams).toEqual([
            "cvx-1",
            "expense",
            999,
            "PKR",
            "Remote Updated",
            "cat-2",
            "acc-1",
            2000,
            3000,
            "synced",
            now,
            "New Store",
            "New City",
            JSON.stringify(["updated"]),
            0.8,
            "remote",
            "tx-1",
        ]);
    });

    it("SYNC-03: syncWithRemote marks locally-present but remotely-missing transactions as deleted", async () => {
        const now = 1900000000000;
        jest.spyOn(Date, "now").mockReturnValue(now);

        mockDb.executeSync.mockImplementation((sql: string) => {
            if (sql.includes("SELECT id, updated_at, deleted_at")) {
                return {
                    rows: [
                        {
                            id: "keep",
                            updated_at: 1000,
                            deleted_at: null,
                        },
                        {
                            id: "to-delete",
                            updated_at: 1100,
                            deleted_at: null,
                        },
                    ],
                };
            }
            return { rows: [] };
        });

        const remote: Transaction[] = [
            {
                id: "keep",
                convexId: "cvx-keep",
                type: "expense",
                amount: 100,
                currency: "PKR",
                note: "Keep",
                categoryId: "cat-1",
                accountId: "acc-1",
                date: 2000,
                createdAt: 900,
                updatedAt: 2500,
                syncStatus: "synced",
                lastSyncedAt: 2500,
                merchant: "Store",
                location: "City",
                tags: [],
                confidence: 1,
                source: "remote",
                deletedAt: null,
            },
        ];

        await transactionService.syncWithRemote(remote);

        const deleteCall = mockDb.executeSync.mock.calls.find(
            (call) =>
                typeof call[0] === "string" &&
                (call[0] as string).includes(
                    "UPDATE transactions"
                ) &&
                (call[0] as string).includes("SET deleted_at")
        );

        expect(deleteCall).toBeDefined();
        const deleteParams = deleteCall?.[1] as any[];

        expect(deleteParams).toEqual([
            now,
            "to-delete",
        ]);
    });
});

