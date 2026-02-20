import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import AddGoalSheet from "@/components/goals/AddGoalSheet";
import GoalCard from "@/components/goals/GoalCard";
import GoalDetailSheet from "@/components/goals/GoalDetailSheet";
import GoalOverview from "@/components/goals/GoalOverview";
import PacingChart from "@/components/goals/PacingChart";
import { GoalWithProgress } from "@/types/goal";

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
                errorSurface: "#330000",
                shadow: "#000000",
                tertiary: "#999999",
                activeTab: "#00aa00",
                textOnActiveTab: "#ffffff",
                expense: "#aa0000",
                income: "#00aa00",
                inverseText: "#000000",
                goalAccent: "#3366ff",
                goalAccentLight: "#e0e8ff",
                goalAhead: "#00cc66",
                goalOnTrack: "#0099ff",
                goalBehind: "#ff9900",
                goalCompleted: "#6633ff",
                loanAccent: "#3366ff",
                loanAccentLight: "#e0e8ff",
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
                card: 16,
                input: 12,
                small: 8,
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

    return {
        Box: ViewBase,
        Text: TextBase,
        Input,
        ErrorMessage: ({ message }: any) =>
            message ? <TextBase>{message}</TextBase> : null,
        AuthCard: ViewBase,
        AuthHeader: ({ title, subtitle }: any) => (
            <ViewBase>
                <TextBase>{title}</TextBase>
                <TextBase>{subtitle}</TextBase>
            </ViewBase>
        ),
        IconSymbol: ({ name }: { name: string }) => (
            <TextBase testID={`icon-${name}`}>{name}</TextBase>
        ),
    };
});

const mockUseGoals = jest.fn();
const mockUseAccounts = jest.fn();
const mockUseLoans = jest.fn();

jest.mock("@/hooks/useGoals", () => ({
    useGoals: () => mockUseGoals(),
}));

jest.mock("@/hooks/useAccounts", () => ({
    useAccounts: () => mockUseAccounts(),
}));

jest.mock("@/hooks/useLoans", () => ({
    useLoans: () => mockUseLoans(),
}));

function makeGoal(partial: Partial<GoalWithProgress> & { id: string }): GoalWithProgress {
    const now = Date.now();
    const targetAmount = partial.targetAmount ?? 100000;

    return {
        id: partial.id,
        type: partial.type ?? "savings",
        name: partial.name ?? "Sample Goal",
        targetAmount,
        targetDate: partial.targetDate ?? now + 180 * 24 * 60 * 60 * 1000,
        currency: partial.currency ?? "PKR",
        fundingSourceType: partial.fundingSourceType ?? "account",
        fundingSourceId: partial.fundingSourceId ?? "acc-1",
        status: partial.status ?? "active",
        icon: partial.icon ?? "🎯",
        createdAt: partial.createdAt ?? now,
        updatedAt: partial.updatedAt ?? now,
        syncStatus: partial.syncStatus ?? "synced",
        lastSyncedAt: partial.lastSyncedAt,
        deletedAt: partial.deletedAt ?? null,
        fundedAmount: partial.fundedAmount ?? 0,
        progressPercent: partial.progressPercent ?? 0,
        pacingStatus: partial.pacingStatus ?? "on_track",
        requiredMonthly: partial.requiredMonthly ?? 0,
        remainingAmount: partial.remainingAmount ?? targetAmount,
        remainingMonths: partial.remainingMonths ?? 6,
        fundingSourceName: partial.fundingSourceName ?? "Main Account",
        allocationAmount: partial.allocationAmount,
    };
}

describe("GoalOverview empty state – GOAL-01", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("GOAL-01: shows empty goals state and opens AddGoalSheet from CTA", () => {
        mockUseAccounts.mockReturnValue({
            accounts: [],
        });

        mockUseLoans.mockReturnValue({
            loans: [],
        });

        mockUseGoals.mockReturnValue({
            goals: [],
            summary: null,
            isLoading: false,
            createGoal: jest.fn(),
            updateGoal: jest.fn(),
            deleteGoal: jest.fn(),
            archiveGoal: jest.fn(),
            completeGoal: jest.fn(),
            setAllocation: jest.fn(),
            refresh: jest.fn(),
        });

        const { getByText } = render(<GoalOverview />);

        expect(getByText("Turn Money into Missions")).toBeTruthy();
        const cta = getByText("Create Your First Goal");
        fireEvent.press(cta);

        expect(getByText("New Goal")).toBeTruthy();
    });
});

describe("AddGoalSheet creation flows – GOAL-02 and GOAL-03", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("GOAL-02: creates savings goal linked to an account", async () => {
        const now = Date.now();

        mockUseAccounts.mockReturnValue({
            accounts: [
                {
                    id: "acc-1",
                    name: "Main Account",
                    balance: 50000,
                    currency: "PKR",
                    icon: "🏦",
                    createdAt: now,
                    updatedAt: now,
                    syncStatus: "synced",
                    lastSyncedAt: now,
                    deletedAt: null,
                },
            ],
        });

        mockUseLoans.mockReturnValue({
            loans: [],
        });

        const onClose = jest.fn();
        const onSave = jest.fn().mockResolvedValue(undefined);

        const { getByText, getByPlaceholderText } = render(
            <AddGoalSheet visible onClose={onClose} onSave={onSave} />,
        );

        fireEvent.press(getByText("Save for Something"));

        const nameInput = getByPlaceholderText("e.g., New Laptop");
        const targetInput = getByPlaceholderText("e.g., 100000");
        const allocationInput = getByPlaceholderText("How much to reserve now?");

        fireEvent.changeText(nameInput, "New Laptop");
        fireEvent.changeText(targetInput, "100000");
        fireEvent.changeText(allocationInput, "20000");

        fireEvent.press(getByText("Create Goal"));

        await waitFor(() => {
            expect(onSave).toHaveBeenCalled();
        });

        expect(onSave).toHaveBeenCalledWith(
            expect.objectContaining({
                name: "New Laptop",
                type: "savings",
                targetAmount: 100000,
                fundingSourceType: "account",
                fundingSourceId: "acc-1",
                initialAllocation: 20000,
            }),
        );
    });

    it("AddGoalSheet: disables Create Goal button when name is missing or target is zero", () => {
        mockUseAccounts.mockReturnValue({ accounts: [{ id: "acc-1", name: "Main" }] });
        mockUseLoans.mockReturnValue({ loans: [] });

        const { getByText, getByPlaceholderText } = render(
            <AddGoalSheet visible onClose={jest.fn()} onSave={jest.fn()} />,
        );

        fireEvent.press(getByText("Save for Something"));

        const saveButton = getByText("Create Goal");
        expect(saveButton).toBeDisabled();

        const targetInput = getByPlaceholderText("e.g., 100000");
        fireEvent.changeText(targetInput, "1000");
        expect(saveButton).toBeDisabled();

        const nameInput = getByPlaceholderText("e.g., New Laptop");
        fireEvent.changeText(nameInput, "Valid Name");
        expect(saveButton).toBeEnabled();

        fireEvent.changeText(targetInput, "0");
        expect(saveButton).toBeDisabled();
    });

    it("GOAL-03: creates debt payoff goal linked to a loan", async () => {
        const now = Date.now();

        mockUseAccounts.mockReturnValue({
            accounts: [],
        });

        mockUseLoans.mockReturnValue({
            loans: [
                {
                    id: "loan-1",
                    name: "Car Loan",
                    remainingBalance: 250000,
                    principal: 250000,
                    interestRate: 10,
                    termMonths: 36,
                    emi: 8000,
                    startDate: now,
                    loanType: "personal",
                    lender: "Bank",
                    dueDay: 1,
                    paymentFrequency: "monthly",
                    interestMethod: "amortizing",
                    icon: "💰",
                    createdAt: now,
                    updatedAt: now,
                    syncStatus: "synced",
                    lastSyncedAt: now,
                    deletedAt: null,
                    totalPaid: 0,
                    totalInterestPaid: 0,
                    totalPrincipalPaid: 0,
                    progressPercent: 0,
                    nextDueDate: now + 7 * 24 * 60 * 60 * 1000,
                    payoffDate: now + 36 * 30 * 24 * 60 * 60 * 1000,
                    totalInterest: 0,
                    paymentsCount: 0,
                },
            ],
        });

        const onClose = jest.fn();
        const onSave = jest.fn().mockResolvedValue(undefined);

        const { getByText, getByPlaceholderText } = render(
            <AddGoalSheet visible onClose={onClose} onSave={onSave} />,
        );

        fireEvent.press(getByText("Pay Off Debt"));

        const nameInput = getByPlaceholderText("e.g., Clear Car Loan");
        const targetInput = getByPlaceholderText("e.g., 100000");

        expect((targetInput as any).props.value).toBe("250000");

        fireEvent.changeText(nameInput, "Clear Car Loan");

        fireEvent.press(getByText("Create Goal"));

        await waitFor(() => {
            expect(onSave).toHaveBeenCalled();
        });

        expect(onSave).toHaveBeenCalledWith(
            expect.objectContaining({
                name: "Clear Car Loan",
                type: "debt",
                targetAmount: 250000,
                fundingSourceType: "loan",
                fundingSourceId: "loan-1",
            }),
        );
    });

    it("AddGoalSheet: allows setting and clearing a custom target date", async () => {
        const now = Date.now();

        mockUseAccounts.mockReturnValue({
            accounts: [
                {
                    id: "acc-1",
                    name: "Main Account",
                    balance: 50000,
                    currency: "PKR",
                    icon: "🏦",
                    createdAt: now,
                    updatedAt: now,
                    syncStatus: "synced",
                    lastSyncedAt: now,
                    deletedAt: null,
                },
            ],
        });

        mockUseLoans.mockReturnValue({ loans: [] });

        const { getByText, getByPlaceholderText } = render(
            <AddGoalSheet visible onClose={jest.fn()} onSave={jest.fn().mockResolvedValue(undefined)} />,
        );

        fireEvent.press(getByText("Save for Something"));

        fireEvent.press(
            getByText("Tap to set a deadline (e.g., 2027-06-01)"),
        );

        const dateInput = getByPlaceholderText("YYYY-MM-DD");
        fireEvent.changeText(dateInput, "2099-01-01");
        fireEvent.press(getByText("Set"));

        await waitFor(() => {
            expect(getByText("January 1, 2099")).toBeTruthy();
        });

        fireEvent.press(getByText("January 1, 2099"));
        const dateInputAgain = getByPlaceholderText("YYYY-MM-DD");
        fireEvent.changeText(dateInputAgain, "");
        fireEvent.press(getByText("Set"));

        await waitFor(() => {
            expect(
                getByText("Tap to set a deadline (e.g., 2027-06-01)"),
            ).toBeTruthy();
        });
    });

    it("AddGoalSheet: logs an error when onSave rejects", async () => {
        mockUseAccounts.mockReturnValue({
            accounts: [{ id: "acc-1", name: "Main Account", balance: 50000 }],
        });
        mockUseLoans.mockReturnValue({ loans: [] });

        const onSave = jest.fn().mockRejectedValue(new Error("create-failed"));
        const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

        const { getByText, getByPlaceholderText } = render(
            <AddGoalSheet visible onClose={jest.fn()} onSave={onSave} />,
        );

        fireEvent.press(getByText("Save for Something"));

        fireEvent.changeText(
            getByPlaceholderText("e.g., New Laptop"),
            "New Laptop",
        );
        fireEvent.changeText(
            getByPlaceholderText("e.g., 100000"),
            "50000",
        );

        fireEvent.press(getByText("Create Goal"));

        await waitFor(() => {
            expect(onSave).toHaveBeenCalled();
        });

        expect(consoleSpy).toHaveBeenCalled();
        consoleSpy.mockRestore();
    });
});

describe("GoalOverview list and cards – GOAL-04 and GOAL-05", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("GOAL-04 and GOAL-05: renders summary, sections, cards, and opens detail sheet", () => {
        const savingsGoal = makeGoal({
            id: "goal-s1",
            type: "savings",
            name: "Laptop",
            fundedAmount: 20000,
            targetAmount: 50000,
            progressPercent: 40,
            remainingMonths: 5,
            requiredMonthly: 6000,
            fundingSourceName: "Savings Account",
        });

        const debtGoal = makeGoal({
            id: "goal-d1",
            type: "debt",
            name: "Car Loan",
            fundedAmount: 100000,
            targetAmount: 250000,
            progressPercent: 40,
            remainingMonths: 20,
            requiredMonthly: 8000,
            fundingSourceType: "loan",
            fundingSourceId: "loan-1",
            fundingSourceName: "Car Loan",
        });

        const completedGoal = makeGoal({
            id: "goal-c1",
            name: "Emergency Fund",
            status: "completed",
            fundedAmount: 100000,
            targetAmount: 100000,
            progressPercent: 100,
            remainingAmount: 0,
            remainingMonths: 0,
        });

        mockUseGoals.mockReturnValue({
            goals: [savingsGoal, debtGoal, completedGoal],
            summary: {
                totalGoals: 2,
                totalTargetAmount: 50000 + 250000,
                totalFundedAmount: 20000 + 100000,
                savingsGoalsCount: 1,
                debtGoalsCount: 1,
                monthlyRequired: 6000 + 8000,
            },
            isLoading: false,
            createGoal: jest.fn(),
            updateGoal: jest.fn(),
            deleteGoal: jest.fn(),
            archiveGoal: jest.fn(),
            completeGoal: jest.fn(),
            setAllocation: jest.fn(),
            refresh: jest.fn(),
        });

        const { getByText, getAllByText } = render(<GoalOverview />);

        expect(getByText("This Month")).toBeTruthy();
        expect(getByText(/needed across 2 goals/)).toBeTruthy();

        expect(getByText("SAVINGS GOALS")).toBeTruthy();
        expect(getByText("DEBT PAYOFF GOALS")).toBeTruthy();
        expect(getByText("COMPLETED")).toBeTruthy();

        expect(getByText("Laptop")).toBeTruthy();
        expect(getAllByText("Car Loan")[0]).toBeTruthy();
        expect(getByText("Emergency Fund")).toBeTruthy();

        expect(getAllByText("40% funded")[0]).toBeTruthy();

        fireEvent.press(getByText("Laptop"));

        expect(getByText("Goal Details")).toBeTruthy();
        expect(getByText("PACING CHART")).toBeTruthy();
    });

    it("GoalOverview: Add button opens AddGoalSheet when goals exist", () => {
        const goal = makeGoal({
            id: "goal-existing",
            name: "Existing Goal",
        });

        mockUseGoals.mockReturnValue({
            goals: [goal],
            summary: {
                totalGoals: 1,
                totalTargetAmount: goal.targetAmount,
                totalFundedAmount: goal.fundedAmount,
                savingsGoalsCount: 1,
                debtGoalsCount: 0,
                monthlyRequired: goal.requiredMonthly,
            },
            isLoading: false,
            createGoal: jest.fn(),
            updateGoal: jest.fn(),
            deleteGoal: jest.fn(),
            archiveGoal: jest.fn(),
            completeGoal: jest.fn(),
            setAllocation: jest.fn(),
            refresh: jest.fn(),
        });

        mockUseAccounts.mockReturnValue({
            accounts: [{ id: "acc-1", name: "Main", balance: 100000 }],
        });
        mockUseLoans.mockReturnValue({ loans: [] });

        const { getByTestId, getByText } = render(<GoalOverview />);

        fireEvent.press(getByTestId("add-goal-button"));

        expect(getByText("New Goal")).toBeTruthy();
    });
});

describe("GoalDetailSheet actions and allocation – GOAL-05, GOAL-06, GOAL-07", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("GOAL-05 and GOAL-07: shows detail info and triggers complete/archive/delete actions", async () => {
        const goal = makeGoal({
            id: "goal-detail-1",
            name: "Vacation",
            type: "savings",
            fundedAmount: 20000,
            targetAmount: 60000,
            progressPercent: 33,
            requiredMonthly: 5000,
            remainingAmount: 40000,
            remainingMonths: 8,
            pacingStatus: "behind",
            fundingSourceName: "Savings Account",
        });

        const onClose = jest.fn();
        const onUpdate = jest.fn().mockResolvedValue(undefined);
        const onDelete = jest.fn().mockResolvedValue(undefined);
        const onComplete = jest.fn().mockResolvedValue(undefined);
        const onArchive = jest.fn().mockResolvedValue(undefined);

        const { Alert } = require("react-native");
        const alertSpy = jest
            .spyOn(Alert, "alert")
            .mockImplementation(
                ((_title: string, _message?: string, buttons?: any[]) => {
                    const confirm =
                        buttons && buttons.find((b) => b.style === "destructive");
                    if (confirm && confirm.onPress) {
                        confirm.onPress();
                    }
                }) as any,
            );

        const { getByText } = render(
            <GoalDetailSheet
                visible
                goal={goal}
                onClose={onClose}
                onUpdate={onUpdate}
                onDelete={onDelete}
                onComplete={onComplete}
                onArchive={onArchive}
                onSetAllocation={jest.fn()}
            />,
        );

        expect(getByText("Goal Details")).toBeTruthy();
        expect(getByText("PACING CHART")).toBeTruthy();
        expect(getByText("NEXT ACTION")).toBeTruthy();

        fireEvent.press(getByText("Mark as Completed"));

        await waitFor(() => {
            expect(onComplete).toHaveBeenCalledWith("goal-detail-1");
        });
        expect(onClose).toHaveBeenCalled();

        fireEvent.press(getByText("Archive Goal"));

        await waitFor(() => {
            expect(onArchive).toHaveBeenCalledWith("goal-detail-1");
        });

        fireEvent.press(getByText("Delete Goal"));

        await waitFor(() => {
            expect(onDelete).toHaveBeenCalledWith("goal-detail-1");
        });

        alertSpy.mockRestore();
    });

    it("GOAL-06: allows adjusting allocation for savings goals", async () => {
        const goal = makeGoal({
            id: "goal-allocation-1",
            type: "savings",
            name: "Emergency Fund",
            allocationAmount: 10000,
            fundingSourceId: "acc-1",
            fundingSourceName: "Emergency Account",
        });

        const onClose = jest.fn();
        const onUpdate = jest.fn().mockResolvedValue(undefined);
        const onDelete = jest.fn().mockResolvedValue(undefined);
        const onComplete = jest.fn().mockResolvedValue(undefined);
        const onArchive = jest.fn().mockResolvedValue(undefined);
        const onSetAllocation = jest.fn().mockResolvedValue(undefined);

        const { getByText, getByPlaceholderText, queryByPlaceholderText } = render(
            <GoalDetailSheet
                visible
                goal={goal}
                onClose={onClose}
                onUpdate={onUpdate}
                onDelete={onDelete}
                onComplete={onComplete}
                onArchive={onArchive}
                onSetAllocation={onSetAllocation}
            />,
        );

        fireEvent.press(getByText("Adjust"));

        const allocInput = getByPlaceholderText("Amount to reserve");
        fireEvent.changeText(allocInput, "25000");

        fireEvent.press(getByText("Save"));

        await waitFor(() => {
            expect(onSetAllocation).toHaveBeenCalledWith(
                "goal-allocation-1",
                "acc-1",
                25000,
            );
        });

        expect(queryByPlaceholderText("Amount to reserve")).toBeNull();
    });

    it("GOAL-06 edge: savings goals without allocation start at 0 and can set first allocation", async () => {
        const goal = makeGoal({
            id: "goal-noalloc-1",
            type: "savings",
            name: "Starter Fund",
            allocationAmount: undefined,
            fundingSourceId: "acc-1",
            fundingSourceName: "Emergency Account",
        });

        const onClose = jest.fn();
        const onUpdate = jest.fn().mockResolvedValue(undefined);
        const onDelete = jest.fn().mockResolvedValue(undefined);
        const onComplete = jest.fn().mockResolvedValue(undefined);
        const onArchive = jest.fn().mockResolvedValue(undefined);
        const onSetAllocation = jest.fn().mockResolvedValue(undefined);

        const { getByText, getByPlaceholderText, queryByPlaceholderText } = render(
            <GoalDetailSheet
                visible
                goal={goal}
                onClose={onClose}
                onUpdate={onUpdate}
                onDelete={onDelete}
                onComplete={onComplete}
                onArchive={onArchive}
                onSetAllocation={onSetAllocation}
            />,
        );

        expect(getByText("PKR 0 reserved")).toBeTruthy();

        fireEvent.press(getByText("Adjust"));

        const allocInput = getByPlaceholderText("Amount to reserve");
        expect((allocInput as any).props.value).toBe("0");

        fireEvent.changeText(allocInput, "15000");

        fireEvent.press(getByText("Save"));

        await waitFor(() => {
            expect(onSetAllocation).toHaveBeenCalledWith(
                "goal-noalloc-1",
                "acc-1",
                15000,
            );
        });

        expect(queryByPlaceholderText("Amount to reserve")).toBeNull();
    });

    it("GOAL-07: completed goals show win message and completed badge", () => {
        const goal = makeGoal({
            id: "goal-complete-1",
            name: "Phone Upgrade",
            status: "completed",
            fundedAmount: 80000,
            targetAmount: 80000,
            progressPercent: 100,
            remainingAmount: 0,
            remainingMonths: 0,
        });

        const { getByText } = render(
            <GoalDetailSheet
                visible
                goal={goal}
                onClose={jest.fn()}
                onUpdate={jest.fn()}
                onDelete={jest.fn()}
                onComplete={jest.fn()}
                onArchive={jest.fn()}
                onSetAllocation={jest.fn()}
            />,
        );

        expect(getByText("🎉 Goal Completed!")).toBeTruthy();

        const { getByText: getByTextCard } = render(
            <GoalCard goal={goal} onPress={jest.fn()} />,
        );

        expect(getByTextCard("✓ Done")).toBeTruthy();
    });

    it("GOAL-05 status edge: shows on_track and ahead status messages", () => {
        const onTrackGoal = makeGoal({
            id: "goal-ontrack",
            pacingStatus: "on_track",
        });

        const { getByText: getByTextTrack } = render(
            <GoalDetailSheet visible goal={onTrackGoal} onClose={jest.fn()} onUpdate={jest.fn()} onDelete={jest.fn()} onComplete={jest.fn()} onArchive={jest.fn()} />
        );
        expect(getByTextTrack("✅ Right on track. Stay consistent.")).toBeTruthy();

        const aheadGoal = makeGoal({
            id: "goal-ahead",
            pacingStatus: "ahead",
        });
        const { getByText: getByTextAhead } = render(
            <GoalDetailSheet visible goal={aheadGoal} onClose={jest.fn()} onUpdate={jest.fn()} onDelete={jest.fn()} onComplete={jest.fn()} onArchive={jest.fn()} />
        );
        expect(getByTextAhead("🚀 You're ahead of schedule! Keep it up.")).toBeTruthy();
    });

    it("GoalDetailSheet: allows cancelling allocation adjustment", () => {
        const goal = makeGoal({
            id: "goal-cancel-alloc",
            type: "savings",
            allocationAmount: 1000,
        });

        const { getByText, getByPlaceholderText, queryByPlaceholderText } = render(
            <GoalDetailSheet
                visible
                goal={goal}
                onClose={jest.fn()}
                onUpdate={jest.fn()}
                onDelete={jest.fn()}
                onComplete={jest.fn()}
                onArchive={jest.fn()}
                onSetAllocation={jest.fn()}
            />,
        );

        fireEvent.press(getByText("Adjust"));
        expect(getByPlaceholderText("Amount to reserve")).toBeTruthy();

        fireEvent.press(getByText("Cancel"));
        expect(queryByPlaceholderText("Amount to reserve")).toBeNull();
    });
});

describe("GoalCard and PacingChart edge cases", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("GoalCard: shows Ahead status and 1 month left timeline hint", () => {
        const now = Date.now();
        const goal = makeGoal({
            id: "goal-ahead-card",
            pacingStatus: "ahead",
            remainingMonths: 1,
            targetDate: now + 30 * 24 * 60 * 60 * 1000,
        });

        const { getByText } = render(
            <GoalCard goal={goal} onPress={jest.fn()} />,
        );

        expect(getByText("Ahead")).toBeTruthy();
        expect(getByText("1 month left")).toBeTruthy();
    });

    it("GoalCard: shows Behind status label", () => {
        const now = Date.now();
        const goal = makeGoal({
            id: "goal-behind-card",
            pacingStatus: "behind",
            remainingMonths: 3,
            targetDate: now + 90 * 24 * 60 * 60 * 1000,
        });

        const { getByText } = render(
            <GoalCard goal={goal} onPress={jest.fn()} />,
        );

        expect(getByText("Behind")).toBeTruthy();
    });

    it("PacingChart: shows placeholder when target range is invalid", () => {
        const now = Date.now();
        const goal = makeGoal({
            id: "goal-chart-invalid",
            createdAt: now,
            targetDate: now,
        });

        const { getByText } = render(<PacingChart goal={goal} />);

        expect(
            getByText("Set a target date to see your pacing chart."),
        ).toBeTruthy();
    });
});

