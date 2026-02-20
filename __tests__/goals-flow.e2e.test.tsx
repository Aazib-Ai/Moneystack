import AccountScreen from "@/app/(tabs)/account";
import { accountService } from "@/services/accountService";
import { goalService } from "@/services/goalService";
import { loanService } from "@/services/loanService";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

// Mock services
jest.mock("@/services/database", () => ({
    database: {
        waitForReady: jest.fn().mockResolvedValue(undefined),
        getDb: jest.fn(),
    },
}));

jest.mock("@/services/goalService");
jest.mock("@/services/accountService");
jest.mock("@/services/loanService");
jest.mock("@/services/assetService");

jest.mock("@clerk/clerk-expo", () => ({
    useAuth: () => ({
        isSignedIn: true,
        userId: "test-user-id",
        getToken: jest.fn().mockResolvedValue("test-token"),
    }),
    useUser: () => ({
        user: { id: "test-user-id", fullName: "Test User" },
    }),
}));

jest.mock("convex/react", () => ({
    useConvex: jest.fn(),
    useQuery: jest.fn(),
    useMutation: jest.fn(() => jest.fn()),
}));

jest.mock("react-native-unistyles", () => ({
    useUnistyles: () => ({
        theme: {
            colors: {
                primary: "#00ff00",
                background: "#000000",
                surface: "#111111",
                textBody: "#cccccc",
                textHeading: "#eeeeee",
                border: "#333333",
                tertiary: "#999999",
                goalAccent: "#3366ff",
                goalAccentLight: "#e0e8ff",
                goalAhead: "#00cc66",
                goalOnTrack: "#0099ff",
                goalCompleted: "#6633ff",
                expense: "#ff0000",
            },
            spacing: { xs: 4, sm: 8, md: 12, lg: 24, xl: 32, xxl: 40 },
            radii: { card: 16, input: 12, small: 8 },
        },
    }),
}));

// Mock Ionicons
jest.mock("@expo/vector-icons", () => ({
    Ionicons: ({ name }: { name: string }) => null,
}));

describe("Goals E2E Flow", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        (accountService.getAccounts as jest.Mock).mockResolvedValue([
            { id: "acc-1", name: "Main Bank", balance: 50000, icon: "🏦" }
        ]);
        (loanService.getLoans as jest.Mock).mockResolvedValue([]);
        (goalService.getGoals as jest.Mock).mockResolvedValue([]);
        (goalService.getGoalsSummary as jest.Mock).mockResolvedValue({
            totalGoals: 0,
            totalTargetAmount: 0,
            totalFundedAmount: 0,
            savingsGoalsCount: 0,
            debtGoalsCount: 0,
            monthlyRequired: 0,
        });
    });

    it("should complete a full savings goal lifecycle", async () => {
        const { getByText, queryByText, getByPlaceholderText } = render(<AccountScreen />);

        // 1. Navigate to Goals tab
        await waitFor(() => expect(getByText("Goals")).toBeTruthy());
        fireEvent.press(getByText("Goals"));

        // 2. Verify empty state
        await waitFor(() => expect(getByText("Turn Money into Missions")).toBeTruthy());

        // 3. Open Add Goal Modal
        fireEvent.press(getByText("Create Your First Goal"));
        await waitFor(() => expect(getByText("New Goal")).toBeTruthy());

        // 4. Select Savings type
        fireEvent.press(getByText("Save for Something"));

        // 5. Fill details
        await waitFor(() => expect(getByText("GOAL NAME")).toBeTruthy());
        fireEvent.changeText(getByPlaceholderText("e.g., New Laptop"), "MacBook");
        fireEvent.changeText(getByPlaceholderText("e.g., 100000"), "200000");
        fireEvent.changeText(getByPlaceholderText("How much to reserve now?"), "50000");

        // 6. Save Goal
        const createdGoal = {
            id: "goal-1",
            name: "MacBook",
            type: "savings",
            targetAmount: 200000,
            fundedAmount: 50000,
            remainingAmount: 150000,
            progressPercent: 25,
            pacingStatus: "on_track",
            allocationAmount: 50000,
            fundingSourceId: "acc-1",
            fundingSourceType: "account",
            fundingSourceName: "Main Bank",
            status: "active",
            icon: "🎯",
            requiredMonthly: 10000,
            remainingMonths: 15,
        };

        (goalService.createGoal as jest.Mock).mockResolvedValue(createdGoal);
        (goalService.getGoals as jest.Mock).mockResolvedValue([createdGoal]);
        (goalService.getGoalsSummary as jest.Mock).mockResolvedValue({
            totalGoals: 1,
            totalTargetAmount: 200000,
            totalFundedAmount: 50000,
            savingsGoalsCount: 1,
            debtGoalsCount: 0,
            monthlyRequired: 10000,
        });

        fireEvent.press(getByText("Create Goal"));

        // 7. Verify goal appears in list
        await waitFor(() => expect(getByText("MacBook")).toBeTruthy());
        expect(getByText("25% funded")).toBeTruthy();

        // 8. Open Goal Detail
        fireEvent.press(getByText("MacBook"));
        await waitFor(() => expect(getByText("Goal Details")).toBeTruthy());
        expect(getByText("PKR 50,000 reserved")).toBeTruthy();

        // 9. Adjust Allocation
        fireEvent.press(getByText("Adjust"));
        fireEvent.changeText(getByPlaceholderText("Amount to reserve"), "100000");

        const updatedGoal = { ...createdGoal, fundedAmount: 100000, progressPercent: 50, allocationAmount: 100000 };
        (goalService.setAllocation as jest.Mock).mockResolvedValue({});
        (goalService.getGoals as jest.Mock).mockResolvedValue([updatedGoal]);
        (goalService.getGoalById as jest.Mock).mockResolvedValue(updatedGoal);

        fireEvent.press(getByText("Save"));

        // 10. Verify update
        await waitFor(() => expect(getByText("PKR 100,000 reserved")).toBeTruthy());

        // 11. Complete Goal
        (goalService.completeGoal as jest.Mock).mockResolvedValue({});
        const completedGoal = { ...updatedGoal, status: "completed", progressPercent: 100 };
        (goalService.getGoals as jest.Mock).mockResolvedValue([completedGoal]);

        fireEvent.press(getByText("Mark as Completed"));

        // 12. Verify completed status in list
        await waitFor(() => expect(getByText("COMPLETED")).toBeTruthy());
        expect(queryByText("Goal Details")).toBeNull();
    });
});
