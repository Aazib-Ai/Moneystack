import { database } from "@/services/database";
import { assetService } from "@/services/assetService";

jest.mock("expo-crypto", () => ({
  randomUUID: jest.fn(() => "test-uuid"),
}));

jest.mock("@/services/database", () => ({
  database: {
    waitForReady: jest.fn().mockResolvedValue(undefined),
    getDb: jest.fn(),
  },
}));

describe("AssetService – net worth summary", () => {
  let mockDb: any;

  beforeEach(() => {
    jest.clearAllMocks();
    mockDb = {
      executeSync: jest.fn(),
    };
    (database.getDb as jest.Mock).mockReturnValue(mockDb);
  });

  it("computes net worth summary from categorized assets and loan principals", async () => {
    mockDb.executeSync
      .mockReturnValueOnce({
        rows: [
          { category: "liquid", total_value: 100000, count: 2 },
          { category: "investment", total_value: 300000, count: 1 },
          { category: "physical", total_value: 50000, count: 1 },
        ],
      })
      .mockReturnValueOnce({
        rows: [{ total: 200000 }],
      });

    const summary = await assetService.getNetWorthSummary();

    expect(mockDb.executeSync).toHaveBeenCalledWith(
      expect.stringContaining("FROM assets"),
    );
    expect(mockDb.executeSync).toHaveBeenCalledWith(
      expect.stringContaining("FROM loans"),
    );

    expect(summary.liquidAssets).toBe(100000);
    expect(summary.investmentAssets).toBe(300000);
    expect(summary.physicalAssets).toBe(50000);
    expect(summary.assetCount).toBe(4);

    expect(summary.totalAssets).toBe(450000);
    expect(summary.totalLiabilities).toBe(200000);
    expect(summary.totalNetWorth).toBe(250000);
    expect(summary.liquidNetWorth).toBe(100000 - 200000);
  });

  it("treats missing loans table as zero liabilities", async () => {
    mockDb.executeSync
      .mockReturnValueOnce({
        rows: [{ category: "liquid", total_value: 50000, count: 1 }],
      })
      .mockImplementationOnce(() => {
        throw new Error("no such table: loans");
      });

    const summary = await assetService.getNetWorthSummary();

    expect(summary.totalAssets).toBe(50000);
    expect(summary.totalLiabilities).toBe(0);
    expect(summary.totalNetWorth).toBe(50000);
    expect(summary.liquidNetWorth).toBe(50000);
    expect(summary.assetCount).toBe(1);
    expect(summary.liquidAssets).toBe(50000);
    expect(summary.investmentAssets).toBe(0);
    expect(summary.physicalAssets).toBe(0);
  });

  it("returns zero summary when there are no assets", async () => {
    mockDb.executeSync
      .mockReturnValueOnce({
        rows: [],
      })
      .mockReturnValueOnce({
        rows: [{ total: 0 }],
      });

    const summary = await assetService.getNetWorthSummary();

    expect(summary.totalAssets).toBe(0);
    expect(summary.totalLiabilities).toBe(0);
    expect(summary.totalNetWorth).toBe(0);
    expect(summary.liquidNetWorth).toBe(0);
    expect(summary.assetCount).toBe(0);
  });
});

