import React from "react";
import { render } from "@testing-library/react-native";

import HomeScreen from "@/app/(tabs)";

jest.mock("@/services/database", () => ({
    database: {
        init: jest.fn().mockResolvedValue(undefined),
        waitForReady: jest.fn().mockResolvedValue(undefined),
        getDb: jest.fn(),
    },
}));

jest.mock("react-native-unistyles", () => {
    const theme = {
        colors: {
            primary: "#00ff00",
            background: "#000000",
        },
        radii: {
            card: 16,
        },
        spacing: {
            lg: 24,
            xl: 32,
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

jest.mock("@/hooks/useTransactions", () => ({
    useTransactions: () => ({
        transactions: [],
        isLoading: true,
        addTransaction: jest.fn(),
        refresh: jest.fn(),
    }),
}));

jest.mock("@/services/syncManager", () => ({
    useSyncManager: () => ({
        isOnline: true,
        isSyncing: false,
    }),
    syncManager: {
        resetSyncState: jest.fn(),
    },
}));

jest.mock("@/hooks/useUserSync", () => ({
    useUserSync: () => ({
        syncUser: jest.fn(),
        resetSync: jest.fn(),
    }),
}));

jest.mock("@clerk/clerk-expo", () => ({
    useAuth: () => ({
        signOut: jest.fn(),
    }),
    useUser: () => ({
        user: { id: "user-1" },
    }),
}));

jest.mock("@/components/transactions", () => ({
    AddTransactionSheet: () => null,
    FAB: () => null,
    TransactionList: () => null,
}));

describe("HomeScreen – initial loading state", () => {
    it("shows full-screen loading indicator while transactions are loading", () => {
        const { getByTestId } = render(<HomeScreen />);

        expect(getByTestId("home-loading-indicator")).toBeTruthy();
    });
});
