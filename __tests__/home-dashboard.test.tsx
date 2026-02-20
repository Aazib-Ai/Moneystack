import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";

import HomeScreen from "../app/(tabs)";
import { CreateTransactionInput, Transaction } from "../types/transaction";

const mockUseTransactions = jest.fn();
const mockUseSyncManager = jest.fn();
const mockSyncUser = jest.fn();
const mockResetSync = jest.fn();
const mockSignOut = jest.fn();
const mockAddTransaction = jest.fn();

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

jest.mock("../hooks/useTransactions", () => ({
  useTransactions: (filters?: any) => mockUseTransactions(filters),
}));

jest.mock("../services/syncManager", () => ({
  syncManager: {
    resetSyncState: jest.fn(),
    getIsSyncing: () => false,
    startPeriodicSync: jest.fn(),
    stopPeriodicSync: jest.fn(),
  },
  useSyncManager: () => mockUseSyncManager(),
}));

jest.mock("../services/transactionService", () => ({
  transactionService: {
    clearAllTransactions: jest.fn(),
  },
}));

jest.mock("../services/categoryService", () => ({
  categoryService: {
    clearAllCategories: jest.fn(),
  },
}));

jest.mock("../services/accountService", () => ({
  accountService: {
    clearAllAccounts: jest.fn(),
  },
}));

jest.mock("../hooks/useUserSync", () => ({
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
    user: { id: "user_home_tests" },
  }),
}));

jest.mock("../components/ui", () => {
  const ReactNative = require("react-native");
  const TextBase = (props: any) => <ReactNative.Text {...props} />;
  const ViewBase = (props: any) => <ReactNative.View {...props} />;

  return {
    AuthCard: ViewBase,
    AuthHeader: ({ title, subtitle }: any) => (
      <ViewBase>
        <TextBase>{title}</TextBase>
        <TextBase>{subtitle}</TextBase>
      </ViewBase>
    ),
    Box: ViewBase,
    ErrorMessage: ({ message }: any) =>
      message ? <TextBase>{message}</TextBase> : null,
    Input: ({ label, value, onChangeText }: any) => (
      <ViewBase>
        <TextBase>{label}</TextBase>
        <ReactNative.Text
          accessibilityLabel={label}
          onPress={() => {}}
        >
          {value}
        </ReactNative.Text>
      </ViewBase>
    ),
    SocialButton: ({ type, onPress }: any) => (
      <ReactNative.Button title={type} onPress={onPress} />
    ),
    Text: TextBase,
    IconSymbol: () => <ViewBase />,
  };
});

jest.mock("../components/transactions", () => {
  const React = require("react");
  const ReactNative = require("react-native");

  const TransactionList = (props: any) => (
    <ReactNative.View testID="home-transaction-list">
      <ReactNative.Text>
        {`count:${props.transactions?.length ?? 0}`}
      </ReactNative.Text>
    </ReactNative.View>
  );

  const AddTransactionSheet = ({
    visible,
    onClose,
    onSubmit,
  }: {
    visible: boolean;
    onClose: () => void;
    onSubmit: (input: CreateTransactionInput) => Promise<void>;
  }) => {
    if (!visible) return null;

    const handleAddIncome = () => {
      const now = Date.now();
      void onSubmit({
        type: "income",
        amount: 123,
        note: "Test income",
        accountId: "acc-1",
        date: now,
        currency: "PKR",
        categoryId: "cat-income",
      } as any);
    };

    const handleAddExpense = () => {
      const now = Date.now();
      void onSubmit({
        type: "expense",
        amount: 45,
        note: "Test expense",
        accountId: "acc-1",
        date: now,
        currency: "PKR",
        categoryId: "cat-expense",
      } as any);
    };

    return (
      <ReactNative.View testID="mock-add-transaction-sheet">
        <ReactNative.Button title="Add income tx" onPress={handleAddIncome} />
        <ReactNative.Button title="Add expense tx" onPress={handleAddExpense} />
        <ReactNative.Button title="Close sheet" onPress={onClose} />
      </ReactNative.View>
    );
  };

  const FAB = ({ onPress }: { onPress: () => void }) => (
    <ReactNative.Button title="FAB" onPress={onPress} />
  );

  return {
    TransactionList,
    AddTransactionSheet,
    FAB,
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

describe("HomeScreen – HOME-01 initial load state", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseSyncManager.mockReturnValue({
      isOnline: true,
      isSyncing: false,
    });
  });

  it("shows loading spinner while useTransactions is loading", () => {
    mockUseTransactions.mockReturnValue({
      transactions: [],
      isLoading: true,
      addTransaction: mockAddTransaction,
      refresh: jest.fn(),
    });

    const { getByTestId, queryByText } = render(<HomeScreen />);

    expect(getByTestId("home-loading-indicator")).toBeTruthy();
    expect(queryByText("MoneyStack")).toBeNull();
  });

  it("shows empty state messaging when there are no transactions", async () => {
    mockUseTransactions.mockReturnValue({
      transactions: [],
      isLoading: false,
      addTransaction: mockAddTransaction,
      refresh: jest.fn(),
    });

    const { getByTestId, getByText, queryByTestId } = render(<HomeScreen />);

    expect(queryByTestId("home-loading-indicator")).toBeNull();

    await waitFor(() => {
      expect(getByTestId("home-transaction-list")).toBeTruthy();
      expect(getByText("count:0")).toBeTruthy();
    });
  });
});

describe("HomeScreen – HOME-02 balance summary calculation", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseSyncManager.mockReturnValue({
      isOnline: true,
      isSyncing: false,
    });
  });

  it("computes income, expenses, and balance from transactions list (positive balance)", () => {
    const transactions: Transaction[] = [
      makeTransaction({ id: "t1", type: "income", amount: 1000 }),
      makeTransaction({ id: "t2", type: "income", amount: 500 }),
      makeTransaction({ id: "t3", type: "expense", amount: 200 }),
    ];

    mockUseTransactions.mockReturnValue({
      transactions,
      isLoading: false,
      addTransaction: mockAddTransaction,
      refresh: jest.fn(),
    });

    const { getByText } = render(<HomeScreen />);

    const balanceText = getByText(/PKR/);
    const raw = balanceText.props.children.join("");

    expect(raw).toContain("PKR");
    expect(raw).toContain("1,300");

    expect(getByText("+1,500")).toBeTruthy();
    expect(getByText("-200")).toBeTruthy();
  });

  it("uses primary color for positive balance and error color for negative balance", () => {
    const positiveTransactions: Transaction[] = [
      makeTransaction({ id: "p1", type: "income", amount: 500 }),
      makeTransaction({ id: "p2", type: "expense", amount: 100 }),
    ];

    mockUseTransactions.mockReturnValueOnce({
      transactions: positiveTransactions,
      isLoading: false,
      addTransaction: mockAddTransaction,
      refresh: jest.fn(),
    });

    const { getByText, rerender } = render(<HomeScreen />);
    const positiveNode = getByText(/PKR/);
    const positiveColor = Array.isArray(positiveNode.props.style)
      ? positiveNode.props.style[0].color ?? positiveNode.props.style[1]?.color
      : positiveNode.props.style.color;

    expect(positiveColor).toBe("#00ff00");

    const negativeTransactions: Transaction[] = [
      makeTransaction({ id: "n1", type: "income", amount: 100 }),
      makeTransaction({ id: "n2", type: "expense", amount: 300 }),
    ];

    mockUseTransactions.mockReturnValueOnce({
      transactions: negativeTransactions,
      isLoading: false,
      addTransaction: mockAddTransaction,
      refresh: jest.fn(),
    });

    rerender(<HomeScreen />);

    const negativeNode = getByText(/PKR/);
    const negativeColor = Array.isArray(negativeNode.props.style)
      ? negativeNode.props.style[0].color ?? negativeNode.props.style[1]?.color
      : negativeNode.props.style.color;

    expect(negativeColor).toBe("#ff0000");
  });
});

describe("HomeScreen – HOME-03 transaction list wiring", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseSyncManager.mockReturnValue({
      isOnline: true,
      isSyncing: false,
    });
  });

  it("passes transactions to TransactionList so they can render in groups", async () => {
    const today = Date.now();
    const yesterday = today - 24 * 60 * 60 * 1000;

    const transactions: Transaction[] = [
      makeTransaction({ id: "t1", date: today }),
      makeTransaction({ id: "t2", date: yesterday }),
    ];

    mockUseTransactions.mockReturnValue({
      transactions,
      isLoading: false,
      addTransaction: mockAddTransaction,
      refresh: jest.fn(),
    });

    const { getByTestId, getByText } = render(<HomeScreen />);

    await waitFor(() => {
      expect(getByTestId("home-transaction-list")).toBeTruthy();
      expect(getByText("count:2")).toBeTruthy();
    });
  });
});

describe("HomeScreen – HOME-04 and HOME-05 AddTransactionSheet integration", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseSyncManager.mockReturnValue({
      isOnline: true,
      isSyncing: false,
    });

    mockUseTransactions.mockReturnValue({
      transactions: [],
      isLoading: false,
      addTransaction: mockAddTransaction,
      refresh: jest.fn(),
    });
  });

  it("opens AddTransactionSheet when FAB is pressed", () => {
    const { getByText, queryByTestId } = render(<HomeScreen />);

    expect(queryByTestId("mock-add-transaction-sheet")).toBeNull();

    fireEvent.press(getByText("FAB"));

    expect(queryByTestId("mock-add-transaction-sheet")).toBeTruthy();
  });

  it("closes AddTransactionSheet when Close sheet is pressed", () => {
    const { getByText, queryByTestId } = render(<HomeScreen />);

    fireEvent.press(getByText("FAB"));
    expect(queryByTestId("mock-add-transaction-sheet")).toBeTruthy();

    fireEvent.press(getByText("Close sheet"));

    expect(queryByTestId("mock-add-transaction-sheet")).toBeNull();
  });

  it("delegates income transaction submission to addTransaction", async () => {
    const { getByText } = render(<HomeScreen />);

    fireEvent.press(getByText("FAB"));
    fireEvent.press(getByText("Add income tx"));

    await waitFor(() => {
      expect(mockAddTransaction).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "income",
          amount: 123,
          accountId: "acc-1",
        }),
      );
    });
  });

  it("delegates expense transaction submission to addTransaction", async () => {
    const { getByText } = render(<HomeScreen />);

    fireEvent.press(getByText("FAB"));
    fireEvent.press(getByText("Add expense tx"));

    await waitFor(() => {
      expect(mockAddTransaction).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "expense",
          amount: 45,
          accountId: "acc-1",
        }),
      );
    });
  });
});
