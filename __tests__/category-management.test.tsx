import React from "react";
import {
  fireEvent,
  render,
  waitFor,
  within,
} from "@testing-library/react-native";
import { Pressable } from "react-native";

import SettingsScreen from "../app/(tabs)/settings";
import CategoryManagementScreen from "../app/categories";
import { Category } from "../types/category";
import { CategoryCard } from "../components/categories/CategoryCard";
import { DeleteCategoryModal } from "../components/categories/DeleteCategoryModal";
import { CategoryHelpModal } from "../components/categories/CategoryHelpModal";

const mockRouterReplace = jest.fn();
const mockRouterPush = jest.fn();
const mockRouterBack = jest.fn();

jest.mock("expo-router", () => ({
  useRouter: () => ({
    replace: mockRouterReplace,
    push: mockRouterPush,
    back: mockRouterBack,
  }),
  router: {
    push: mockRouterPush,
    back: mockRouterBack,
  },
}));

jest.mock("react-native-unistyles", () => {
  const theme = {
    colors: {
      primary: "#00ff00",
      secondary: "#ffffff",
      background: "#000000",
      surface: "#111111",
      textBody: "#cccccc",
      textHeading: "#eeeeee",
      border: "#333333",
      error: "#ff0000",
      errorSurface: "#330000",
      shadow: "#000000",
      tertiary: "#999999",
      activeTab: "#00aa00",
      textOnActiveTab: "#ffffff",
      expense: "#aa0000",
      income: "#00aa00",
      moneyDial: "#ff00aa",
      inverseText: "#000000",
    },
    spacing: {
      xs: 4,
      sm: 8,
      md: 12,
      lg: 24,
      xl: 32,
      xxl: 40,
    },
    radii: {
      card: 8,
      small: 4,
      input: 8,
      button: 8,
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

const mockUseCategories = jest.fn();

jest.mock("@/hooks/useCategories", () => ({
  useCategories: () => mockUseCategories(),
}));

describe("Category Management – navigation and layout (CAT-01, CAT-02, CAT-03)", () => {
  let baseCategories: Category[];

  beforeEach(() => {
    jest.clearAllMocks();

    baseCategories = [
      {
        id: "inc-1",
        name: "Salary",
        type: "income",
        icon: "💰",
        color: "categoryGreen",
        budgetRule: "exclude",
        isMoneyDial: false,
        isVisible: true,
        isDefault: true,
        sortOrder: 0,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        syncStatus: "synced",
      },
      {
        id: "exp-1",
        name: "Groceries",
        type: "expense",
        icon: "🛒",
        color: "categoryPink",
        budgetRule: "need",
        isMoneyDial: false,
        isVisible: true,
        isDefault: true,
        sortOrder: 10,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        syncStatus: "synced",
      },
    ];

    mockUseCategories.mockReturnValue({
      categories: baseCategories,
      incomeCategories: baseCategories.filter((c) => c.type === "income"),
      expenseCategories: baseCategories.filter((c) => c.type === "expense"),
      isLoading: false,
      createCategory: jest.fn(),
      updateCategory: jest.fn(),
      deleteCategory: jest.fn(),
      migrateTransactions: jest.fn(),
      getTransactionCount: jest.fn().mockResolvedValue(0),
    });
  });

  it("CAT-01: navigates from Settings to CategoryManagementScreen", () => {
    const { getByTestId } = render(<SettingsScreen />);

    const manageCategoriesItem = getByTestId("manage-categories-item");
    fireEvent.press(manageCategoriesItem);

    expect(mockRouterPush).toHaveBeenCalledWith("/categories");
  });

  it("CAT-01: back button on CategoryManagementScreen triggers router.back", () => {
    const { getByTestId } = render(<CategoryManagementScreen />);

    const backButton = getByTestId("category-back-button");
    fireEvent.press(backButton);

    expect(mockRouterBack).toHaveBeenCalled();
  });

  it("CAT-02: defaults to Expense tab and filters list", () => {
    const { getByText, queryByText } = render(<CategoryManagementScreen />);

    expect(getByText("Expenses (1)")).toBeTruthy();
    expect(getByText("Groceries")).toBeTruthy();
    expect(queryByText("Salary")).toBeNull();
  });

  it("CAT-02: switches between Expense and Income tabs", () => {
    const { getByText, queryByText } = render(<CategoryManagementScreen />);

    expect(getByText("Groceries")).toBeTruthy();
    expect(queryByText("Salary")).toBeNull();

    const incomeTabLabel = getByText("Income (1)");
    fireEvent.press((incomeTabLabel as any).parent);

    expect(getByText("Salary")).toBeTruthy();
    expect(queryByText("Groceries")).toBeNull();
  });

  it("CAT-03: shows loading indicator while categories are loading", () => {
    mockUseCategories.mockReturnValueOnce({
      categories: [],
      incomeCategories: [],
      expenseCategories: [],
      isLoading: true,
      createCategory: jest.fn(),
      updateCategory: jest.fn(),
      deleteCategory: jest.fn(),
      migrateTransactions: jest.fn(),
      getTransactionCount: jest.fn().mockResolvedValue(0),
    });

    const { getByTestId } = render(<CategoryManagementScreen />);

    expect(getByTestId("activity-indicator")).toBeTruthy();
  });
});

describe("Category Management – create and edit flows (CAT-04, CAT-05, CAT-06)", () => {
  let mockCreateCategory: jest.Mock;
  let mockUpdateCategory: jest.Mock;
  let mockGetTransactionCount: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();

    mockCreateCategory = jest.fn().mockResolvedValue(null);
    mockUpdateCategory = jest.fn().mockResolvedValue(null);
    mockGetTransactionCount = jest.fn().mockResolvedValue(0);

    const categories: Category[] = [
      {
        id: "exp-1",
        name: "Groceries",
        type: "expense",
        icon: "🛒",
        color: "categoryPink",
        budgetRule: "need",
        isMoneyDial: false,
        isVisible: true,
        isDefault: false,
        sortOrder: 10,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        syncStatus: "synced",
      },
    ];

    mockUseCategories.mockReturnValue({
      categories,
      incomeCategories: [],
      expenseCategories: categories,
      isLoading: false,
      createCategory: mockCreateCategory,
      updateCategory: mockUpdateCategory,
      deleteCategory: jest.fn(),
      migrateTransactions: jest.fn(),
      getTransactionCount: mockGetTransactionCount,
    });
  });

  it("CAT-04: creates a new expense category from the Expense tab", async () => {
    const { getByPlaceholderText, getByText, getByTestId } = render(
      <CategoryManagementScreen />
    );

    const addIcon = getByTestId("icon-add");
    fireEvent.press((addIcon as any).parent);

    const input = getByPlaceholderText("e.g. Groceries, Rent...");
    fireEvent.changeText(input, "Dining Out");

    const submitButton = getByText("Create Category");
    fireEvent.press(submitButton);

    await waitFor(() => {
      expect(mockCreateCategory).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Dining Out",
          type: "expense",
        })
      );
    });
  });

  it("CAT-05: creates a new income category when Income tab is active", async () => {
    const { getByPlaceholderText, getByText, getByTestId } = render(
      <CategoryManagementScreen />
    );

    const incomeTabLabel = getByText("Income (0)");
    fireEvent.press((incomeTabLabel as any).parent);

    const addIcon = getByTestId("icon-add");
    fireEvent.press((addIcon as any).parent);

    const input = getByPlaceholderText("e.g. Groceries, Rent...");
    fireEvent.changeText(input, "Bonus");

    const submitButton = getByText("Create Category");
    fireEvent.press(submitButton);

    await waitFor(() => {
      expect(mockCreateCategory).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Bonus",
          type: "income",
        })
      );
    });
  });

  it("CAT-06: opens edit modal and saves updated details", async () => {
    const { getByText, getByTestId, getByPlaceholderText } = render(
      <CategoryManagementScreen />
    );

    expect(getByText("Groceries")).toBeTruthy();

    const editIcon = getByTestId("icon-pencil");
    fireEvent.press((editIcon as any).parent);

    const input = getByPlaceholderText("e.g. Groceries, Rent...");
    fireEvent.changeText(input, "Groceries Updated");

    const submitButton = getByText("Save Changes");
    fireEvent.press(submitButton);

    await waitFor(() => {
      expect(mockUpdateCategory).toHaveBeenCalledWith(
        "exp-1",
        expect.objectContaining({
          name: "Groceries Updated",
        })
      );
    });
  });
});

describe("Category Management – delete flows and migration (CAT-07, CAT-08)", () => {
  it("CAT-07: deletes category directly when there are no transactions", async () => {
    const mockOnConfirmDelete = jest.fn().mockResolvedValue(undefined);
    const mockOnMigrateAndDelete = jest.fn();
    const mockOnClose = jest.fn();

    const category: Category = {
      id: "exp-1",
      name: "Groceries",
      type: "expense",
      icon: "🛒",
      color: "categoryPink",
      budgetRule: "need",
      isMoneyDial: false,
      isVisible: true,
      isDefault: false,
      sortOrder: 10,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      syncStatus: "synced",
    };

    const { getByText } = render(
      <DeleteCategoryModal
        visible
        category={category}
        transactionCount={0}
        availableCategories={[category]}
        onClose={mockOnClose}
        onConfirmDelete={mockOnConfirmDelete}
        onMigrateAndDelete={mockOnMigrateAndDelete}
      />
    );

    const deleteButton = getByText("Delete");
    fireEvent.press(deleteButton.parent as any);

    await waitFor(() => {
      expect(mockOnConfirmDelete).toHaveBeenCalled();
      expect(mockOnMigrateAndDelete).not.toHaveBeenCalled();
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  it("CAT-08: requires migration when category has transactions", async () => {
    const mockOnConfirmDelete = jest.fn();
    const mockOnMigrateAndDelete = jest.fn().mockResolvedValue(undefined);
    const mockOnClose = jest.fn();

    const category: Category = {
      id: "exp-1",
      name: "Groceries",
      type: "expense",
      icon: "🛒",
      color: "categoryPink",
      budgetRule: "need",
      isMoneyDial: false,
      isVisible: true,
      isDefault: false,
      sortOrder: 10,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      syncStatus: "synced",
    };

    const target: Category = {
      ...category,
      id: "exp-2",
      name: "Dining Out",
    };

    const { getByText } = render(
      <DeleteCategoryModal
        visible
        category={category}
        transactionCount={5}
        availableCategories={[category, target]}
        onClose={mockOnClose}
        onConfirmDelete={mockOnConfirmDelete}
        onMigrateAndDelete={mockOnMigrateAndDelete}
      />
    );

    const targetLabel = getByText("Dining Out");
    fireEvent.press((targetLabel as any).parent);

    const migrateButton = getByText("Migrate & Delete");
    fireEvent.press(migrateButton.parent as any);

    await waitFor(() => {
      expect(mockOnConfirmDelete).not.toHaveBeenCalled();
      expect(mockOnMigrateAndDelete).toHaveBeenCalledWith("exp-2");
      expect(mockOnClose).toHaveBeenCalled();
    });
  });
});

describe("Category Management – BudgetRule, Money Dial, and visibility (CAT-09)", () => {
  it("CAT-09: BudgetRule pills call onUpdateBudgetRule with Need/Want/Exclude", () => {
    const mockOnUpdate = jest.fn();

    const category: Category = {
      id: "exp-1",
      name: "Groceries",
      type: "expense",
      icon: "🛒",
      color: "categoryPink",
      budgetRule: "need",
      isMoneyDial: false,
      isVisible: true,
      isDefault: false,
      sortOrder: 10,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      syncStatus: "synced",
    };

    const { getByText, getByTestId } = render(
      <CategoryCard
        category={category}
        onEdit={jest.fn()}
        onUpdateBudgetRule={mockOnUpdate}
        onToggleMoneyDial={jest.fn()}
        onToggleVisibility={jest.fn()}
      />
    );

    fireEvent.press((getByText("Need") as any).parent);
    fireEvent.press((getByText("Want") as any).parent);
    fireEvent.press((getByText("Exclude") as any).parent);

    expect(mockOnUpdate).toHaveBeenCalledWith("need");
    expect(mockOnUpdate).toHaveBeenCalledWith("want");
    expect(mockOnUpdate).toHaveBeenCalledWith("exclude");
  });

  it("CAT-09: toggles Money Dial and visibility flags", () => {
    const mockOnToggleMoneyDial = jest.fn();
    const mockOnToggleVisibility = jest.fn();

    const category: Category = {
      id: "exp-1",
      name: "Groceries",
      type: "expense",
      icon: "🛒",
      color: "categoryPink",
      budgetRule: "need",
      isMoneyDial: false,
      isVisible: true,
      isDefault: false,
      sortOrder: 10,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      syncStatus: "synced",
    };

    const { getByTestId } = render(
      <CategoryCard
        category={category}
        onEdit={jest.fn()}
        onUpdateBudgetRule={jest.fn()}
        onToggleMoneyDial={mockOnToggleMoneyDial}
        onToggleVisibility={mockOnToggleVisibility}
      />
    );

    const moneyDialIcon = getByTestId("icon-heart-outline");
    const visibilityIcon = getByTestId("icon-eye");

    fireEvent.press((moneyDialIcon as any).parent);
    fireEvent.press((visibilityIcon as any).parent);

    expect(mockOnToggleMoneyDial).toHaveBeenCalledWith(true);
    expect(mockOnToggleVisibility).toHaveBeenCalledWith(false);
  });
});

describe("Category Management – CategoryHelpModal behavior and copy (CAT-10)", () => {
  it("CAT-10: shows Budget Rule guidance and closes via button", () => {
    const mockOnClose = jest.fn();

    const { getByText } = render(
      <CategoryHelpModal visible onClose={mockOnClose} />
    );

    expect(getByText("Budget Rules (50/30/20)")).toBeTruthy();
    expect(getByText("Need (50%)")).toBeTruthy();
    expect(getByText("Want (30%)")).toBeTruthy();
    expect(getByText("Exclude")).toBeTruthy();

    const gotItLabel = getByText("Got it");
    fireEvent.press((gotItLabel as any).parent);

    expect(mockOnClose).toHaveBeenCalled();
  });
});
