import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { Text, View, ScrollView } from "react-native";

import RootLayout, { InitialLayout, unstable_settings } from "../app/_layout";
import TabLayout from "../app/(tabs)/_layout";
import SettingsScreen from "../app/(tabs)/settings";
import CategoryManagementScreen from "../app/categories";
import TransactionPage from "../app/(tabs)/transaction";
import AnalyticsScreen from "../app/(tabs)/analytics";
import appConfig from "../app.json";

const mockRouterReplace = jest.fn();
const mockRouterPush = jest.fn();
const mockRouterBack = jest.fn();
let mockSegments: string[] = [];

let mockAuthState = {
  isLoaded: true,
  isSignedIn: false,
};

jest.mock("expo-router", () => {
  const ReactNative = require("react-native");
  const tabsScreens: { name: string; options: any }[] = [];

  const Stack = ({ children }: any) => (
    <ReactNative.View>{children}</ReactNative.View>
  );

  const Tabs = ({ children }: any) => (
    <ReactNative.View>{children}</ReactNative.View>
  );

  const TabsScreen = ({ name, options }: any) => {
    (global as any).__TABS_SCREENS__ = (global as any).__TABS_SCREENS__ || [];
    (global as any).__TABS_SCREENS__.push({ name, options });
    return (
      <ReactNative.View>
        <ReactNative.Text>{options?.title || name}</ReactNative.Text>
      </ReactNative.View>
    );
  };

  (Tabs as any).Screen = TabsScreen;

  const StackScreen = ({ name }: any) => (
    <ReactNative.View>
      <ReactNative.Text>{name}</ReactNative.Text>
    </ReactNative.View>
  );

  (Stack as any).Screen = StackScreen;

  return {
    Stack,
    Tabs,
    useRouter: () => ({
      replace: mockRouterReplace,
      push: mockRouterPush,
      back: mockRouterBack,
    }),
    useSegments: () => mockSegments,
    useLocalSearchParams: () => ({}),
    router: {
      push: mockRouterPush,
      back: mockRouterBack,
    },
    Link: ({ children }: any) => children,
  };
});

jest.mock("@clerk/clerk-expo", () => ({
  useAuth: () => mockAuthState,
}));

jest.mock("@expo-google-fonts/space-grotesk", () => ({
  useFonts: () => [true, null],
  SpaceGrotesk_400Regular: 400,
  SpaceGrotesk_500Medium: 500,
  SpaceGrotesk_600SemiBold: 600,
  SpaceGrotesk_700Bold: 700,
}));

jest.mock("@react-navigation/native", () => ({
  DarkTheme: {},
  DefaultTheme: {},
  ThemeProvider: ({ children }: any) => <>{children}</>,
}));

jest.mock("expo-splash-screen", () => ({
  preventAutoHideAsync: jest.fn(),
  hideAsync: jest.fn(),
}));

jest.mock("expo-status-bar", () => ({
  StatusBar: () => null,
}));

jest.mock("react-native-safe-area-context", () => {
  const ReactNative = require("react-native");

  const useSafeAreaInsetsMock = jest.fn(() => ({
    top: 10,
    bottom: 0,
    left: 0,
    right: 0,
  }));

  (global as any).__SAFE_AREA_MOCK__ = useSafeAreaInsetsMock;

  const SafeAreaProvider = ({ children }: any) => (
    <ReactNative.View>{children}</ReactNative.View>
  );

  const SafeAreaView = ({ children, ...props }: any) => (
    <ReactNative.View testID="safe-area-view" {...props}>
      {children}
    </ReactNative.View>
  );

  return {
    useSafeAreaInsets: () => (global as any).__SAFE_AREA_MOCK__(),
    SafeAreaProvider,
    SafeAreaView,
  };
});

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
      textOnActiveTab: "#fff",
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

jest.mock("@/hooks/use-color-scheme", () => ({
  useColorScheme: () => "light",
}));

jest.mock("@/hooks/useUserSync", () => ({
  useUserSync: () => ({
    syncUser: jest.fn(),
  }),
}));

jest.mock("@/providers/ConvexClientProvider", () => ({
  ConvexClientProvider: ({ children }: any) => <>{children}</>,
}));

jest.mock("@/components/ui/icon-symbol", () => ({
  IconSymbol: ({ name }: { name: string }) => {
    const ReactNative = require("react-native");
    return (
      <ReactNative.Text testID={`icon-${name}`}>{name}</ReactNative.Text>
    );
  },
}));

jest.mock("@/hooks/useInfiniteTransactions", () => ({
  useInfiniteTransactions: () => ({
    transactions: [],
    isLoading: false,
    isRefreshing: false,
    isLoadingMore: false,
    loadMore: jest.fn(),
    refresh: jest.fn(),
    updateFilter: jest.fn(),
  }),
}));

jest.mock("@/hooks/useExpenseBreakdownData", () => ({
  useExpenseBreakdownData: () => ({
    totalExpenses: 0,
    isEmpty: true,
    categoryData: [],
  }),
}));

jest.mock("@/hooks/useTransactions", () => ({
  useTransactions: () => ({
    transactions: [],
    isLoading: false,
    addTransaction: jest.fn(),
    refresh: jest.fn(),
  }),
}));

const mockUseCategories = jest.fn(() => ({
  categories: [],
  incomeCategories: [],
  expenseCategories: [],
  isLoading: false,
  createCategory: jest.fn(),
  updateCategory: jest.fn(),
  deleteCategory: jest.fn(),
  migrateTransactions: jest.fn(),
  getTransactionCount: jest.fn(),
}));

jest.mock("@/hooks/useCategories", () => ({
  useCategories: () => mockUseCategories(),
}));

jest.mock("@/hooks/useAccounts", () => ({
  useAccounts: () => ({
    accounts: [],
    isLoading: false,
    refresh: jest.fn(),
    createAccount: jest.fn(),
    updateAccount: jest.fn(),
    deleteAccount: jest.fn(),
    adjustBalance: jest.fn(),
  }),
}));

jest.mock("@/hooks/useAssets", () => ({
  useAssets: () => ({
    netWorthSummary: {
      totalAssets: 0,
    },
  }),
}));

jest.mock("@/components/transactions", () => {
  const ReactNative = require("react-native");
  const ViewBase = ({ children }: any) => (
    <ReactNative.View>{children}</ReactNative.View>
  );

  return {
    TransactionList: ViewBase,
    AddTransactionSheet: ViewBase,
    FAB: ({ onPress }: any) => (
      <ReactNative.TouchableOpacity testID="fab" onPress={onPress} />
    ),
  };
});

jest.mock("@/components/expense-breakdown", () => {
  const ReactNative = require("react-native");
  const ViewBase = ({ children }: any) => (
    <ReactNative.View>{children}</ReactNative.View>
  );

  return {
    DonutCenter: ViewBase,
    DonutChart: ViewBase,
    EmptyState: () => <ReactNative.Text>Empty</ReactNative.Text>,
    PeriodSelector: ViewBase,
    InfoPanel: ViewBase,
  };
});

jest.mock("@/components/categories", () => {
  const ReactNative = require("react-native");
  const ViewBase = ({ children }: any) => (
    <ReactNative.View>{children}</ReactNative.View>
  );

  return {
    CategoryCard: ViewBase,
    CategoryHelpModal: ViewBase,
    CategoryModal: ViewBase,
    DeleteCategoryModal: ViewBase,
  };
});

jest.mock("@/hooks/useCategories", () => ({
  useCategories: () => ({
    categories: [],
    incomeCategories: [],
    expenseCategories: [],
    isLoading: false,
    createCategory: jest.fn(),
    updateCategory: jest.fn(),
    deleteCategory: jest.fn(),
    migrateTransactions: jest.fn(),
    getTransactionCount: jest.fn().mockResolvedValue(0),
  }),
}));

describe("NAV-01: Auth vs app stack routing", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSegments = [];
    mockAuthState = {
      isLoaded: true,
      isSignedIn: false,
    };
  });

  it("redirects unauthenticated users to auth stack", async () => {
    mockSegments = ["(tabs)"];

    render(<InitialLayout />);

    await waitFor(() => {
      expect(mockRouterReplace).toHaveBeenCalledWith("/(auth)/sign-in");
    });
  });

  it("redirects authenticated users in auth group to tabs", async () => {
    mockAuthState = {
      isLoaded: true,
      isSignedIn: true,
    };
    mockSegments = ["(auth)"];

    render(<InitialLayout />);

    await waitFor(() => {
      expect(mockRouterReplace).toHaveBeenCalledWith("/(tabs)");
    });
  });

  it("does not navigate when already in correct stack", async () => {
    mockAuthState = {
      isLoaded: true,
      isSignedIn: true,
    };
    mockSegments = ["(tabs)"];

    render(<InitialLayout />);

    await waitFor(() => {
      expect(mockRouterReplace).not.toHaveBeenCalled();
    });
  });

  it("exposes tabs anchor settings", () => {
    expect(unstable_settings.anchor).toBe("(tabs)");
  });
});

describe("NAV-02: Tab bar presence and behavior", () => {
  beforeEach(() => {
    (global as any).__TABS_SCREENS__ = [];
  });

  it("defines all five tabs with correct titles", () => {
    render(<TabLayout />);

    const screens = (global as any).__TABS_SCREENS__ as {
      name: string;
      options: any;
    }[];

    const titlesByName: Record<string, string> = {};
    screens.forEach((screen) => {
      titlesByName[screen.name] = screen.options.title;
    });

    expect(titlesByName.transaction).toBe("Transact");
    expect(titlesByName.analytics).toBe("Analysis");
    expect(titlesByName.index).toBe("Home");
    expect(titlesByName.account).toBe("Account");
    expect(titlesByName.settings).toBe("Settings");
  });

  it("provides icons for each tab", () => {
    render(<TabLayout />);

    const screens = (global as any).__TABS_SCREENS__ as {
      name: string;
      options: any;
    }[];

    screens.forEach((screen) => {
      expect(typeof screen.options.tabBarIcon).toBe("function");
    });
  });
});

describe("SET-01/SET-03: Settings list rendering and layout", () => {
  it("SET-01: renders Settings header and Manage Categories row", () => {
    const { getByText, getByTestId } = render(<SettingsScreen />);

    expect(getByText("Settings")).toBeTruthy();
    expect(getByTestId("manage-categories-item")).toBeTruthy();
    expect(getByText("Manage Categories")).toBeTruthy();
  });

  it("SET-03: wraps settings items in a scrollable container", () => {
    const { UNSAFE_getByType, getByTestId } = render(<SettingsScreen />);

    const scrollView = UNSAFE_getByType(ScrollView);
    expect(scrollView).toBeTruthy();

    const manageCategoriesItem = getByTestId("manage-categories-item");
    expect(manageCategoriesItem).toBeTruthy();
  });
});

describe("SET-02: Manage Categories navigation", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("SET-02: navigates from Settings to CategoryManagementScreen via router.push", () => {
    const { getByTestId } = render(<SettingsScreen />);

    const manageCategoriesItem = getByTestId("manage-categories-item");
    fireEvent.press(manageCategoriesItem);

    expect(mockRouterPush).toHaveBeenCalledWith("/categories");
  });

  it("SET-02: back button in CategoryManagementScreen triggers router.back", () => {
    const { getByTestId } = render(<CategoryManagementScreen />);

    const backButton = getByTestId("category-back-button");
    fireEvent.press(backButton);

    expect(mockRouterBack).toHaveBeenCalled();
  });
});

describe("NAV-03: Back navigation within nested screens", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("exposes Manage Categories item in Settings list", () => {
    const { getByTestId, getByText } = render(<SettingsScreen />);

    expect(getByTestId("manage-categories-item")).toBeTruthy();
    expect(getByText("Manage Categories")).toBeTruthy();
  });

  it("renders back button in CategoryManagementScreen header", () => {
    const { getByTestId } = render(<CategoryManagementScreen />);
    expect(getByTestId("category-back-button")).toBeTruthy();
  });
});

describe("NAV-04: Safe area handling", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("wraps root layout in SafeAreaProvider", () => {
    const { toJSON } = render(<RootLayout />);
    expect(toJSON()).toBeTruthy();
  });

  it("Transaction and Analytics screens read safe area insets", () => {
    render(<TransactionPage />);
    render(<AnalyticsScreen />);

    const safeAreaMock = (global as any).__SAFE_AREA_MOCK__ as jest.Mock;
    expect(safeAreaMock).toHaveBeenCalledTimes(2);
  });
});

describe("NAV-05: Orientation and platform behavior", () => {
  it("locks orientation to portrait", () => {
    expect((appConfig as any).expo.orientation).toBe("portrait");
  });

  it("supports tablets on iOS", () => {
    expect((appConfig as any).expo.ios.supportsTablet).toBe(true);
  });

  it("enables edge-to-edge and disables predictive back on Android", () => {
    expect((appConfig as any).expo.android.edgeToEdgeEnabled).toBe(true);
    expect(
      (appConfig as any).expo.android.predictiveBackGestureEnabled
    ).toBe(false);
  });
});
