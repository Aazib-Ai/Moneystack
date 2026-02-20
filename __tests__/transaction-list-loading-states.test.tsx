import React from "react";
import { render } from "@testing-library/react-native";

import { TransactionList } from "@/components/transactions/TransactionList";
import { Transaction } from "@/types/transaction";

jest.mock("react-native-unistyles", () => {
    const theme = {
        colors: {
            primary: "#00ff00",
            background: "#000000",
            textBody: "#cccccc",
        },
        spacing: {
            sm: 8,
            md: 12,
            xl: 24,
        },
        typography: {
            fontFamily: {
                medium: "System",
            },
        },
    };

    return {
        useUnistyles: () => ({ theme }),
    };
});

describe("TransactionList – loading and empty states", () => {
    const baseProps = {
        onRefresh: jest.fn(),
        onLoadMore: jest.fn(),
        isRefreshing: false,
        isLoadingMore: false,
    };

    it("shows loading indicator when initial load is in progress", () => {
        const { getByTestId } = render(
            <TransactionList
                {...baseProps}
                transactions={[]}
                isLoading={true}
            />
        );

        expect(getByTestId("transactions-loading")).toBeTruthy();
    });

    it("shows empty state when not loading and there are no transactions", () => {
        const { getByTestId, getByText } = render(
            <TransactionList
                {...baseProps}
                transactions={[]}
                isLoading={false}
            />
        );

        expect(getByTestId("transactions-list-empty")).toBeTruthy();
        expect(getByText("No transactions found.")).toBeTruthy();
    });

    it("shows loading-more indicator when more data is being fetched", () => {
        const transactions: Transaction[] = [
            {
                id: "tx-1",
                userId: "user-1",
                amount: 100,
                type: "expense",
                category: "food",
                note: "Lunch",
                date: new Date().toISOString(),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                synced: true,
            },
        ];

        const { getByTestId } = render(
            <TransactionList
                {...baseProps}
                transactions={transactions}
                isLoading={false}
                isLoadingMore={true}
            />
        );

        expect(getByTestId("transactions-loading-more")).toBeTruthy();
    });
});
