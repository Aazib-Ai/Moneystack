import { fireEvent, render, renderHook, waitFor } from "@testing-library/react-native";
import * as Haptics from "expo-haptics";
import React from "react";
import { Alert } from "react-native";

// Components to test
import HomeScreen from "@/app/(tabs)";
import { AddTransactionSheet } from "@/components/transactions/AddTransactionSheet";
import { useCategories } from "@/hooks/useCategories";

// Mocks
const mockAddTransaction = jest.fn();
const mockSyncUser = jest.fn();
const mockResetSync = jest.fn();
const mockSignOut = jest.fn();
const mockCreateAccount = jest.fn();

// Mock Haptics
jest.mock("expo-haptics", () => ({
    notificationAsync: jest.fn(),
    selectionAsync: jest.fn(),
    impactAsync: jest.fn(),
    NotificationFeedbackType: {
        Error: "Error",
        Success: "Success",
    },
}));

// Mock SecureStore
jest.mock("expo-secure-store", () => ({
    setItemAsync: jest.fn(),
    getItemAsync: jest.fn(),
}));

// Mock Unistyles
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
            radii: { card: 8, input: 8 },
            spacing: { md: 12, xl: 24, sm: 8 },
            typography: { fontFamily: { medium: "System" } },
        },
    }),
}));

// Mock UI Components
jest.mock("@/components/ui", () => {
    const ReactNative = require("react-native");
    const ViewBase = (props: any) => <ReactNative.View {...props} />;
    const TextBase = (props: any) => <ReactNative.Text {...props} />;
    return {
        Box: ViewBase,
        Text: TextBase,
        Input: (props: any) => <ViewBase>{props.children}</ViewBase>,
        IconSymbol: () => <ViewBase />,
    };
});

// Mock Dependencies
jest.mock("@/hooks/useTransactions", () => ({
    useTransactions: () => ({
        transactions: [],
        isLoading: false,
        addTransaction: mockAddTransaction,
        refresh: jest.fn(),
    }),
}));

jest.mock("@/services/syncManager", () => ({
    syncManager: {
        resetSyncState: jest.fn(),
        getIsSyncing: () => false,
        startPeriodicSync: jest.fn(),
        stopPeriodicSync: jest.fn(),
        addListener: jest.fn(() => jest.fn()),
    },
    useSyncManager: jest.fn(() => ({
        isOnline: true,
        isSyncing: false,
    })),
}));

jest.mock("@/hooks/useUserSync", () => ({
    useUserSync: () => ({
        syncUser: mockSyncUser,
        resetSync: mockResetSync,
    }),
}));

jest.mock("@clerk/clerk-expo", () => ({
    useAuth: () => ({
        signOut: mockSignOut,
        isLoaded: true,
        isSignedIn: true,
    }),
    useUser: () => ({
        user: { id: "user_test" },
    }),
}));

jest.mock("@/hooks/useAccounts", () => ({
    useAccounts: () => ({
        accounts: [
            { id: "acc-1", name: "Main", icon: "🏦", balance: 0, currency: "PKR" },
        ],
        createAccount: mockCreateAccount,
        refresh: jest.fn(),
    }),
}));

// NO MOCK for useCategories - allowing integration test for HOME-10

jest.mock("@/services/categoryService", () => ({
    categoryService: {
        seedDefaultCategories: jest.fn(),
        createCategory: jest.fn(),
        updateCategory: jest.fn(),
        deleteCategory: jest.fn(),
        clearAllCategories: jest.fn(),
    }
}));

jest.mock("@/services/categoryCache", () => ({
    categoryCache: {
        getCategories: jest.fn(),
        invalidate: jest.fn(),
    }
}));

jest.mock("@/services/transactionService", () => ({
    transactionService: {
        clearAllTransactions: jest.fn(),
    }
}));

jest.mock("@/services/transactionCache", () => ({
    transactionCache: {
        clear: jest.fn(),
    }
}));

jest.mock("@/services/accountService", () => ({
    accountService: {
        clearAllAccounts: jest.fn(),
    }
}));

jest.mock("@/components/transactions", () => {
    const ReactNative = require("react-native");
    return {
        AddTransactionSheet: require("../components/transactions/AddTransactionSheet").AddTransactionSheet,
        TransactionList: () => <ReactNative.View />,
        FAB: (props: any) => <ReactNative.Button title="FAB" onPress={props.onPress} />,
    };
});

jest.mock("@/components/transactions/AccountPickerSheet", () => ({
    AccountPickerSheet: () => null,
}));

jest.mock("@/components/transactions/CategoryPickerSheet", () => ({
    CategoryPickerSheet: () => null,
}));

jest.mock("@/components/transactions/DatePickerSheet", () => ({
    DatePickerSheet: () => null,
}));

jest.mock("@/components/ui/NumericKeypad", () => {
    const { View, Button } = require("react-native");
    return {
        NumericKeypad: ({
            onPress,
            onDelete,
            onSubmit,
        }: {
            onPress: (key: string) => void;
            onDelete: () => void;
            onSubmit: () => void;
        }) => (
            <View>
                <Button title="1" onPress={() => onPress("1")} />
                <Button title="Done" onPress={onSubmit} />
            </View>
        ),
    };
});

describe("Home Features Test Suite", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(Alert, "alert");
    });

    // HOME-06: Add transaction – validation and error handling
    it("HOME-06: Shows validation error when category is not selected", async () => {
        const onClose = jest.fn();
        const onSubmit = jest.fn();

        const { getByText } = render(
            <AddTransactionSheet visible onClose={onClose} onSubmit={onSubmit} />
        );

        // Enter amount
        fireEvent.press(getByText("1"));

        // Press Done without selecting category
        fireEvent.press(getByText("Done"));

        await waitFor(() => {
            // Should verify Haptics Error was called
            expect(Haptics.notificationAsync).toHaveBeenCalledWith(
                Haptics.NotificationFeedbackType.Error
            );
            // Verify Alert was called
            expect(Alert.alert).toHaveBeenCalledWith(
                'Validation Error',
                'Please select a category'
            );
            // Verify no submission happened
            expect(onSubmit).not.toHaveBeenCalled();
        });
    });

    // HOME-07: Manual sync button behavior
    it("HOME-07: Triggers manual sync on button press", async () => {
        const { getByTestId } = render(<HomeScreen />);
        const syncButton = getByTestId("sync-button");

        fireEvent.press(syncButton);

        await waitFor(() => {
            expect(mockSyncUser).toHaveBeenCalled();
        });
    });

    // HOME-08: Online/offline indicator
    it("HOME-08: Shows offline indicator when network is offline", () => {
        const { useSyncManager } = require("@/services/syncManager");

        // Mock Offline
        useSyncManager.mockReturnValue({ isOnline: false, isSyncing: false });

        const { getByTestId } = render(<HomeScreen />);

        // Verify indicator is present
        expect(getByTestId("offline-indicator")).toBeTruthy();
    });

    it("HOME-08: Hides offline indicator when network is online", () => {
        const { useSyncManager } = require("@/services/syncManager");

        // Mock Online
        useSyncManager.mockReturnValue({ isOnline: true, isSyncing: false });

        const { queryByTestId } = render(<HomeScreen />);

        // Verify indicator is NOT present
        expect(queryByTestId("offline-indicator")).toBeNull();
    });

    // HOME-09: Sign-out icon behavior
    it("HOME-09: Signs out user when sign-out icon is pressed", async () => {
        const { getByTestId } = render(<HomeScreen />);
        const signOutButton = getByTestId("sign-out-button");

        fireEvent.press(signOutButton);

        await waitFor(() => {
            expect(mockSignOut).toHaveBeenCalled();
        });
    });

    // HOME-10: Category seeding on first run
    it("HOME-10: Seeds default categories if list is empty", async () => {
        const { categoryCache } = require("@/services/categoryCache");
        const { categoryService } = require("@/services/categoryService");

        // return empty list
        categoryCache.getCategories.mockResolvedValueOnce([]);
        // return seeded list second time
        categoryCache.getCategories.mockResolvedValueOnce([{ id: "cat-1", name: "Seeded" }]);

        renderHook(() => useCategories());

        await waitFor(() => {
            expect(categoryService.seedDefaultCategories).toHaveBeenCalled();
        });
    });

    it("HOME-10: Does not seed if categories already exist", async () => {
        const { categoryCache } = require("@/services/categoryCache");
        const { categoryService } = require("@/services/categoryService");

        categoryCache.getCategories.mockResolvedValueOnce([{ id: "cat-1", name: "Existing" }]);

        renderHook(() => useCategories());

        await waitFor(() => {
            expect(categoryService.seedDefaultCategories).not.toHaveBeenCalled();
        });
    });
});
