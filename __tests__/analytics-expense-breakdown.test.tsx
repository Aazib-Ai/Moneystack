import React from "react";
import {
  fireEvent,
  render,
  renderHook,
  waitFor,
} from "@testing-library/react-native";

import AnalyticsScreen from "../app/(tabs)/analytics";
import { InfoPanel } from "@/components/expense-breakdown";
import { DonutCenter } from "@/components/expense-breakdown";
import { DonutChart } from "@/components/expense-breakdown";
import { EmptyState } from "@/components/expense-breakdown";
import { PeriodSelector } from "@/components/expense-breakdown";
import {
  useExpenseBreakdownData,
  CategoryBreakdown,
} from "@/hooks/useExpenseBreakdownData";
import { Category } from "@/types/category";
import { Transaction } from "@/types/transaction";
import { TouchableOpacity } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

const mockUseCategories = jest.fn();
const mockUseTransactions = jest.fn();
const mockRouterPush = jest.fn();

jest.mock("@/hooks/useCategories", () => ({
  useCategories: (filters?: any) => mockUseCategories(filters),
}));

jest.mock("@/hooks/useTransactions", () => ({
  useTransactions: (filters?: any) => mockUseTransactions(filters),
}));

jest.mock("expo-router", () => ({
  useRouter: () => ({
    push: mockRouterPush,
  }),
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
      expense: "#ff5555",
      income: "#55ff55",
    },
    spacing: {
      xs: 4,
      sm: 8,
      md: 16,
      lg: 24,
      xl: 32,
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

jest.mock("@/components/ui/FluentEmoji", () => {
  const ReactNative = require("react-native");
  const Emoji = ({ emoji }: any) => (
    <ReactNative.Text>{emoji}</ReactNative.Text>
  );
  return { FluentEmoji: Emoji };
});

function makeTransaction(
  partial: Partial<Transaction> & { id: string; amount: number; date: number },
): Transaction {
  return {
    id: partial.id,
    type: partial.type ?? "expense",
    amount: partial.amount,
    currency: partial.currency ?? "PKR",
    note: partial.note,
    categoryId: partial.categoryId,
    accountId: partial.accountId ?? "acc-1",
    date: partial.date,
    createdAt: partial.createdAt ?? partial.date,
    updatedAt: partial.updatedAt ?? partial.date,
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

function makeCategory(partial: Partial<Category> & { id: string }): Category {
  const now = Date.now();
  return {
    id: partial.id,
    name: partial.name ?? "Category",
    type: partial.type ?? "expense",
    icon: partial.icon ?? "📦",
    color: partial.color ?? "categoryGreen",
    budgetRule: partial.budgetRule ?? "want",
    isMoneyDial: partial.isMoneyDial ?? false,
    isVisible: partial.isVisible ?? true,
    isDefault: partial.isDefault ?? false,
    sortOrder: partial.sortOrder ?? 0,
    createdAt: partial.createdAt ?? now,
    updatedAt: partial.updatedAt ?? now,
    syncStatus: partial.syncStatus ?? "synced",
    convexId: partial.convexId,
    userId: partial.userId,
    lastSyncedAt: partial.lastSyncedAt,
    deletedAt: partial.deletedAt ?? null,
  };
}

describe("useExpenseBreakdownData", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns empty state when there are no current-month transactions", () => {
    mockUseCategories.mockReturnValue({
      categories: [],
    });

    mockUseTransactions.mockReturnValue({
      transactions: [],
    });

    const { result } = renderHook(() => useExpenseBreakdownData(0, 2024));

    expect(result.current.isEmpty).toBe(true);
    expect(result.current.totalExpenses).toBe(0);
    expect(result.current.categoryData).toHaveLength(0);
    expect(result.current.selectedPeriod).toEqual({ month: 0, year: 2024 });
  });

  it("returns empty state when net total is zero or negative", () => {
    const categories: Category[] = [
      makeCategory({ id: "c1", name: "Refundable", budgetRule: "exclude" }),
    ];

    const baseDate = new Date(2024, 0, 10).getTime();

    const transactions: Transaction[] = [
      makeTransaction({
        id: "t1",
        categoryId: "c1",
        amount: 100,
        date: baseDate,
      }),
      makeTransaction({
        id: "t2",
        categoryId: "c1",
        amount: -100,
        date: baseDate,
      }),
    ];

    mockUseCategories.mockReturnValue({
      categories,
    });

    mockUseTransactions.mockReturnValue({
      transactions,
    });

    const { result } = renderHook(() => useExpenseBreakdownData(0, 2024));

    expect(result.current.isEmpty).toBe(true);
    expect(result.current.totalExpenses).toBe(0);
    expect(result.current.categoryData).toHaveLength(0);
  });

  it("handles uncategorized transactions with fallback labels", () => {
    const baseDate = new Date(2024, 0, 10).getTime();

    const transactions: Transaction[] = [
      makeTransaction({
        id: "t1",
        categoryId: undefined as any,
        amount: 250,
        date: baseDate,
      }),
    ];

    mockUseCategories.mockReturnValue({
      categories: [],
    });

    mockUseTransactions.mockReturnValue({
      transactions,
    });

    const { result } = renderHook(() => useExpenseBreakdownData(0, 2024));

    const { isEmpty, totalExpenses, categoryData } = result.current;

    expect(isEmpty).toBe(false);
    expect(totalExpenses).toBe(250);
    expect(categoryData.length).toBe(1);

    const uncategorized = categoryData[0];
    expect(uncategorized.id).toBe("uncategorized");
    expect(uncategorized.name).toBe("Uncategorized");
    expect(uncategorized.icon).toBe("📦");
    expect(uncategorized.topTransactions[0].note).toBe("Uncategorized");
    expect(categoryData.find((c) => c.isOther)).toBeUndefined();
  });

  it("aggregates categories, builds Other bucket, and attaches budgetRule", () => {
    const categories: Category[] = [
      makeCategory({
        id: "need-cat",
        name: "Groceries",
        budgetRule: "need",
        color: "categoryGreen",
      }),
      makeCategory({
        id: "want-cat",
        name: "Dining Out",
        budgetRule: "want",
        color: "categoryOrange",
      }),
      makeCategory({
        id: "tiny-cat",
        name: "Stickers",
        budgetRule: "want",
        color: "categoryPink",
      }),
    ];

    const currentDate = new Date(2024, 0, 15).getTime();
    const previousMonthDate = new Date(2023, 11, 10).getTime();

    const transactions: Transaction[] = [
      makeTransaction({
        id: "n-current",
        categoryId: "need-cat",
        amount: 100,
        date: currentDate,
      }),
      makeTransaction({
        id: "n-prev",
        categoryId: "need-cat",
        amount: 50,
        date: previousMonthDate,
      }),
      makeTransaction({
        id: "w-current",
        categoryId: "want-cat",
        amount: 50,
        date: currentDate,
      }),
      makeTransaction({
        id: "w-prev",
        categoryId: "want-cat",
        amount: 25,
        date: previousMonthDate,
      }),
      makeTransaction({
        id: "tiny-current",
        categoryId: "tiny-cat",
        amount: 1,
        date: currentDate,
      }),
    ];

    mockUseCategories.mockReturnValue({
      categories,
    });

    mockUseTransactions.mockReturnValue({
      transactions,
    });

    const { result } = renderHook(() => useExpenseBreakdownData(0, 2024));

    const { totalExpenses, categoryData } = result.current;

    expect(totalExpenses).toBe(151);
    expect(categoryData.length).toBe(3);

    const groceries = categoryData.find((c) => c.id === "need-cat")!;
    const diningOut = categoryData.find((c) => c.id === "want-cat")!;
    const other = categoryData.find((c) => c.isOther)!;

    expect(groceries.amount).toBe(100);
    expect(diningOut.amount).toBe(50);
    expect(other.amount).toBe(1);

    expect(groceries.budgetRule).toBe("need");
    expect(diningOut.budgetRule).toBe("want");

    expect(other.id).toBe("other");
    expect(other.name).toBe("Other");
    expect(other.isOther).toBe(true);

    const otherIndex = categoryData.findIndex((c) => c.id === "other");
    expect(otherIndex).toBe(categoryData.length - 1);

    expect(groceries.topTransactions.length).toBeGreaterThan(0);
    expect(typeof groceries.trend).toBe("string");
  });
});

describe("Expense breakdown components", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("EmptyState shows expected messaging", () => {
    const { getByText } = render(<EmptyState />);

    expect(getByText("No Expenses Yet")).toBeTruthy();
    expect(
      getByText(
        "Your spending breakdown will appear here once you add some transactions for this period.",
      ),
    ).toBeTruthy();
  });

  it("PeriodSelector renders label and handles month navigation", () => {
    const onPeriodChange = jest.fn();

    const { getByText, UNSAFE_getAllByType } = render(
      <PeriodSelector month={0} year={2024} onPeriodChange={onPeriodChange} />,
    );

    expect(getByText("January 2024")).toBeTruthy();

    const buttons = UNSAFE_getAllByType(TouchableOpacity);
    const prevButton = buttons[0];
    const nextButton = buttons[buttons.length - 1];

    fireEvent.press(prevButton);
    expect(onPeriodChange).toHaveBeenCalledWith(11, 2023);

    fireEvent.press(nextButton);
    expect(onPeriodChange).toHaveBeenCalledWith(1, 2024);
  });

  it("DonutCenter shows total when nothing selected", () => {
    const { getByText } = render(
      <DonutCenter totalAmount={1234} selectedCategory={null} />,
    );

    expect(getByText("Total Spent")).toBeTruthy();
    expect(getByText(/1,234/)).toBeTruthy();
  });

  it("DonutCenter shows selected category details", () => {
    const category: CategoryBreakdown = {
      id: "c1",
      name: "Dining Out",
      icon: "🍔",
      amount: 500,
      percentage: 60,
      color: "#ff0000",
      history: [0, 0, 0, 0, 0, 0],
      trend: "+10%",
      budgetRule: "want",
      topTransactions: [],
    };

    const { getByText } = render(
      <DonutCenter totalAmount={1500} selectedCategory={category} />,
    );

    expect(getByText("Dining Out")).toBeTruthy();
    expect(getByText(/500/)).toBeTruthy();
  });

  it("DonutChart calls onSelectCategory with correct item and toggles selection", () => {
    const data: CategoryBreakdown[] = [
      {
        id: "c1",
        name: "Groceries",
        icon: "🛒",
        amount: 100,
        percentage: 50,
        color: "#ff0000",
        history: [0, 0, 0, 0, 0, 0],
        trend: "+10%",
        budgetRule: "need",
        topTransactions: [],
      },
      {
        id: "c2",
        name: "Dining Out",
        icon: "🍔",
        amount: 100,
        percentage: 50,
        color: "#00ff00",
        history: [0, 0, 0, 0, 0, 0],
        trend: "-5%",
        budgetRule: "want",
        topTransactions: [],
      },
    ];

    const onSelectCategory = jest.fn();

    const { UNSAFE_getAllByType, rerender } = render(
      <DonutChart
        data={data}
        selectedCategoryId={null}
        onSelectCategory={onSelectCategory}
        size={200}
        strokeWidth={20}
      />,
    );

    const paths = UNSAFE_getAllByType(Path) as any[];
    const coloredPath = paths.find(
      (p) => p.props.stroke === "#ff0000",
    ) as any;

    fireEvent.press(coloredPath);
    expect(onSelectCategory).toHaveBeenCalledWith(data[0]);

    onSelectCategory.mockClear();

    rerender(
      <DonutChart
        data={data}
        selectedCategoryId="c1"
        onSelectCategory={onSelectCategory}
        size={200}
        strokeWidth={20}
      />,
    );

    const pathsAfterSelect = UNSAFE_getAllByType(Path) as any[];
    const groceriesPath = pathsAfterSelect.find(
      (p) => p.props.stroke === "#ff0000",
    ) as any;
    const diningPath = pathsAfterSelect.find(
      (p) => p.props.stroke === "#00ff00",
    ) as any;

    expect(diningPath.props.strokeOpacity).toBe(0.3);

    fireEvent.press(groceriesPath);
    expect(onSelectCategory).toHaveBeenCalledWith(null);
  });

  it("DonutChart uses Circle for 100% spending edge case", () => {
    const data: CategoryBreakdown[] = [
      {
        id: "only",
        name: "Groceries",
        icon: "🛒",
        amount: 200,
        percentage: 100,
        color: "#ff0000",
        history: [0, 0, 0, 0, 0, 0],
        trend: "+5%",
        budgetRule: "need",
        topTransactions: [],
      },
    ];

    const onSelectCategory = jest.fn();

    const { UNSAFE_getAllByType } = render(
      <DonutChart
        data={data}
        selectedCategoryId={null}
        onSelectCategory={onSelectCategory}
        size={200}
        strokeWidth={20}
      />,
    );

    const circles = UNSAFE_getAllByType(Circle) as any[];
    expect(circles.length).toBe(1);

    fireEvent.press(circles[0]);
    expect(onSelectCategory).toHaveBeenCalledWith(data[0]);
  });

  it("InfoPanel renders budget rule label and navigates on CTA press", () => {
    const category: CategoryBreakdown = {
      id: "need-cat",
      name: "Groceries",
      icon: "🛒",
      amount: 300,
      percentage: 50,
      color: "#00ff00",
      history: [0, 0, 0, 0, 0, 100],
      trend: "+20%",
      budgetRule: "need",
      topTransactions: [
        {
          note: "Supermarket",
          amount: 150,
          date: new Date(2024, 0, 5).getTime(),
        },
      ],
    };

    const { getByText, UNSAFE_getAllByType } = render(
      <InfoPanel category={category} />,
    );

    expect(getByText("Groceries")).toBeTruthy();
    expect(getByText("Need category")).toBeTruthy();
    expect(getByText("Top Transactions")).toBeTruthy();

    const cta = UNSAFE_getAllByType(TouchableOpacity)[0];
    fireEvent.press(cta);

    expect(mockRouterPush).toHaveBeenCalledWith({
      pathname: "/(tabs)/transaction",
      params: { categoryId: "need-cat" },
    });
  });
});

describe("AnalyticsScreen flows – Analytics Tab (ANA-01 to ANA-05)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2024, 0, 15));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("ANA-01: shows EmptyState on initial load with no expense transactions", () => {
    mockUseCategories.mockReturnValue({
      categories: [],
    });

    mockUseTransactions.mockReturnValue({
      transactions: [],
    });

    const { getByText } = render(<AnalyticsScreen />);

    expect(getByText("No Expenses Yet")).toBeTruthy();
  });

  it("ANA-02: passes donut data and total amount to DonutChart and DonutCenter", () => {
    const categories: Category[] = [
      makeCategory({
        id: "c1",
        name: "Groceries",
        budgetRule: "need",
        color: "categoryGreen",
      }),
      makeCategory({
        id: "c2",
        name: "Dining Out",
        budgetRule: "want",
        color: "categoryOrange",
      }),
    ];

    const currentDate = new Date(2024, 0, 5).getTime();

    const transactions: Transaction[] = [
      makeTransaction({
        id: "t1",
        categoryId: "c1",
        amount: 100,
        date: currentDate,
      }),
      makeTransaction({
        id: "t2",
        categoryId: "c2",
        amount: 50,
        date: currentDate,
      }),
    ];

    mockUseCategories.mockReturnValue({
      categories,
    });

    mockUseTransactions.mockReturnValue({
      transactions,
    });

    const { getByText } = render(<AnalyticsScreen />);

    expect(getByText("Total Spent")).toBeTruthy();
    expect(getByText(/150/)).toBeTruthy();
  });

  it("ANA-03: changing period reloads data and resets selected category", async () => {
    const categories: Category[] = [
      makeCategory({
        id: "c1",
        name: "Groceries",
        budgetRule: "need",
        color: "categoryGreen",
      }),
    ];

    const januaryDate = new Date(2024, 0, 5).getTime();
    const februaryDate = new Date(2024, 1, 5).getTime();

    const transactions: Transaction[] = [
      makeTransaction({
        id: "jan",
        categoryId: "c1",
        amount: 100,
        date: januaryDate,
      }),
      makeTransaction({
        id: "feb",
        categoryId: "c1",
        amount: 300,
        date: februaryDate,
      }),
    ];

    mockUseCategories.mockReturnValue({
      categories,
    });

    mockUseTransactions.mockReturnValue({
      transactions,
    });

    const {
      getByText,
      getAllByText,
      queryByText,
      getByTestId,
      UNSAFE_getAllByType,
    } = render(
      <AnalyticsScreen />,
    );

    const charts = UNSAFE_getAllByType(DonutChart) as any[];
    const chart = charts[0];

    chart.props.onSelectCategory({ id: "c1" });

    await waitFor(() => {
      expect(getAllByText("Groceries").length).toBeGreaterThan(0);
    });

    const nextIcon = getByTestId("icon-chevron.right");
    const nextButton = nextIcon.parent as any;

    fireEvent.press(nextButton);

    await waitFor(() => {
      expect(
        getByText(
          "Tap a category slice to see detailed spending analysis and trends.",
        ),
      ).toBeTruthy();
      expect(queryByText("Groceries")).toBeNull();
      expect(getByText(/300/)).toBeTruthy();
    });
  });

  it("ANA-04: selecting a slice sets selectedCategory and shows InfoPanel", async () => {
    const categories: Category[] = [
      makeCategory({
        id: "c1",
        name: "Groceries",
        budgetRule: "need",
        color: "categoryGreen",
      }),
    ];

    const currentDate = new Date(2024, 0, 5).getTime();

    const transactions: Transaction[] = [
      makeTransaction({
        id: "t1",
        categoryId: "c1",
        amount: 200,
        date: currentDate,
      }),
    ];

    mockUseCategories.mockReturnValue({
      categories,
    });

    mockUseTransactions.mockReturnValue({
      transactions,
    });

    const { UNSAFE_getAllByType, getAllByText } = render(<AnalyticsScreen />);

    const charts = UNSAFE_getAllByType(DonutChart) as any[];
    const chart = charts[0];

    chart.props.onSelectCategory({ id: "c1" });

    await waitFor(() => {
      expect(getAllByText("Groceries").length).toBeGreaterThan(0);
    });
  });

  it("ANA-05: deselecting category hides InfoPanel and shows generic help text", async () => {
    const categories: Category[] = [
      makeCategory({
        id: "c1",
        name: "Groceries",
        budgetRule: "need",
        color: "categoryGreen",
      }),
    ];

    const currentDate = new Date(2024, 0, 5).getTime();

    const transactions: Transaction[] = [
      makeTransaction({
        id: "t1",
        categoryId: "c1",
        amount: 200,
        date: currentDate,
      }),
    ];

    mockUseCategories.mockReturnValue({
      categories,
    });

    mockUseTransactions.mockReturnValue({
      transactions,
    });

    const { UNSAFE_getAllByType, getAllByText, getByText, queryByText } =
      render(<AnalyticsScreen />);

    const charts = UNSAFE_getAllByType(DonutChart) as any[];
    const chart = charts[0];

    chart.props.onSelectCategory({ id: "c1" });

    await waitFor(() => {
      expect(getAllByText("Groceries").length).toBeGreaterThan(0);
    });

    chart.props.onSelectCategory(null);

    await waitFor(() => {
      expect(
        getByText(
          "Tap a category slice to see detailed spending analysis and trends.",
        ),
      ).toBeTruthy();
      expect(queryByText("Groceries")).toBeNull();
    });
  });
});
