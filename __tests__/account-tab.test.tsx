import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { Alert, RefreshControl } from "react-native";

import AccountScreen from "@/app/(tabs)/account";
import { AccountActionsSheet } from "@/components/transactions/AccountActionsSheet";
import { CreateEditAccountSheet } from "@/components/transactions/CreateEditAccountSheet";
import { NetWorthSummary } from "@/types/asset";
import { AccountWithBalance } from "@/types/account";

const mockUseAccounts = jest.fn();
const mockUseAssets = jest.fn();

jest.mock("expo-haptics", () => ({
  notificationAsync: jest.fn(),
  selectionAsync: jest.fn(),
  impactAsync: jest.fn(),
  NotificationFeedbackType: {
    Error: "Error",
    Success: "Success",
  },
}));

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
        textOnActiveTab: "#ffffff",
        errorSurface: "#330000",
      },
      radii: {
        card: 24,
        input: 12,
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

  const FluentEmoji = ({ emoji }: { emoji: string }) => (
    <ReactNative.Text>{emoji}</ReactNative.Text>
  );

  return {
    Box: ViewBase,
    Text: TextBase,
    Input,
    FluentEmoji,
  };
});

jest.mock("@/hooks/useAccounts", () => ({
  useAccounts: () => mockUseAccounts(),
}));

jest.mock("@/hooks/useAssets", () => ({
  useAssets: () => mockUseAssets(),
}));

jest.mock("@/components/assets", () => {
  const ReactNative = require("react-native");
  return {
    AssetOverview: () => <ReactNative.View testID="asset-overview" />,
  };
});

jest.mock("@/components/goals", () => {
  const ReactNative = require("react-native");
  return {
    GoalOverview: () => <ReactNative.View testID="goal-overview" />,
  };
});

jest.mock("@/components/loans/LoanOverview", () => {
  const ReactNative = require("react-native");
  const LoanOverview = () => <ReactNative.View testID="loan-overview" />;
  return {
    __esModule: true,
    default: LoanOverview,
  };
});

function makeAccount(partial: Partial<AccountWithBalance> & { id: string }): AccountWithBalance {
  return {
    id: partial.id,
    name: partial.name ?? "Account",
    icon: partial.icon ?? "🏦",
    balance: partial.balance ?? 0,
    currency: partial.currency ?? "PKR",
    createdAt: partial.createdAt ?? Date.now(),
    updatedAt: partial.updatedAt ?? Date.now(),
    syncStatus: partial.syncStatus ?? "synced",
    lastSyncedAt: partial.lastSyncedAt,
    deletedAt: partial.deletedAt ?? null,
  } as AccountWithBalance;
}

function makeNetWorthSummary(partial: Partial<NetWorthSummary>): NetWorthSummary {
  return {
    totalNetWorth: partial.totalNetWorth ?? 0,
    totalAssets: partial.totalAssets ?? 0,
    totalLiabilities: partial.totalLiabilities ?? 0,
    liquidAssets: partial.liquidAssets ?? 0,
    investmentAssets: partial.investmentAssets ?? 0,
    physicalAssets: partial.physicalAssets ?? 0,
    liquidNetWorth: partial.liquidNetWorth ?? 0,
    assetCount: partial.assetCount ?? 0,
  };
}

describe("Account Tab – ACC-01 to ACC-08", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseAccounts.mockReset();
    mockUseAssets.mockReset();
  });

  it("ACC-01: Net worth summary calculation and active account count", () => {
    mockUseAccounts.mockReturnValue({
      accounts: [
        makeAccount({ id: "acc-1", name: "Main", balance: 100 }),
        makeAccount({ id: "acc-2", name: "Savings", balance: 50 }),
      ],
      isLoading: false,
      createAccount: jest.fn(),
      updateAccount: jest.fn(),
      deleteAccount: jest.fn(),
      adjustBalance: jest.fn(),
      refresh: jest.fn(),
    });

    mockUseAssets.mockReturnValue({
      netWorthSummary: makeNetWorthSummary({ totalAssets: 25 }),
    });

    const { getByText } = render(<AccountScreen />);

    expect(getByText("TOTAL NET WORTH")).toBeTruthy();
    expect(getByText("PKR 175")).toBeTruthy();
    expect(getByText("2 Active Accounts")).toBeTruthy();
  });

  it("ACC-02: Empty accounts state when no accounts exist", () => {
    mockUseAccounts.mockReturnValue({
      accounts: [],
      isLoading: false,
      createAccount: jest.fn(),
      updateAccount: jest.fn(),
      deleteAccount: jest.fn(),
      adjustBalance: jest.fn(),
      refresh: jest.fn(),
    });

    mockUseAssets.mockReturnValue({
      netWorthSummary: makeNetWorthSummary({ totalAssets: 0 }),
    });

    const { getByText } = render(<AccountScreen />);

    expect(
      getByText("No accounts found. Add one to get started!")
    ).toBeTruthy();
  });

  it("ACC-03: Create new account via CreateEditAccountSheet", async () => {
    const mockCreateAccount = jest.fn(async (input) =>
      makeAccount({
        id: "acc-new",
        name: input.name,
        icon: input.icon,
        balance: input.initialBalance ?? 0,
      })
    );

    mockUseAccounts.mockReturnValue({
      accounts: [],
      isLoading: false,
      createAccount: mockCreateAccount,
      updateAccount: jest.fn(),
      deleteAccount: jest.fn(),
      adjustBalance: jest.fn(),
      refresh: jest.fn(),
    });

    mockUseAssets.mockReturnValue({
      netWorthSummary: makeNetWorthSummary({ totalAssets: 0 }),
    });

    const { getByTestId, getByPlaceholderText, getByText } = render(
      <AccountScreen />
    );

    const addIcon = getByTestId("icon-add-circle");
    fireEvent.press((addIcon as any).parent);

    const nameInput = getByPlaceholderText("e.g. HBL Savings");
    const balanceInput = getByPlaceholderText("0.00");

    fireEvent.changeText(nameInput, "New Account");
    fireEvent.changeText(balanceInput, "150");

    const createLabel = getByText("Create Account");
    fireEvent.press((createLabel as any).parent);

    await waitFor(() => {
      expect(mockCreateAccount).toHaveBeenCalledWith({
        name: "New Account",
        icon: "🏦",
        initialBalance: 150,
      });
    });
  });

  it("ACC-04: Edit account details and persist changes", async () => {
    const mockUpdateAccount = jest.fn(async () => {});
    const account = makeAccount({
      id: "acc-1",
      name: "Main",
      icon: "🏧",
      balance: 500,
    });

    const onClose = jest.fn();

    const { getByPlaceholderText, getByText } = render(
      <CreateEditAccountSheet
        visible
        onClose={onClose}
        mode="edit"
        account={account}
        onUpdate={mockUpdateAccount}
      />
    );

    const nameInput = getByPlaceholderText("e.g. HBL Savings");
    fireEvent.changeText(nameInput, "Updated Account");

    const saveLabel = getByText("Save Changes");
    fireEvent.press((saveLabel as any).parent);

    await waitFor(() => {
      expect(mockUpdateAccount).toHaveBeenCalledWith("acc-1", {
        name: "Updated Account",
        icon: "🏧",
      });
      expect(onClose).toHaveBeenCalled();
    });
  });

  it("ACC-05: Adjust account balance in income and expense modes", async () => {
    const mockAdjust = jest.fn(async () => {});
    const account = makeAccount({
      id: "acc-1",
      name: "Wallet",
      balance: 0,
    });

    const { getByPlaceholderText, getByText } = render(
      <CreateEditAccountSheet
        visible
        onClose={jest.fn()}
        mode="adjust"
        account={account}
        onAdjust={mockAdjust}
      />
    );

    const amountInput = getByPlaceholderText("0.00");
    fireEvent.changeText(amountInput, "200");

    const confirmLabel = getByText("Confirm Adjustment");
    fireEvent.press((confirmLabel as any).parent);

    await waitFor(() => {
      expect(mockAdjust).toHaveBeenCalledWith("acc-1", 200, "income");
    });

    const withdrawLabel = getByText("Withdraw");
    fireEvent.press(withdrawLabel);

    fireEvent.changeText(amountInput, "50");
    fireEvent.press((confirmLabel as any).parent);

    await waitFor(() => {
      expect(mockAdjust).toHaveBeenCalledWith("acc-1", 50, "expense");
    });
  });

  it("ACC-06: Delete account confirmation and behavior", async () => {
    const mockDeleteAccount = jest.fn(async () => {});

    mockUseAccounts.mockReturnValue({
      accounts: [
        makeAccount({
          id: "acc-1",
          name: "Main",
          balance: 1000,
        }),
      ],
      isLoading: false,
      createAccount: jest.fn(),
      updateAccount: jest.fn(),
      deleteAccount: mockDeleteAccount,
      adjustBalance: jest.fn(),
      refresh: jest.fn(),
    });

    mockUseAssets.mockReturnValue({
      netWorthSummary: makeNetWorthSummary({ totalAssets: 0 }),
    });

    const alertSpy = jest.spyOn(Alert, "alert");

    const { getByText } = render(<AccountScreen />);

    fireEvent.press(getByText("Main"));

    const deleteActionLabel = getByText("Delete Account");
    fireEvent.press(deleteActionLabel);

    expect(alertSpy).toHaveBeenCalled();
    const alertArgs = alertSpy.mock.calls[0];
    const buttons = alertArgs[2] as any[];
    const deleteButton = buttons.find((b) => b.text === "Delete");

    await actAsync(async () => {
      await deleteButton.onPress();
    });

    await waitFor(() => {
      expect(mockDeleteAccount).toHaveBeenCalledWith("acc-1");
    });
  });

  it("ACC-07: Pull-to-refresh accounts triggers refresh", async () => {
    const mockRefresh = jest.fn(async () => {});

    mockUseAccounts.mockReturnValue({
      accounts: [makeAccount({ id: "acc-1", name: "Main", balance: 100 })],
      isLoading: false,
      createAccount: jest.fn(),
      updateAccount: jest.fn(),
      deleteAccount: jest.fn(),
      adjustBalance: jest.fn(),
      refresh: mockRefresh,
    });

    mockUseAssets.mockReturnValue({
      netWorthSummary: makeNetWorthSummary({ totalAssets: 0 }),
    });

    const { UNSAFE_getByType } = render(<AccountScreen />);

    const refreshControl = UNSAFE_getByType(RefreshControl);
    await actAsync(async () => {
      await refreshControl.props.onRefresh();
    });

    expect(mockRefresh).toHaveBeenCalled();
  });

  it("ACC-08: Tab switching renders correct overview components", () => {
    mockUseAccounts.mockReturnValue({
      accounts: [makeAccount({ id: "acc-1", name: "Main", balance: 100 })],
      isLoading: false,
      createAccount: jest.fn(),
      updateAccount: jest.fn(),
      deleteAccount: jest.fn(),
      adjustBalance: jest.fn(),
      refresh: jest.fn(),
    });

    mockUseAssets.mockReturnValue({
      netWorthSummary: makeNetWorthSummary({ totalAssets: 0 }),
    });

    const { getByText, queryByTestId } = render(<AccountScreen />);

    expect(queryByTestId("loan-overview")).toBeNull();
    expect(queryByTestId("asset-overview")).toBeNull();
    expect(queryByTestId("goal-overview")).toBeNull();

    fireEvent.press(getByText("Loan"));
    expect(queryByTestId("loan-overview")).toBeTruthy();

    fireEvent.press(getByText("Asset"));
    expect(queryByTestId("asset-overview")).toBeTruthy();

    fireEvent.press(getByText("Goals"));
    expect(queryByTestId("goal-overview")).toBeTruthy();

    fireEvent.press(getByText("Accounts"));
    expect(queryByTestId("loan-overview")).toBeNull();
    expect(queryByTestId("asset-overview")).toBeNull();
    expect(queryByTestId("goal-overview")).toBeNull();
  });

  it("AccountActionsSheet hides when no account is provided", () => {
    const { toJSON } = render(
      <AccountActionsSheet
        visible
        onClose={jest.fn()}
        account={null}
        onEdit={jest.fn()}
        onAdjustBalance={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    expect(toJSON()).toBeNull();
  });

  it("AccountActionsSheet calls appropriate callbacks", () => {
    const onEdit = jest.fn();
    const onAdjust = jest.fn();
    const onDelete = jest.fn();
    const account = makeAccount({
      id: "acc-1",
      name: "Main",
      balance: 100,
    });

    const { getByText } = render(
      <AccountActionsSheet
        visible
        onClose={jest.fn()}
        account={account}
        onEdit={onEdit}
        onAdjustBalance={onAdjust}
        onDelete={onDelete}
      />
    );

    fireEvent.press(getByText("Edit Account"));
    fireEvent.press(getByText("Adjust Balance"));
    fireEvent.press(getByText("Delete Account"));

    expect(onEdit).toHaveBeenCalled();
    expect(onAdjust).toHaveBeenCalled();
    expect(onDelete).toHaveBeenCalled();
  });

});

async function actAsync(callback: () => Promise<void> | void) {
  await waitFor(async () => {
    await callback();
  });
}
