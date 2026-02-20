import React from "react";
import { render } from "@testing-library/react-native";

import { TransactionCard } from "../components/transactions/TransactionCard";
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
    };
});

function makeTransaction(
    partial: Partial<Transaction> & { id: string },
): Transaction {
    const now = Date.now();
    return {
        id: partial.id,
        convexId: partial.convexId,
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

describe("TransactionCard – SYNC-01 pending indicator", () => {
    it("shows cloud upload icon for pending transactions", () => {
        const tx = makeTransaction({
            id: "tx-1",
            type: "expense",
            amount: 2500,
            currency: "PKR",
            note: "Offline Groceries",
            syncStatus: "pending",
        });

        const { getByText, getByTestId } = render(
            <TransactionCard transaction={tx} />,
        );

        expect(getByText("Offline Groceries")).toBeTruthy();
        expect(getByTestId("icon-cloud-upload-outline")).toBeTruthy();
    });

    it("does not render pending icon for synced transactions", () => {
        const tx = makeTransaction({
            id: "tx-2",
            type: "expense",
            amount: 2500,
            currency: "PKR",
            note: "Synced Groceries",
            syncStatus: "synced",
        });

        const { getByText, queryByTestId } = render(
            <TransactionCard transaction={tx} />,
        );

        expect(getByText("Synced Groceries")).toBeTruthy();
        expect(queryByTestId("icon-cloud-upload-outline")).toBeNull();
    });
});

