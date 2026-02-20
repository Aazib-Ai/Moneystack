import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";

import SignInScreen from "../app/(auth)/sign-in";
import SignUpScreen from "../app/(auth)/sign-up";
import VerifyScreen from "../app/(auth)/verify";
import ForgotPasswordScreen from "../app/(auth)/forgot-password";
import HomeScreen from "../app/(tabs)";

const mockRouterReplace = jest.fn();
const mockRouterPush = jest.fn();
const mockRouterBack = jest.fn();
let mockSearchParams: { type?: string; email?: string } = {};

jest.mock("expo-router", () => ({
  useRouter: () => ({
    replace: mockRouterReplace,
    push: mockRouterPush,
    back: mockRouterBack,
  }),
  Link: ({ children }: any) => children,
  useLocalSearchParams: () => mockSearchParams,
}));

jest.mock("react-native-unistyles", () => ({
  useUnistyles: () => ({
    theme: {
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
      },
      radii: {
        card: 8,
      },
    },
  }),
}));

const mockSyncUser = jest.fn();
const mockResetSync = jest.fn();

jest.mock("../hooks/useUserSync", () => ({
  useUserSync: () => ({
    syncUser: mockSyncUser,
    resetSync: mockResetSync,
  }),
}));

const mockSignUpCreate = jest.fn();
const mockPrepareEmailVerification = jest.fn();
const mockAttemptEmailVerification = jest.fn();
const mockSetSignUpActive = jest.fn();

const mockSignInCreate = jest.fn();
const mockPrepareSecondFactor = jest.fn();
const mockAttemptSecondFactor = jest.fn();
const mockAttemptFirstFactor = jest.fn();
const mockSetSignInActive = jest.fn();

const mockSignOut = jest.fn();

const mockStartGoogleOAuth = jest.fn();
const mockStartAppleOAuth = jest.fn();

jest.mock("@clerk/clerk-expo", () => ({
  useSignUp: () => ({
    signUp: {
      create: mockSignUpCreate,
      prepareEmailAddressVerification: mockPrepareEmailVerification,
      attemptEmailAddressVerification: mockAttemptEmailVerification,
    },
    setActive: mockSetSignUpActive,
    isLoaded: true,
  }),
  useSignIn: () => ({
    signIn: {
      create: mockSignInCreate,
      prepareSecondFactor: mockPrepareSecondFactor,
      attemptSecondFactor: mockAttemptSecondFactor,
      attemptFirstFactor: mockAttemptFirstFactor,
    },
    setActive: mockSetSignInActive,
    isLoaded: true,
  }),
  useAuth: () => ({
    signOut: mockSignOut,
    isLoaded: true,
    isSignedIn: true,
  }),
  useUser: () => ({
    user: { id: "user_1" },
  }),
  useOAuth: ({ strategy }: any) => ({
    startOAuthFlow:
      strategy === "oauth_google" ? mockStartGoogleOAuth : mockStartAppleOAuth,
  }),
}));

jest.mock("../hooks/useTransactions", () => ({
  useTransactions: () => ({
    transactions: [],
    isLoading: false,
    addTransaction: jest.fn(),
    refresh: jest.fn(),
  }),
}));

jest.mock("../services/syncManager", () => ({
  syncManager: {
    resetSyncState: jest.fn(),
    getIsSyncing: () => false,
    startPeriodicSync: jest.fn(),
    stopPeriodicSync: jest.fn(),
  },
  useSyncManager: () => ({
    isOnline: true,
    isSyncing: false,
  }),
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

jest.mock("../components/ui", () => {
  const ReactNative = require("react-native");
  const TextBase = ({ children }: any) => (
    <ReactNative.Text>{children}</ReactNative.Text>
  );
  const ViewBase = ({ children }: any) => (
    <ReactNative.View>{children}</ReactNative.View>
  );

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
        <ReactNative.TextInput
          value={value}
          onChangeText={onChangeText}
          accessibilityLabel={label}
        />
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
  const ReactNative = require("react-native");
  const ViewBase = ({ children }: any) => (
    <ReactNative.View>{children}</ReactNative.View>
  );

  return {
    AddTransactionSheet: ViewBase,
    FAB: ({ onPress }: any) => (
      <ReactNative.TouchableOpacity onPress={onPress} />
    ),
    TransactionList: ViewBase,
  };
});

describe("AUTH-01 and AUTH-02: Email/password sign up", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("creates account and enters verification flow on valid input", async () => {
    mockSignUpCreate.mockResolvedValue({});
    mockPrepareEmailVerification.mockResolvedValue({});

    const { getByText, getByLabelText, getAllByText } = render(
      <SignUpScreen />
    );

    fireEvent.changeText(getByLabelText("Name"), "Test User");
    fireEvent.changeText(
      getByLabelText("Email"),
      "valid@example.com"
    );
    fireEvent.changeText(getByLabelText("Password"), "password123");

    fireEvent.press(getByText("Sign Up"));

    await waitFor(() => {
      expect(mockSignUpCreate).toHaveBeenCalled();
      expect(mockPrepareEmailVerification).toHaveBeenCalled();
      expect(getAllByText("Verify Email").length).toBeGreaterThan(0);
    });
  });

  it("shows validation error and blocks submission on invalid input", async () => {
    const { getByText } = render(<SignUpScreen />);

    fireEvent.press(getByText("Sign Up"));

    await waitFor(() => {
      expect(mockSignUpCreate).not.toHaveBeenCalled();
      expect(
        getByText(/Email is required|Enter a valid email address/)
      ).toBeTruthy();
    });
  });
});

describe("AUTH-03 and AUTH-04: Email/password sign in", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("signs in and navigates to tabs on valid credentials", async () => {
    mockSignInCreate.mockResolvedValue({
      status: "complete",
      createdSessionId: "sess_1",
    });

    const { getByText, getByLabelText } = render(<SignInScreen />);

    fireEvent.changeText(
      getByLabelText("Email"),
      "user@example.com"
    );
    fireEvent.changeText(getByLabelText("Password"), "password123");

    fireEvent.press(getByText("Sign In"));

    await waitFor(() => {
      expect(mockSignInCreate).toHaveBeenCalledWith({
        identifier: "user@example.com",
        password: "password123",
      });
      expect(mockSetSignInActive).toHaveBeenCalledWith({
        session: "sess_1",
      });
      expect(mockSyncUser).toHaveBeenCalled();
      expect(mockRouterReplace).toHaveBeenCalledWith("/(tabs)");
    });
  });

  it("shows error and does not navigate on invalid credentials", async () => {
    mockSignInCreate.mockRejectedValue({
      errors: [{ message: "Invalid email or password" }],
    });

    const { getByText, getByLabelText } = render(<SignInScreen />);

    fireEvent.changeText(
      getByLabelText("Email"),
      "user@example.com"
    );
    fireEvent.changeText(getByLabelText("Password"), "wrong");

    fireEvent.press(getByText("Sign In"));

    await waitFor(() => {
      expect(
        getByText("Invalid email or password")
      ).toBeTruthy();
      expect(mockRouterReplace).not.toHaveBeenCalled();
    });
  });
});

describe("AUTH-05: Sign out from Home tab", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("calls signOut and clears local data when sign-out icon is pressed", async () => {
    const { getByTestId } = render(<HomeScreen />);

    fireEvent.press(getByTestId("sign-out-button"));

    await waitFor(() => {
      expect(mockSignOut).toHaveBeenCalled();
      expect(mockResetSync).toHaveBeenCalled();
    });
  });
});

describe("AUTH-06: Email verification flow", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSearchParams = { type: "signup", email: "valid@example.com" };
  });

  it("verifies email and navigates to main app on correct code", async () => {
    mockAttemptEmailVerification.mockResolvedValue({
      status: "complete",
      createdSessionId: "sess_123",
    });

    const { getByLabelText, getAllByText, getByText } = render(
      <VerifyScreen />
    );

    fireEvent.changeText(
      getByLabelText("Verification Code"),
      "123456"
    );
    const verifyButtons = getAllByText("Verify Email");
    fireEvent.press(verifyButtons[verifyButtons.length - 1]);

    await waitFor(() => {
      expect(mockAttemptEmailVerification).toHaveBeenCalledWith({
        code: "123456",
      });
      expect(mockSetSignUpActive).toHaveBeenCalledWith({
        session: "sess_123",
      });
      expect(mockSyncUser).toHaveBeenCalled();
      expect(mockRouterReplace).toHaveBeenCalledWith("/(tabs)");
    });
  });

  it("shows error on invalid verification code and does not navigate", async () => {
    mockAttemptEmailVerification.mockRejectedValue({
      errors: [{ message: "Invalid verification code" }],
    });

    const { getByLabelText, getAllByText, getByText } = render(
      <VerifyScreen />
    );

    fireEvent.changeText(
      getByLabelText("Verification Code"),
      "000000"
    );
    const verifyButtons = getAllByText("Verify Email");
    fireEvent.press(verifyButtons[verifyButtons.length - 1]);

    await waitFor(() => {
      expect(
        getByText("Invalid verification code")
      ).toBeTruthy();
      expect(mockRouterReplace).not.toHaveBeenCalled();
    });
  });
});

describe("AUTH-07: Forgot password flow", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSearchParams = { type: "forgot-password", email: "user@example.com" };
  });

  it("navigates to forgot password screen from sign-in", () => {
    const { getByText } = render(<SignInScreen />);

    fireEvent.press(getByText("Forgot password?"));

    expect(mockRouterPush).toHaveBeenCalledWith(
      "/(auth)/forgot-password"
    );
  });

  it("requests reset code with valid email and navigates to verify", async () => {
    mockSignInCreate.mockResolvedValue({});

    const { getByLabelText, getByText } = render(
      <ForgotPasswordScreen />
    );

    fireEvent.changeText(
      getByLabelText("Email"),
      "user@example.com"
    );
    fireEvent.press(getByText("Send Reset Code"));

    await waitFor(() => {
      expect(mockSignInCreate).toHaveBeenCalledWith({
        strategy: "reset_password_email_code",
        identifier: "user@example.com",
      });
      expect(mockRouterPush).toHaveBeenCalledWith({
        pathname: "/(auth)/verify",
        params: {
          type: "forgot-password",
          email: "user@example.com",
        },
      });
    });
  });

  it("shows error message on reset failure for invalid email", async () => {
    mockSignInCreate.mockRejectedValue({
      errors: [{ message: "Failed to send reset code" }],
    });

    const { getByLabelText, getByText } = render(
      <ForgotPasswordScreen />
    );

    fireEvent.changeText(
      getByLabelText("Email"),
      "invalid@example.com"
    );
    fireEvent.press(getByText("Send Reset Code"));

    await waitFor(() => {
      expect(
        getByText("Failed to send reset code")
      ).toBeTruthy();
    });
  });

  it("navigates back to sign-in when back button is pressed", () => {
    const { getByText } = render(<ForgotPasswordScreen />);

    fireEvent.press(getByText("Back to Sign In"));

    expect(mockRouterBack).toHaveBeenCalled();
  });
});

describe("AUTH-07: Forgot password verification", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSearchParams = { type: "forgot-password", email: "user@example.com" };
  });

  it("completes password reset on valid code and new password", async () => {
    mockAttemptFirstFactor.mockResolvedValue({
      status: "complete",
      createdSessionId: "sess_reset",
    });

    const { getByLabelText, getAllByText, getByText } = render(
      <VerifyScreen />
    );

    fireEvent.changeText(
      getByLabelText("Verification Code"),
      "123456"
    );
    fireEvent.changeText(
      getByLabelText("New Password"),
      "newpassword123"
    );
    const verifyButtons = getAllByText("Verify Email");
    fireEvent.press(verifyButtons[verifyButtons.length - 1]);

    await waitFor(() => {
      expect(mockAttemptFirstFactor).toHaveBeenCalledWith({
        strategy: "reset_password_email_code",
        code: "123456",
        password: "newpassword123",
      });
      expect(mockSetSignInActive).toHaveBeenCalledWith({
        session: "sess_reset",
      });
      expect(mockSyncUser).toHaveBeenCalled();
      expect(mockRouterReplace).toHaveBeenCalledWith("/(tabs)");
    });
  });

  it("shows error on invalid reset code or password", async () => {
    mockAttemptFirstFactor.mockRejectedValue({
      errors: [{ message: "Invalid code or password" }],
    });

    const { getByLabelText, getAllByText, getByText } = render(
      <VerifyScreen />
    );

    fireEvent.changeText(
      getByLabelText("Verification Code"),
      "000000"
    );
    fireEvent.changeText(
      getByLabelText("New Password"),
      "short"
    );
    const verifyButtons = getAllByText("Verify Email");
    fireEvent.press(verifyButtons[verifyButtons.length - 1]);

    await waitFor(() => {
      expect(
        getByText("Invalid code or password")
      ).toBeTruthy();
    });
  });
});

describe("AUTH-08 and AUTH-09: OAuth sign in", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSearchParams = {};
  });

  it("completes Google OAuth sign in and syncs user on success", async () => {
    const mockGoogleSetActive = jest.fn();
    mockStartGoogleOAuth.mockResolvedValue({
      createdSessionId: "sess_google",
      setActive: mockGoogleSetActive,
    });

    const { getByText } = render(<SignInScreen />);

    fireEvent.press(getByText("google"));

    await waitFor(() => {
      expect(mockStartGoogleOAuth).toHaveBeenCalled();
      expect(mockGoogleSetActive).toHaveBeenCalledWith({
        session: "sess_google",
      });
      expect(mockSyncUser).toHaveBeenCalled();
      expect(mockRouterReplace).toHaveBeenCalledWith("/(tabs)");
    });
  });

  it("shows error message when Google OAuth is cancelled or fails", async () => {
    mockStartGoogleOAuth.mockRejectedValue({
      errors: [{ message: "USER_CANCELLED" }],
    });

    const { getByText } = render(<SignInScreen />);

    fireEvent.press(getByText("google"));

    await waitFor(() => {
      expect(getByText("USER_CANCELLED")).toBeTruthy();
      expect(mockRouterReplace).not.toHaveBeenCalled();
    });
  });

  it("completes Apple OAuth sign in and syncs user on success", async () => {
    const mockAppleSetActive = jest.fn();
    mockStartAppleOAuth.mockResolvedValue({
      createdSessionId: "sess_apple",
      setActive: mockAppleSetActive,
    });

    const { getByText } = render(<SignInScreen />);

    fireEvent.press(getByText("apple"));

    await waitFor(() => {
      expect(mockStartAppleOAuth).toHaveBeenCalled();
      expect(mockAppleSetActive).toHaveBeenCalledWith({
        session: "sess_apple",
      });
      expect(mockSyncUser).toHaveBeenCalled();
      expect(mockRouterReplace).toHaveBeenCalledWith("/(tabs)");
    });
  });

  it("shows error message when Apple OAuth is cancelled or fails", async () => {
    mockStartAppleOAuth.mockRejectedValue({
      errors: [{ message: "Apple sign in failed" }],
    });

    const { getByText } = render(<SignInScreen />);

    fireEvent.press(getByText("apple"));

    await waitFor(() => {
      expect(
        getByText("Apple sign in failed")
      ).toBeTruthy();
      expect(mockRouterReplace).not.toHaveBeenCalled();
    });
  });
});

describe("AUTH-10 and AUTH-11: User sync and local data handling", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSearchParams = {};
  });

  it("triggers manual user sync from Home tab without blocking UI", async () => {
    const { getByTestId } = render(<HomeScreen />);

    fireEvent.press(getByTestId("sync-button"));

    await waitFor(() => {
      expect(mockSyncUser).toHaveBeenCalled();
    });
  });
});
