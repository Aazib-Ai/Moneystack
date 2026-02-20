import { fireEvent, render, renderHook, waitFor } from "@testing-library/react-native";
import React from "react";

import LoanOverview from "@/components/loans/LoanOverview";
import StrategyToggle from "@/components/loans/StrategyToggle";
import AddLoanSheet from "@/components/loans/AddLoanSheet";
import LoanCard from "@/components/loans/LoanCard";
import LoanDetailSheet from "@/components/loans/LoanDetailSheet";
import PaymentLogSheet from "@/components/loans/PaymentLogSheet";
import { useLoanCalculations } from "@/hooks/useLoanCalculations";
import { LoanPayment, LoanWithSummary, StrategyMode, StrategyPlan } from "@/types/loan";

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
                moneyDial: "#ff00aa",
                inverseText: "#000000",
                loanAccent: "#3366ff",
                loanAccentLight: "#e0e8ff",
                loanWarning: "#ff9900",
                loanInterest: "#ff3366",
                loanPrincipal: "#33cc99",
                loanPayoff: "#00ccff",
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

const mockUseLoans = jest.fn();
const mockUseLoanCalculations = jest.fn();

jest.mock("@/hooks/useLoans", () => ({
    useLoans: () => mockUseLoans(),
}));

jest.mock("@/hooks/useLoanCalculations", () => ({
    useLoanCalculations: (loans: LoanWithSummary[]) => mockUseLoanCalculations(loans),
}));

function makeLoanWithSummary(partial: Partial<LoanWithSummary> & { id: string }): LoanWithSummary {
    const now = Date.now();
    return {
        id: partial.id,
        principal: partial.principal ?? 100000,
        interestRate: partial.interestRate ?? 10,
        termMonths: partial.termMonths ?? 12,
        emi: partial.emi ?? 5000,
        name: partial.name ?? "Sample Loan",
        startDate: partial.startDate ?? now,
        loanType: partial.loanType ?? "personal",
        lender: partial.lender,
        dueDay: partial.dueDay ?? 1,
        paymentFrequency: partial.paymentFrequency ?? "monthly",
        interestMethod: partial.interestMethod ?? "amortizing",
        notes: partial.notes,
        icon: partial.icon ?? "💰",
        createdAt: partial.createdAt ?? now,
        updatedAt: partial.updatedAt ?? now,
        syncStatus: partial.syncStatus ?? "synced",
        lastSyncedAt: partial.lastSyncedAt,
        deletedAt: partial.deletedAt ?? null,
        remainingBalance: partial.remainingBalance ?? 80000,
        totalPaid: partial.totalPaid ?? 20000,
        totalInterestPaid: partial.totalInterestPaid ?? 0,
        totalPrincipalPaid: partial.totalPrincipalPaid ?? 0,
        progressPercent: partial.progressPercent ?? 20,
        nextDueDate: partial.nextDueDate ?? now + 7 * 24 * 60 * 60 * 1000,
        payoffDate: partial.payoffDate ?? now + 12 * 30 * 24 * 60 * 60 * 1000,
        totalInterest: partial.totalInterest ?? 10000,
        paymentsCount: partial.paymentsCount ?? 4,
    };
}

function makeStrategyPlan(partial: Partial<StrategyPlan> & { id: string }): StrategyPlan {
    const now = Date.now();
    return {
        id: partial.id,
        strategyMode: partial.strategyMode ?? "snowball",
        extraMonthly: partial.extraMonthly ?? 0,
        extraYearly: partial.extraYearly ?? 0,
        updatedAt: partial.updatedAt ?? now,
    };
}

describe("LoanOverview and empty state – LOAN-01 and LOAN-05", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("LOAN-01: shows EmptyLoanState and opens AddLoanSheet from CTA", () => {
        mockUseLoans.mockReturnValue({
            loans: [],
            strategyPlan: null,
            isLoading: false,
            createLoan: jest.fn(),
            deleteLoan: jest.fn(),
            logPayment: jest.fn(),
            getPayments: jest.fn(),
            updateStrategy: jest.fn(),
        });

        mockUseLoanCalculations.mockReturnValue({
            portfolioSummary: {
                totalDebt: 0,
                totalMonthlyEMI: 0,
                nextDueAmount: 0,
                nextDueDate: undefined,
                nextDueLoanName: undefined,
                interestThisMonth: 0,
                loansCount: 0,
            },
            getOrderedLoans: jest.fn(),
        });

        const { getByText } = render(<LoanOverview />);

        expect(getByText("Track Your Loans")).toBeTruthy();
        const cta = getByText("Add Your First Loan");
        fireEvent.press(cta);

        expect(getByText("Add Loan")).toBeTruthy();
    });

    it("LOAN-05: renders portfolio summary indicators from calculations hook", () => {
        const loan = makeLoanWithSummary({ id: "loan-portfolio", name: "Car Loan" });

        mockUseLoans.mockReturnValue({
            loans: [loan],
            strategyPlan: makeStrategyPlan({ id: "plan-1", strategyMode: "snowball", extraMonthly: 5000 }),
            isLoading: false,
            createLoan: jest.fn(),
            deleteLoan: jest.fn(),
            logPayment: jest.fn(),
            getPayments: jest.fn(),
            updateStrategy: jest.fn(),
        });

        const now = Date.now();
        mockUseLoanCalculations.mockReturnValue({
            portfolioSummary: {
                totalDebt: 250000,
                totalMonthlyEMI: 15000,
                nextDueAmount: 5000,
                nextDueDate: now + 3 * 24 * 60 * 60 * 1000,
                nextDueLoanName: "Car Loan",
                interestThisMonth: 1200,
                loansCount: 2,
            },
            getOrderedLoans: jest.fn().mockReturnValue([loan]),
        });

        const { getAllByText } = render(<LoanOverview />);

        expect(getAllByText("Total Debt").length).toBeGreaterThan(0);
        expect(getAllByText("PKR 250,000").length).toBeGreaterThan(0);
        expect(getAllByText("Monthly EMI").length).toBeGreaterThan(0);
        expect(getAllByText("PKR 15,000").length).toBeGreaterThan(0);
        expect(getAllByText("Interest/mo").length).toBeGreaterThan(0);
        expect(getAllByText("PKR 1,200").length).toBeGreaterThan(0);
        expect(getAllByText("Loans").length).toBeGreaterThan(0);
        expect(getAllByText("2").length).toBeGreaterThan(0);

        expect(getAllByText(/Next:/).length).toBeGreaterThan(0);
        expect(getAllByText("Car Loan").length).toBeGreaterThan(0);
        expect(getAllByText("PKR 5,000").length).toBeGreaterThan(0);
    });
});

describe("AddLoanSheet – LOAN-02 creation flow", () => {
    it("LOAN-02: creates loan with minimal required fields and calls onSave", async () => {
        const onClose = jest.fn();
        const onSave = jest.fn().mockResolvedValue(undefined);

        const { getByPlaceholderText, getByText } = render(
            <AddLoanSheet visible onClose={onClose} onSave={onSave} />,
        );

        const principalInput = getByPlaceholderText("100,000");
        const rateInput = getByPlaceholderText("12");
        const termInput = getByPlaceholderText("24");

        fireEvent.changeText(principalInput, "500000");
        fireEvent.changeText(rateInput, "10");
        fireEvent.changeText(termInput, "60");

        const saveButton = getByText("Save");
        fireEvent.press(saveButton);

        await waitFor(() => expect(onSave).toHaveBeenCalled());

        const payload = onSave.mock.calls[0][0];
        expect(payload.principal).toBe(500000);
        expect(payload.interestRate).toBe(10);
        expect(payload.termMonths).toBe(60);
        expect(payload.dueDay).toBe(1);
        expect(payload.loanType).toBe("personal");
        expect(payload.name).toContain("Personal");

        await waitFor(() => expect(onClose).toHaveBeenCalled());
    });
});

describe("LoanCard – LOAN-03 data integrity", () => {
    it("LOAN-03: shows remaining balance, EMI, next due date, progress, and APR badge", () => {
        const loan = makeLoanWithSummary({
            id: "loan-card",
            name: "Home Loan",
            remainingBalance: 750000.5,
            emi: 25000,
            progressPercent: 30,
            interestRate: 9.5,
            nextDueDate: new Date("2025-03-15").getTime(),
            lender: "Sample Bank",
            icon: "🏠",
        });

        const { getByText } = render(
            <LoanCard loan={loan} onPress={jest.fn()} isTarget />,
        );

        expect(getByText("Home Loan")).toBeTruthy();
        expect(getByText("Sample Bank")).toBeTruthy();
        expect(getByText("Remaining")).toBeTruthy();
        expect(getByText("PKR 750,001")).toBeTruthy();
        expect(getByText("EMI")).toBeTruthy();
        expect(getByText("PKR 25,000")).toBeTruthy();
        expect(getByText("30% paid")).toBeTruthy();
        expect(getByText(/Due /)).toBeTruthy();
        expect(getByText("9.5% APR")).toBeTruthy();
        expect(getByText("Target Loan")).toBeTruthy();
    });
});

describe("StrategyToggle – LOAN-04 strategy behavior", () => {
    it("LOAN-04: hides toggle when fewer than two active loans", () => {
        const loans: LoanWithSummary[] = [
            makeLoanWithSummary({ id: "single", remainingBalance: 0 }),
        ];
        const plan = makeStrategyPlan({ id: "plan-1", strategyMode: "snowball" });

        const { toJSON } = render(
            <StrategyToggle loans={loans} strategyPlan={plan} onStrategyChange={jest.fn()} />,
        );

        expect(toJSON()).toBeNull();
    });

    it("LOAN-04: renders plan and calls onStrategyChange for snowball/avalanche toggles", () => {
        const loans: LoanWithSummary[] = [
            makeLoanWithSummary({ id: "loan-a", name: "Loan A", remainingBalance: 10000, interestRate: 5 }),
            makeLoanWithSummary({ id: "loan-b", name: "Loan B", remainingBalance: 20000, interestRate: 20 }),
        ];

        const plan: StrategyPlan = {
            id: "plan-1",
            strategyMode: "snowball",
            extraMonthly: 5000,
            extraYearly: 0,
            updatedAt: Date.now(),
        };

        const onStrategyChange = jest.fn();
        const { getAllByText, getByText } = render(
            <StrategyToggle loans={loans} strategyPlan={plan} onStrategyChange={onStrategyChange} />,
        );

        expect(getAllByText(/THIS MONTH'S PLAN/i).length).toBeGreaterThan(0);
        expect(getAllByText(/Snowball/).length).toBeGreaterThan(0);

        fireEvent.press(getByText("Avalanche"));
        expect(onStrategyChange).toHaveBeenCalledWith("avalanche");

        fireEvent.press(getByText("Snowball"));
        expect(onStrategyChange).toHaveBeenCalledWith("snowball");
    });
});

describe("LoanOverview and LoanDetailSheet – LOAN-06, LOAN-07, LOAN-08, LOAN-09", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("LOAN-06: LoanDetailSheet renders header and Log Payment CTA", async () => {
        const loan = makeLoanWithSummary({ id: "loan-detail", name: "Detail Loan" });

        const getPayments = jest.fn().mockResolvedValue([]);

        const { getByText } = render(
            <LoanDetailSheet
                visible
                loan={loan}
                onClose={jest.fn()}
                onLogPayment={jest.fn()}
                onDelete={jest.fn()}
                getPayments={getPayments}
            />,
        );

        await waitFor(() => expect(getPayments).toHaveBeenCalled());

        expect(getByText("Detail Loan")).toBeTruthy();
        expect(getByText("Log Payment")).toBeTruthy();
    });

    it("LOAN-07: PaymentLogSheet logs regular payment via onSave", async () => {
        const loan = makeLoanWithSummary({ id: "loan-log", name: "Log Loan", emi: 10000, remainingBalance: 90000 });
        const onClose = jest.fn();
        const onSave = jest.fn().mockResolvedValue(undefined);

        const { getByText, getByDisplayValue } = render(
            <PaymentLogSheet visible loan={loan} onClose={onClose} onSave={onSave} />,
        );

        expect(getByText("Log Payment")).toBeTruthy();
        expect(getByDisplayValue("10000")).toBeTruthy();

        const saveButton = getByText("Save");
        fireEvent.press(saveButton);

        await waitFor(() => expect(onSave).toHaveBeenCalled());

        const payload = onSave.mock.calls[0][0] as any;
        expect(payload.loanId).toBe("loan-log");
        expect(payload.amount).toBe(10000);
        expect(payload.isExtra).toBe(false);

        await waitFor(() => expect(onClose).toHaveBeenCalled());
    });

    it("LOAN-08: PaymentLogSheet logs extra payment when toggle is enabled", async () => {
        const loan = makeLoanWithSummary({ id: "loan-extra", name: "Extra Loan", emi: 8000 });
        const onClose = jest.fn();
        const onSave = jest.fn().mockResolvedValue(undefined);

        const { getByText, getByTestId } = render(
            <PaymentLogSheet visible loan={loan} onClose={onClose} onSave={onSave} />,
        );

        const toggle = getByTestId("extra-payment-switch");
        fireEvent(toggle, "valueChange", true);

        const saveButton = getByText("Save");
        fireEvent.press(saveButton);

        await waitFor(() => expect(onSave).toHaveBeenCalled());
        const payload = onSave.mock.calls[0][0] as any;
        expect(payload.isExtra).toBe(true);
    });

    it("LOAN-09: delete loan from detail sheet triggers confirmation and callbacks", async () => {
        const now = Date.now();
        const loan = makeLoanWithSummary({
            id: "loan-delete",
            name: "Delete Me",
            principal: 50000,
            remainingBalance: 40000,
            payoffDate: now + 6 * 30 * 24 * 60 * 60 * 1000,
        });

        const onClose = jest.fn();
        const onDelete = jest.fn().mockResolvedValue(undefined);
        const onLogPayment = jest.fn().mockResolvedValue(undefined);
        const getPayments = jest.fn().mockResolvedValue([]);

        const alertSpy = jest.spyOn(require("react-native").Alert, "alert").mockImplementation(
            (_title: string, _message?: string, buttons?: any[]) => {
                const confirm = buttons && buttons.find((b: any) => b.style === "destructive");
                if (confirm && confirm.onPress) {
                    confirm.onPress();
                }
            },
        );

        const { getByTestId } = render(
            <LoanDetailSheet
                visible
                loan={loan}
                onClose={onClose}
                onLogPayment={onLogPayment}
                onDelete={onDelete}
                getPayments={getPayments}
            />,
        );

        const trashIcon = getByTestId("icon-trash-outline");
        fireEvent.press(trashIcon);

        await waitFor(() => expect(onDelete).toHaveBeenCalledWith("loan-delete"));
        expect(onClose).toHaveBeenCalled();

        alertSpy.mockRestore();
    });
});
