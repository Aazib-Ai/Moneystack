import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";

import AssetOverview from "@/components/assets/AssetOverview";
import AddAssetSheet from "@/components/assets/AddAssetSheet";
import AssetDetailSheet from "@/components/assets/AssetDetailSheet";
import { AssetValuation, AssetWithSummary, NetWorthSummary } from "@/types/asset";

const mockUseAssets = jest.fn();

jest.mock("react-native-unistyles", () => {
  const theme = {
    colors: {
      primary: "#00ff00",
      secondary: "#ffffff",
      background: "#000000",
      surface: "#111111",
      textBody: "#cccccc",
      textHeading: "#eeeeee",
      inverseText: "#ffffff",
      border: "#333333",
      error: "#ff0000",
      errorSurface: "#330000",
      shadow: "#000000",
      tertiary: "#999999",
      expense: "#aa0000",
      income: "#00aa00",
      textOnActiveTab: "#000000",
      assetAccent: "#3366ff",
      assetAccentLight: "#e0e8ff",
      assetGain: "#00cc66",
      assetLoss: "#ff3366",
      assetLiquid: "#33ccff",
      assetPhysical: "#ffcc66",
    },
    spacing: {
      xs: 4,
      sm: 8,
      md: 12,
      lg: 24,
      xl: 32,
      xxl: 40,
    },
    radii: {
      card: 16,
      input: 12,
      small: 8,
      button: 999,
    },
    typography: {
      fontFamily: {
        medium: "System",
      },
    },
  };

  return {
    useUnistyles: () => ({
      theme,
    }),
  };
});

jest.mock("@/components/ui", () => {
  const ReactNative = require("react-native");
  const ViewBase = (props: any) => <ReactNative.View {...props} />;
  const TextBase = (props: any) => <ReactNative.Text {...props} />;

  const Input = ({ placeholder, value, onChangeText, ...rest }: any) => {
    return (
      <ReactNative.TextInput
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        {...rest}
      />
    );
  };

  return {
    Box: ViewBase,
    Text: TextBase,
    Input,
  };
});

jest.mock("@/hooks/useAssets", () => ({
  useAssets: () => mockUseAssets(),
}));

jest.mock("@expo/vector-icons", () => {
  const ReactNative = require("react-native");
  return {
    Ionicons: ({ name, ...rest }: { name: string }) => (
      <ReactNative.Text testID={`icon-${name}`} {...rest}>
        {name}
      </ReactNative.Text>
    ),
  };
});

function makeAsset(partial: Partial<AssetWithSummary> & { id: string }): AssetWithSummary {
  const now = Date.now();
  return {
    id: partial.id,
    convexId: partial.convexId,
    name: partial.name ?? "Sample Asset",
    category: partial.category ?? "liquid",
    type: partial.type ?? "cash",
    currency: partial.currency ?? "PKR",
    icon: partial.icon ?? "💵",
    liquidityLevel: partial.liquidityLevel ?? "liquid",
    costBasis: partial.costBasis ?? 0,
    currentValue: partial.currentValue ?? 0,
    linkedAccountId: partial.linkedAccountId,
    linkedLoanId: partial.linkedLoanId,
    units: partial.units,
    averageCostPerUnit: partial.averageCostPerUnit,
    lastKnownPricePerUnit: partial.lastKnownPricePerUnit,
    purchaseDate: partial.purchaseDate,
    purchasePrice: partial.purchasePrice,
    depreciationMode: partial.depreciationMode,
    annualRate: partial.annualRate,
    salvageValue: partial.salvageValue,
    salvagePercentOfCost: partial.salvagePercentOfCost,
    maxYears: partial.maxYears,
    createdAt: partial.createdAt ?? now,
    updatedAt: partial.updatedAt ?? now,
    syncStatus: partial.syncStatus ?? "synced",
    lastSyncedAt: partial.lastSyncedAt,
    deletedAt: partial.deletedAt ?? null,
    unrealizedGainLoss: partial.unrealizedGainLoss ?? 0,
    gainLossPercent: partial.gainLossPercent ?? 0,
    shareOfNetWorth: partial.shareOfNetWorth ?? 0,
    valuationCount: partial.valuationCount ?? 0,
    lastValuationDate: partial.lastValuationDate,
  };
}

function makeSummary(partial?: Partial<NetWorthSummary>): NetWorthSummary {
  return {
    totalNetWorth: partial?.totalNetWorth ?? 0,
    totalAssets: partial?.totalAssets ?? 0,
    totalLiabilities: partial?.totalLiabilities ?? 0,
    liquidAssets: partial?.liquidAssets ?? 0,
    investmentAssets: partial?.investmentAssets ?? 0,
    physicalAssets: partial?.physicalAssets ?? 0,
    liquidNetWorth: partial?.liquidNetWorth ?? 0,
    assetCount: partial?.assetCount ?? 0,
  };
}

function makeValuation(partial: Partial<AssetValuation> & { id: string }): AssetValuation {
  const now = Date.now();
  return {
    id: partial.id,
    convexId: partial.convexId,
    assetId: partial.assetId ?? "asset-1",
    date: partial.date ?? now,
    value: partial.value ?? 0,
    source: partial.source ?? "manual",
    note: partial.note,
    createdAt: partial.createdAt ?? now,
    updatedAt: partial.updatedAt ?? now,
    syncStatus: partial.syncStatus ?? "synced",
    lastSyncedAt: partial.lastSyncedAt,
    deletedAt: partial.deletedAt ?? null,
  };
}

describe("Asset System – AssetOverview, AddAssetSheet, AssetDetailSheet (ASSET-01 to ASSET-08)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("ASSET-01: shows EmptyAssetState and opens AddAssetSheet from CTA", () => {
    mockUseAssets.mockReturnValue({
      assets: [],
      netWorthSummary: null,
      isLoading: false,
      createAsset: jest.fn(),
      updateAsset: jest.fn(),
      deleteAsset: jest.fn(),
      addValuation: jest.fn(),
      getValuations: jest.fn(),
      refresh: jest.fn(),
    });

    const { getByText } = render(<AssetOverview />);

    expect(getByText("Track Your Assets")).toBeTruthy();

    const cta = getByText("Add Your First Asset");
    fireEvent.press(cta);

    expect(getByText("Add Asset")).toBeTruthy();
  });

  it("ASSET-02: creates liquid asset from AddAssetSheet and calls onSave", async () => {
    const onClose = jest.fn();
    const onSave = jest.fn().mockResolvedValue(undefined);

    const { getByText, getAllByText, getByPlaceholderText } = render(
      <AddAssetSheet visible onClose={onClose} onSave={onSave} />,
    );

    const cashTemplate = getByText("Cash");
    fireEvent.press(cashTemplate);

    const nameInput = getByPlaceholderText("e.g., Emergency Fund");
    const valueInput = getByPlaceholderText("0");

    fireEvent.changeText(nameInput, "HBL Savings");
    fireEvent.changeText(valueInput, "50000");

    const reviewButton = getAllByText("Review & Confirm")[0];
    fireEvent.press(reviewButton);

    const addButton = getAllByText("Add Asset")[getAllByText("Add Asset").length - 1];
    fireEvent.press(addButton);

    await waitFor(() => expect(onSave).toHaveBeenCalled());

    const payload = onSave.mock.calls[0][0] as any;
    expect(payload.name).toBe("HBL Savings");
    expect(payload.type).toBe("cash");
    expect(payload.category).toBe("liquid");
    expect(payload.liquidityLevel).toBe("liquid");
    expect(payload.currentValue).toBe(50000);
    expect(payload.costBasis).toBe(50000);
  });

  it("ASSET-03: creates investment asset with units and average cost per unit", async () => {
    const onClose = jest.fn();
    const onSave = jest.fn().mockResolvedValue(undefined);

    const { getByText, getAllByText, getByPlaceholderText } = render(
      <AddAssetSheet visible onClose={onClose} onSave={onSave} />,
    );

    const stocksTemplate = getByText("Stocks / ETF");
    fireEvent.press(stocksTemplate);

    const nameInput = getByPlaceholderText("e.g., PSX Portfolio");
    const valueInput = getByPlaceholderText("0");
    const costInput = getByPlaceholderText("What you paid in total");

    fireEvent.changeText(nameInput, "Equity Fund");
    fireEvent.changeText(valueInput, "150000");
    fireEvent.changeText(costInput, "100000");

    const unitsInput = getByPlaceholderText("e.g., 100 shares, 0.5 BTC");
    fireEvent.changeText(unitsInput, "100");

    const reviewButton = getAllByText("Review & Confirm")[0];
    fireEvent.press(reviewButton);

    const addButton = getAllByText("Add Asset")[getAllByText("Add Asset").length - 1];
    fireEvent.press(addButton);

    await waitFor(() => expect(onSave).toHaveBeenCalled());

    const payload = onSave.mock.calls[0][0] as any;
    expect(payload.type).toBe("stock");
    expect(payload.category).toBe("investment");
    expect(payload.liquidityLevel).toBe("semi_liquid");
    expect(payload.units).toBe(100);
    expect(payload.costBasis).toBe(100000);
    expect(payload.currentValue).toBe(150000);
    expect(payload.averageCostPerUnit).toBe(1000);
  });

  it("ASSET-04: creates physical asset with purchase price and derived cost basis", async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2024, 0, 1));

    const onClose = jest.fn();
    const onSave = jest.fn().mockResolvedValue(undefined);

    const { getByText, getAllByText, getByPlaceholderText } = render(
      <AddAssetSheet visible onClose={onClose} onSave={onSave} />,
    );

    const propertyTemplate = getByText("Property");
    fireEvent.press(propertyTemplate);

    const nameInput = getByPlaceholderText("e.g., My Property");
    const valueInput = getByPlaceholderText("0");
    const purchasePriceInput = getByPlaceholderText("What you paid in total");

    fireEvent.changeText(nameInput, "Family Home");
    fireEvent.changeText(valueInput, "2000000");
    fireEvent.changeText(purchasePriceInput, "1500000");

    const reviewButton = getAllByText("Review & Confirm")[0];
    fireEvent.press(reviewButton);

    const addButton = getAllByText("Add Asset")[getAllByText("Add Asset").length - 1];
    fireEvent.press(addButton);

    await waitFor(() => expect(onSave).toHaveBeenCalled());

    const payload = onSave.mock.calls[0][0] as any;
    expect(payload.type).toBe("real_estate");
    expect(payload.category).toBe("physical");
    expect(payload.purchasePrice).toBe(1500000);
    expect(payload.costBasis).toBe(1500000);
    expect(payload.currentValue).toBe(2000000);
    expect(typeof payload.purchaseDate).toBe("number");

    jest.useRealTimers();
  });

  it("ASSET-05: liquidity filter shows correct assets and summary totals", () => {
    const liquidAsset = makeAsset({
      id: "asset-liquid",
      name: "Cash Wallet",
      category: "liquid",
      type: "cash",
      liquidityLevel: "liquid",
      currentValue: 100,
      costBasis: 100,
    });

    const investmentAsset = makeAsset({
      id: "asset-invest",
      name: "Stock Fund",
      category: "investment",
      type: "stock",
      liquidityLevel: "semi_liquid",
      currentValue: 200,
      costBasis: 150,
    });

    const physicalAsset = makeAsset({
      id: "asset-physical",
      name: "House",
      category: "physical",
      type: "real_estate",
      liquidityLevel: "illiquid",
      currentValue: 700,
      costBasis: 500,
    });

    const summary = makeSummary({
      totalAssets: 1000,
      liquidAssets: 100,
      investmentAssets: 200,
      physicalAssets: 700,
    });

    mockUseAssets.mockReturnValue({
      assets: [liquidAsset, investmentAsset, physicalAsset],
      netWorthSummary: summary,
      isLoading: false,
      createAsset: jest.fn(),
      updateAsset: jest.fn(),
      deleteAsset: jest.fn(),
      addValuation: jest.fn(),
      getValuations: jest.fn(),
      refresh: jest.fn(),
    });

    const { getAllByText, getByText, queryByText } = render(<AssetOverview />);

    expect(getByText("TOTAL ASSETS")).toBeTruthy();
    expect(getByText("PKR 1,000")).toBeTruthy();

    fireEvent.press(getAllByText("Liquid")[0]);
    expect(getByText("LIQUID ASSETS")).toBeTruthy();
    expect(getAllByText("PKR 100")[0]).toBeTruthy();
    expect(getByText("Cash Wallet")).toBeTruthy();
    expect(queryByText("Stock Fund")).toBeNull();
    expect(queryByText("House")).toBeNull();

    fireEvent.press(getByText("Semi-liquid"));
    expect(getByText("SEMI-LIQUID ASSETS")).toBeTruthy();
    expect(getAllByText("PKR 200")[0]).toBeTruthy();
    expect(getByText("Stock Fund")).toBeTruthy();
    expect(queryByText("Cash Wallet")).toBeNull();
    expect(queryByText("House")).toBeNull();

    fireEvent.press(getByText("Illiquid"));
    expect(getByText("ILLIQUID ASSETS")).toBeTruthy();
    expect(getAllByText("PKR 700")[0]).toBeTruthy();
    expect(getByText("House")).toBeTruthy();
    expect(queryByText("Cash Wallet")).toBeNull();
    expect(queryByText("Stock Fund")).toBeNull();
  });

  it("ASSET-06: AssetDetailSheet shows valuations and summary for selected asset", async () => {
    const asset = makeAsset({
      id: "asset-detail",
      name: "Equity Portfolio",
      category: "investment",
      type: "stock",
      liquidityLevel: "semi_liquid",
      currentValue: 150000,
      costBasis: 100000,
      unrealizedGainLoss: 50000,
      gainLossPercent: 50,
      shareOfNetWorth: 25,
    });

    const valuations: AssetValuation[] = [
      makeValuation({
        id: "val-1",
        assetId: "asset-detail",
        value: 150000,
        note: "Quarterly update",
      }),
    ];

    const onGetValuations = jest.fn().mockResolvedValue(valuations);

    const { getByText } = render(
      <AssetDetailSheet
        visible
        onClose={jest.fn()}
        asset={asset}
        onUpdate={jest.fn()}
        onDelete={jest.fn()}
        onAddValuation={jest.fn()}
        onGetValuations={onGetValuations}
      />,
    );

    await waitFor(() => expect(onGetValuations).toHaveBeenCalledWith("asset-detail"));

    expect(getByText("Asset Detail")).toBeTruthy();
    expect(getByText("Equity Portfolio")).toBeTruthy();
    expect(getByText("Share of Net Worth")).toBeTruthy();
    expect(getByText("Quarterly update")).toBeTruthy();
  });

  it("ASSET-07: adding valuation calls onAddValuation and refreshes valuations", async () => {
    const asset = makeAsset({
      id: "asset-valuation",
      name: "Gold Bars",
      category: "physical",
      type: "gold",
      liquidityLevel: "semi_liquid",
      currentValue: 500000,
      costBasis: 400000,
    });

    const valuations: AssetValuation[] = [
      makeValuation({
        id: "val-old",
        assetId: "asset-valuation",
        value: 500000,
      }),
    ];

    const onGetValuations = jest.fn().mockResolvedValue(valuations);
    const onAddValuation = jest.fn().mockResolvedValue(undefined);

    const { getByText, getByPlaceholderText } = render(
      <AssetDetailSheet
        visible
        onClose={jest.fn()}
        asset={asset}
        onUpdate={jest.fn()}
        onDelete={jest.fn()}
        onAddValuation={onAddValuation}
        onGetValuations={onGetValuations}
      />,
    );

    await waitFor(() => expect(onGetValuations).toHaveBeenCalled());

    const updateButton = getByText("Update");
    fireEvent.press(updateButton);

    const valueInput = getByPlaceholderText("Current value");
    const noteInput = getByPlaceholderText("Note (optional)");

    fireEvent.changeText(valueInput, "550000");
    fireEvent.changeText(noteInput, "New appraisal");

    const saveButton = getByText("Save Valuation");
    fireEvent.press(saveButton);

    await waitFor(() => expect(onAddValuation).toHaveBeenCalled());

    const payload = onAddValuation.mock.calls[0][0] as any;
    expect(payload.assetId).toBe("asset-valuation");
    expect(payload.value).toBe(550000);
    expect(payload.note).toBe("New appraisal");

    await waitFor(() => expect(onGetValuations).toHaveBeenCalledTimes(2));
  });

  it("ASSET-08: delete asset from detail sheet triggers confirmation and onDelete", async () => {
    const asset = makeAsset({
      id: "asset-delete",
      name: "Old Car",
      category: "physical",
      type: "vehicle",
      liquidityLevel: "illiquid",
      currentValue: 300000,
      costBasis: 500000,
    });

    const onClose = jest.fn();
    const onDelete = jest.fn().mockResolvedValue(undefined);
    const onGetValuations = jest.fn().mockResolvedValue([]);

    const alertSpy = jest
      .spyOn(require("react-native").Alert, "alert")
      .mockImplementation((_title: string, _message?: string, buttons?: any[]) => {
        const confirm = buttons && buttons.find((b: any) => b.style === "destructive");
        if (confirm && confirm.onPress) {
          confirm.onPress();
        }
      });

    const { getByTestId } = render(
      <AssetDetailSheet
        visible
        onClose={onClose}
        asset={asset}
        onUpdate={jest.fn()}
        onDelete={onDelete}
        onAddValuation={jest.fn()}
        onGetValuations={onGetValuations}
      />,
    );

    const trashIcon = getByTestId("icon-trash-outline");
    fireEvent.press(trashIcon);

    await waitFor(() => expect(onDelete).toHaveBeenCalledWith("asset-delete"));
    expect(onClose).toHaveBeenCalled();

    alertSpy.mockRestore();
  });
});
