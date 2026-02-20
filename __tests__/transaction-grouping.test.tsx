import React from "react";
import { render } from "@testing-library/react-native";

import { TransactionList } from "../components/transactions/TransactionList";
import { groupTransactionsByDate } from "../utils/transactionGrouping";
import { Transaction } from "../types/transaction";

jest.mock("react-native-unistyles", () => ({
  useUnistyles: () => ({
    theme: {
      colors: {
        primary: "#00ff00",
        secondary: "#ffffff",
        background: "#000000",
        surface: "#111111",
        textBody: "#cccccc",
        textHeading: "#eeeeee",
        border: "#333333",
        error: "#ff0000",
        shadow: "#000000",
        tertiary: "#999999",
      },
      radii: {
        card: 8,
        input: 8,
      },
      spacing: {
        md: 12,
        xl: 24,
        sm: 8,
      },
      typography: {
        fontFamily: {
          medium: "System",
        },
      },
    },
  }),
}));

jest.mock("../components/ui", () => {
  const ReactNative = require("react-native");
  const TextBase = (props: any) => <ReactNative.Text {...props} />;
  const ViewBase = (props: any) => <ReactNative.View {...props} />;

  return {
    Box: ViewBase,
    Text: TextBase,
  };
});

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

describe("groupTransactionsByDate", () => {
  it("groups transactions into Today, Yesterday, and date labels", () => {
    const today = new Date();
    const yesterday = new Date();
    const older = new Date();

    yesterday.setDate(today.getDate() - 1);
    older.setDate(today.getDate() - 7);

    const transactions: Transaction[] = [
      makeTransaction({ id: "t1", date: today.getTime() }),
      makeTransaction({ id: "t2", date: yesterday.getTime() }),
      makeTransaction({ id: "t3", date: older.getTime() }),
    ];

    const groups = groupTransactionsByDate(transactions);

    expect(groups.length).toBe(3);
    const labels = groups.map((g) => g.dateLabel);
    expect(labels).toContain("Today");
    expect(labels).toContain("Yesterday");
  });
});

describe("TransactionList – HOME-03 rendering", () => {
  it("renders grouped headers and empty state correctly", () => {
    const today = new Date();
    const txs: Transaction[] = [
      makeTransaction({ id: "t1", date: today.getTime(), note: "Lunch" }),
      makeTransaction({ id: "t2", date: today.getTime(), note: "Groceries" }),
    ];

    const { getByText, rerender } = render(
      <TransactionList
        transactions={txs}
        isLoading={false}
        isRefreshing={false}
        isLoadingMore={false}
        onRefresh={() => {}}
        onLoadMore={() => {}}
      />,
    );

    expect(getByText("Today")).toBeTruthy();

    rerender(
      <TransactionList
        transactions={[]}
        isLoading={false}
        isRefreshing={false}
        isLoadingMore={false}
        onRefresh={() => {}}
        onLoadMore={() => {}}
      />,
    );

    expect(getByText("No transactions found.")).toBeTruthy();
  });

  it("shows loading and loading-more indicators based on flags", () => {
    const { getByTestId, queryByTestId, rerender } = render(
      <TransactionList
        transactions={[]}
        isLoading={true}
        isRefreshing={false}
        isLoadingMore={false}
        onRefresh={() => {}}
        onLoadMore={() => {}}
      />,
    );

    expect(getByTestId("transactions-loading")).toBeTruthy();
    expect(queryByTestId("transactions-list-empty")).toBeNull();

    rerender(
      <TransactionList
        transactions={[]}
        isLoading={false}
        isRefreshing={false}
        isLoadingMore={true}
        onRefresh={() => {}}
        onLoadMore={() => {}}
      />,
    );

    expect(getByTestId("transactions-loading-more")).toBeTruthy();
  });
});
