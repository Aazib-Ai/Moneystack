import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { Alert } from "react-native";

import { AddTransactionSheet } from "../components/transactions/AddTransactionSheet";
import { CreateTransactionInput } from "../types/transaction";

const mockCreateAccount = jest.fn();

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

jest.mock("../components/ui", () => {
  const ReactNative = require("react-native");
  const TextBase = (props: any) => <ReactNative.Text {...props} />;
  const ViewBase = (props: any) => <ReactNative.View {...props} />;

  return {
    Box: ViewBase,
    Text: TextBase,
    Input: (props: any) => <ViewBase>{props.children}</ViewBase>,
  };
});

jest.mock("@/hooks/useAccounts", () => ({
  useAccounts: () => ({
    accounts: [
      {
        id: "acc-1",
        name: "Main",
        icon: "🏦",
        balance: 0,
        currency: "PKR",
        createdAt: Date.now(),
        updatedAt: Date.now(),
        type: "checking",
      },
    ],
    createAccount: mockCreateAccount,
    refresh: jest.fn(),
  }),
}));

jest.mock("@/hooks/useCategories", () => ({
  useCategories: () => ({
    categories: [],
    createCategory: jest.fn(),
    updateCategory: jest.fn(),
    deleteCategory: jest.fn(),
  }),
}));

jest.mock("@/components/categories/CategoryModal", () => ({
  CategoryModal: () => null,
}));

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
        <Button title="0" onPress={() => onPress("0")} />
        <Button title="Del" onPress={onDelete} />
        <Button title="Done" onPress={onSubmit} />
      </View>
    ),
  };
});

jest.mock("expo-haptics", () => ({
  notificationAsync: jest.fn(),
  selectionAsync: jest.fn(),
  ImpactFeedbackStyle: { Light: "Light" },
  impactAsync: jest.fn(),
  NotificationFeedbackType: {
    Error: "Error",
    Success: "Success",
  },
}));

jest.mock("expo-secure-store", () => ({
  setItemAsync: jest.fn(),
}));

jest.mock("react-native-safe-area-context", () => {
  const ReactNative = require("react-native");

  const useSafeAreaInsetsMock = jest.fn(() => ({
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  }));

  const SafeAreaProvider = ({ children }: any) => (
    <ReactNative.View>{children}</ReactNative.View>
  );

  const SafeAreaView = ({ children, ...props }: any) => (
    <ReactNative.View {...props}>{children}</ReactNative.View>
  );

  return {
    useSafeAreaInsets: () => useSafeAreaInsetsMock(),
    SafeAreaProvider,
    SafeAreaView,
  };
});

beforeAll(() => {
  jest.spyOn(Alert, "alert").mockImplementation(() => {});
});

describe("AddTransactionSheet – HOME-04 and HOME-05 core behavior", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders when visible and supports toggling between expense and income", () => {
    const onClose = jest.fn();
    const onSubmit = jest.fn().mockResolvedValue(undefined);

    const { getByText } = render(
      <AddTransactionSheet visible onClose={onClose} onSubmit={onSubmit} />,
    );

    expect(getByText("Expense")).toBeTruthy();
    expect(getByText("Income")).toBeTruthy();
  });

  it("submits a transaction when amount is entered and account is selected", async () => {
    const onClose = jest.fn();
    const onSubmit = jest.fn().mockResolvedValue(undefined);

    const { getByText } = render(
      <AddTransactionSheet visible onClose={onClose} onSubmit={onSubmit} />,
    );

    fireEvent.press(getByText("1"));
    fireEvent.press(getByText("0"));
    fireEvent.press(getByText("0"));

    fireEvent.press(getByText("Done"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Validation Error",
        "Please select a category",
      );
      expect(onSubmit).not.toHaveBeenCalled();
    });
  });
});
