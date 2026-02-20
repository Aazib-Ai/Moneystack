import React from "react";
import { fireEvent, render } from "@testing-library/react-native";

import TransactionPage from "../app/(tabs)/transaction";

const mockUseInfiniteTransactions = jest.fn();

let mockSearchParams: { categoryId?: string } = {};

jest.mock("expo-router", () => ({
  useLocalSearchParams: () => mockSearchParams,
}));

jest.mock("react-native-unistyles", () => {
  const theme = {
    colors: {
      primary: "#000",
      secondary: "#fff",
      background: "#000",
      surface: "#111",
      textBody: "#fff",
      textHeading: "#fff",
      border: "#333",
      error: "#f00",
      shadow: "#000",
      tertiary: "#999",
    },
    spacing: {
      xs: 4,
      sm: 8,
      md: 16,
      lg: 24,
      xl: 32,
      xxl: 40,
    },
    radii: {
      card: 8,
      small: 4,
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
    StyleSheet: {
      configure: jest.fn(),
    },
  };
});

jest.mock("@/components/ui", () => {
  const ReactNative = require("react-native");
  const ViewBase = (props: any) => <ReactNative.View {...props} />;
  const TextBase = (props: any) => <ReactNative.Text {...props} />;

  return {
    Box: ViewBase,
    Text: TextBase,
    IconSymbol: ({ name }: { name: string }) => (
      <TextBase testID={`icon-${name}`}>{name}</TextBase>
    ),
  };
});

jest.mock("@/components/transactions", () => {
  const ReactNative = require("react-native");

  const TransactionList = ({
    transactions,
    isLoading,
    isRefreshing,
    isLoadingMore,
    onRefresh,
    onLoadMore,
  }: any) => {
    return (
      <ReactNative.View>
        <ReactNative.Text testID="tx-count">{transactions.length}</ReactNative.Text>
        {isLoading && <ReactNative.Text testID="tx-loading">loading</ReactNative.Text>}
        {isRefreshing && (
          <ReactNative.Text testID="tx-refreshing">refreshing</ReactNative.Text>
        )}
        {isLoadingMore && (
          <ReactNative.Text testID="tx-loading-more">loading-more</ReactNative.Text>
        )}
        <ReactNative.Button
          title="Refresh"
          testID="tx-refresh-button"
          onPress={onRefresh}
        />
        <ReactNative.Button
          title="LoadMore"
          testID="tx-load-more-button"
          onPress={onLoadMore}
        />
      </ReactNative.View>
    );
  };

  return {
    TransactionList,
  };
});

jest.mock("@/hooks/useInfiniteTransactions", () => ({
  useInfiniteTransactions: (filters?: any) => mockUseInfiniteTransactions(filters),
}));

function makeHookReturn(overrides: Partial<ReturnType<typeof mockUseInfiniteTransactions>> = {}) {
  return {
    transactions: [],
    isLoading: false,
    isRefreshing: false,
    isLoadingMore: false,
    loadMore: jest.fn(),
    refresh: jest.fn(),
    updateFilter: jest.fn(),
    ...overrides,
  };
}

describe("TransactionPage – Transact tab filters and search", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSearchParams = {};
    mockUseInfiniteTransactions.mockReturnValue(makeHookReturn());
  });

  it("TX-01: uses initial All filter and passes filters into hook", () => {
    const { getByText } = render(<TransactionPage />);

    expect(getByText("Transactions")).toBeTruthy();
    expect(getByText("All")).toBeTruthy();
    expect(getByText("Income")).toBeTruthy();
    expect(getByText("Expense")).toBeTruthy();

    expect(mockUseInfiniteTransactions).toHaveBeenCalledWith({
      type: undefined,
      searchQuery: undefined,
      categoryId: undefined,
    });
  });

  it("TX-02: tapping Income tab updates filter to income", () => {
    const updateFilter = jest.fn();
    mockUseInfiniteTransactions.mockReturnValue(
      makeHookReturn({ updateFilter }),
    );

    const { getByText } = render(<TransactionPage />);

    fireEvent.press(getByText("Income"));

    expect(updateFilter).toHaveBeenCalledWith({ type: "income" });
  });

  it("TX-03: tapping Expense tab updates filter to expense", () => {
    const updateFilter = jest.fn();
    mockUseInfiniteTransactions.mockReturnValue(
      makeHookReturn({ updateFilter }),
    );

    const { getByText } = render(<TransactionPage />);

    fireEvent.press(getByText("Expense"));

    expect(updateFilter).toHaveBeenCalledWith({ type: "expense" });
  });

  it("TX-04: typing in search box updates searchQuery filter", () => {
    const updateFilter = jest.fn();
    mockUseInfiniteTransactions.mockReturnValue(
      makeHookReturn({ updateFilter }),
    );

    const { getByPlaceholderText } = render(<TransactionPage />);

    const input = getByPlaceholderText("Search notes or categories...");
    fireEvent.changeText(input, "coffee");

    expect(updateFilter).toHaveBeenCalledWith({ searchQuery: "coffee" });
  });

  it("TX-05: supports searching by free text that maps to categories or notes", () => {
    const updateFilter = jest.fn();
    mockUseInfiniteTransactions.mockReturnValue(
      makeHookReturn({ updateFilter }),
    );

    const { getByPlaceholderText } = render(<TransactionPage />);

    const input = getByPlaceholderText("Search notes or categories...");
    fireEvent.changeText(input, "groceries");

    expect(updateFilter).toHaveBeenCalledWith({ searchQuery: "groceries" });
  });

  it("TX-06: clear icon resets search text and searchQuery filter", () => {
    const updateFilter = jest.fn();
    mockUseInfiniteTransactions.mockReturnValue(
      makeHookReturn({ updateFilter }),
    );

    const { getByPlaceholderText, getByTestId } = render(<TransactionPage />);

    const input = getByPlaceholderText("Search notes or categories...");
    fireEvent.changeText(input, "rent");

    const clearButton = getByTestId("clear-search-button");
    fireEvent.press(clearButton);

    const lastCall = updateFilter.mock.calls[updateFilter.mock.calls.length - 1];
    expect(lastCall[0]).toEqual({ searchQuery: undefined });
  });

  it("TX-07: categoryId route param seeds initial category filter", () => {
    mockSearchParams = { categoryId: "cat-food" };

    render(<TransactionPage />);

    expect(mockUseInfiniteTransactions).toHaveBeenCalledWith({
      type: undefined,
      searchQuery: undefined,
      categoryId: "cat-food",
    });
  });

  it("TX-08: loadMore is wired to list and loading state is passed through", () => {
    const loadMore = jest.fn();
    mockUseInfiniteTransactions.mockReturnValue(
      makeHookReturn({ isLoadingMore: true, loadMore }),
    );

    const { getByTestId } = render(<TransactionPage />);

    const loadMoreButton = getByTestId("tx-load-more-button");
    fireEvent.press(loadMoreButton);

    expect(loadMore).toHaveBeenCalled();

    expect(getByTestId("tx-loading-more")).toBeTruthy();
  });

  it("TX-09: pull-to-refresh is wired to list refresh handler", () => {
    const refresh = jest.fn();
    mockUseInfiniteTransactions.mockReturnValue(
      makeHookReturn({ isRefreshing: true, refresh }),
    );

    const { getByTestId } = render(<TransactionPage />);

    const refreshButton = getByTestId("tx-refresh-button");
    fireEvent.press(refreshButton);

    expect(refresh).toHaveBeenCalled();
    expect(getByTestId("tx-refreshing")).toBeTruthy();
  });

  it("TX-10: empty state shows zero transactions in list", () => {
    mockUseInfiniteTransactions.mockReturnValue(
      makeHookReturn({ transactions: [] }),
    );

    const { getByTestId } = render(<TransactionPage />);

    expect(getByTestId("tx-count").props.children).toBe(0);
  });
});

