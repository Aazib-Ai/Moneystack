import React from "react";
import { render } from "@testing-library/react-native";

import { TransactionItem } from "../components/transactions/TransactionItem";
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
        expense: "#aa0000",
        income: "#00aa00",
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
    FluentEmoji: ({ emoji }: any) => <TextBase>{emoji}</TextBase>,
  };
});

jest.mock("../utils/categoryIcons", () => ({
  getCategoryStyle: (categoryId?: string, note?: string) => ({
    icon: "🍽️",
    label: note || "Dining",
    bgColor: "#222222",
  }),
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

describe("TransactionItem – HOME-03 row rendering", () => {
  it("renders note, currency, and signed amount", () => {
    const tx = makeTransaction({
      id: "tx-1",
      type: "expense",
      amount: 2500,
      currency: "PKR",
      note: "Groceries",
    });

    const { getByText, getAllByText } = render(
      <TransactionItem transaction={tx} onPress={jest.fn()} />,
    );

    expect(getAllByText("Groceries").length).toBeGreaterThan(0);
    expect(getByText("PKR")).toBeTruthy();
    expect(getByText(/-2,500\.00/)).toBeTruthy();
  });

  it("uses + sign for income transactions", () => {
    const tx = makeTransaction({
      id: "tx-2",
      type: "income",
      amount: 1500,
      currency: "PKR",
      note: "Salary",
    });

    const { getByText } = render(
      <TransactionItem transaction={tx} onPress={jest.fn()} />,
    );

    expect(getByText(/^\+1,500\.00$/)).toBeTruthy();
  });
});
