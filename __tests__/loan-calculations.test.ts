import {
    calculateEMI,
    calculateExtraPaymentImpact,
    calculatePortfolioSummary,
    computeLoanSummary,
    generateSchedule,
    generateStrategyPlan,
    getAvalancheOrder,
    getSnowballOrder,
    getStrategyOrder,
} from "@/services/loanCalculations";
import {
    AmortizationRow,
    Loan,
    LoanPayment,
    LoanWithSummary,
} from "@/types/loan";

function makeLoan(partial: Partial<Loan> & { id: string }): Loan {
    const now = Date.now();
    return {
        id: partial.id,
        principal: partial.principal ?? 100000,
        interestRate: partial.interestRate ?? 12,
        termMonths: partial.termMonths ?? 12,
        emi: partial.emi ?? calculateEMI(partial.principal ?? 100000, partial.interestRate ?? 12, partial.termMonths ?? 12),
        name: partial.name ?? "Test Loan",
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
    };
}

function makePayment(partial: Partial<LoanPayment> & { id: string; loanId: string }): LoanPayment {
    const now = Date.now();
    return {
        id: partial.id,
        loanId: partial.loanId,
        amount: partial.amount ?? 0,
        date: partial.date ?? now,
        principalPortion: partial.principalPortion,
        interestPortion: partial.interestPortion,
        feePortion: partial.feePortion,
        isExtra: partial.isExtra ?? false,
        note: partial.note,
        createdAt: partial.createdAt ?? now,
        updatedAt: partial.updatedAt ?? now,
        syncStatus: partial.syncStatus ?? "synced",
        lastSyncedAt: partial.lastSyncedAt,
        deletedAt: partial.deletedAt ?? null,
    };
}

function asSummary(loan: Loan, payments: LoanPayment[]): LoanWithSummary {
    return computeLoanSummary(loan, payments);
}

describe("Loan Calculations – core engine coverage", () => {
    it("calculateEMI handles zero principal and term safely", () => {
        expect(calculateEMI(0, 10, 12)).toBe(0);
        expect(calculateEMI(100000, 10, 0)).toBe(0);
    });

    it("calculateEMI handles 0% APR as straight-line payments", () => {
        const emi = calculateEMI(1200, 0, 12);
        expect(emi).toBeCloseTo(100, 2);
    });

    it("generateSchedule produces amortization rows and respects overpayment on last installment", () => {
        const loan = makeLoan({ id: "loan-1", principal: 1000, interestRate: 12, termMonths: 3 });
        const payments: LoanPayment[] = [];

        const schedule = generateSchedule(loan, payments);

        expect(schedule.length).toBeGreaterThan(0);
        schedule.forEach((row: AmortizationRow, index: number) => {
            expect(row.beginningBalance).toBeGreaterThanOrEqual(0);
            expect(row.endingBalance).toBeGreaterThanOrEqual(0);
            if (index === schedule.length - 1) {
                expect(row.endingBalance).toBeLessThanOrEqual(0.01);
            }
        });
    });

    it("generateSchedule incorporates actual payments and marks extra payments", () => {
        const loan = makeLoan({ id: "loan-2", principal: 10000, interestRate: 10, termMonths: 12 });
        const firstPayment = makePayment({
            id: "p1",
            loanId: loan.id,
            amount: loan.emi * 2,
            isExtra: true,
            date: new Date(loan.startDate).setMonth(new Date(loan.startDate).getMonth() + 1),
        });

        const schedule = generateSchedule(loan, [firstPayment]);

        const firstRow = schedule[0];
        expect(firstRow.payment).toBeCloseTo(loan.emi * 2, 2);
        expect(firstRow.isPaid).toBe(true);
        expect(firstRow.isExtra).toBe(true);
    });

    it("calculateExtraPaymentImpact reduces payoff time and interest with extras", () => {
        const loan = makeLoan({ id: "loan-3", principal: 500000, interestRate: 12, termMonths: 60 });

        const result = calculateExtraPaymentImpact(loan, [], 2000, 0, 50000);

        expect(result.interestSaved).toBeGreaterThan(0);
        expect(result.timeSavedMonths).toBeGreaterThan(0);
        expect(result.newPayoffDate).toBeLessThanOrEqual(result.originalPayoffDate);
    });

    it("getSnowballOrder and getAvalancheOrder sort correctly", () => {
        const base = makeLoan({ id: "base", principal: 10000, interestRate: 10 });
        const loans: LoanWithSummary[] = [
            { ...base, id: "l1", name: "Small Balance", remainingBalance: 1000, interestRate: 5, paymentsCount: 0, totalPaid: 0, totalInterestPaid: 0, totalPrincipalPaid: 0, progressPercent: 0, payoffDate: base.startDate, totalInterest: 0, nextDueDate: undefined },
            { ...base, id: "l2", name: "Medium Balance", remainingBalance: 5000, interestRate: 20, paymentsCount: 0, totalPaid: 0, totalInterestPaid: 0, totalPrincipalPaid: 0, progressPercent: 0, payoffDate: base.startDate, totalInterest: 0, nextDueDate: undefined },
            { ...base, id: "l3", name: "Large Balance", remainingBalance: 20000, interestRate: 8, paymentsCount: 0, totalPaid: 0, totalInterestPaid: 0, totalPrincipalPaid: 0, progressPercent: 0, payoffDate: base.startDate, totalInterest: 0, nextDueDate: undefined },
        ];

        const snowball = getSnowballOrder(loans);
        expect(snowball.map(l => l.id)).toEqual(["l1", "l2", "l3"]);

        const avalanche = getAvalancheOrder(loans);
        expect(avalanche.map(l => l.id)).toEqual(["l2", "l3", "l1"]);

        const byStrategySnowball = getStrategyOrder(loans, "snowball");
        const byStrategyAvalanche = getStrategyOrder(loans, "avalanche");
        expect(byStrategySnowball[0].id).toBe("l1");
        expect(byStrategyAvalanche[0].id).toBe("l2");
    });

    it("generateStrategyPlan handles empty and active portfolios", () => {
        const emptyPlan = generateStrategyPlan([], "snowball", 1000);
        expect(emptyPlan.targetLoan).toBeNull();
        expect(emptyPlan.monthlyPlan).toHaveLength(0);

        const base = makeLoan({ id: "loan-strategy", principal: 100000, interestRate: 10, termMonths: 24 });
        const loans: LoanWithSummary[] = [
            { ...base, id: "s1", name: "Small", remainingBalance: 10000, paymentsCount: 0, totalPaid: 0, totalInterestPaid: 0, totalPrincipalPaid: 0, progressPercent: 0, payoffDate: base.startDate, totalInterest: 0, nextDueDate: base.startDate },
            { ...base, id: "s2", name: "Large", remainingBalance: 90000, paymentsCount: 0, totalPaid: 0, totalInterestPaid: 0, totalPrincipalPaid: 0, progressPercent: 0, payoffDate: base.startDate, totalInterest: 0, nextDueDate: base.startDate },
        ];

        const plan = generateStrategyPlan(loans, "snowball", 5000);
        expect(plan.targetLoan).not.toBeNull();
        expect(plan.monthlyPlan).toHaveLength(2);
        const targetEntry = plan.monthlyPlan.find(p => p.isTarget);
        expect(targetEntry).toBeDefined();
        if (targetEntry) {
            expect(targetEntry.payment).toBe(loans.find(l => l.id === targetEntry.loanId)!.emi + 5000);
        }
        expect(plan.reason).toContain("Smallest balance");
    });

    it("calculatePortfolioSummary returns zeros when there are no active loans", () => {
        const summary = calculatePortfolioSummary([]);
        expect(summary.totalDebt).toBe(0);
        expect(summary.totalMonthlyEMI).toBe(0);
        expect(summary.loansCount).toBe(0);
        expect(summary.nextDueAmount).toBe(0);
    });

    it("calculatePortfolioSummary aggregates active loans and picks next due loan", () => {
        const now = Date.now();
        const base = makeLoan({ id: "loan-base", principal: 100000, interestRate: 10, termMonths: 12, startDate: now });
        const loans: LoanWithSummary[] = [
            { ...base, id: "a1", name: "Loan A", remainingBalance: 50000, emi: 5000, paymentsCount: 0, totalPaid: 0, totalInterestPaid: 0, totalPrincipalPaid: 0, progressPercent: 0, payoffDate: now, totalInterest: 0, nextDueDate: now + 10 * 24 * 60 * 60 * 1000 },
            { ...base, id: "a2", name: "Loan B", remainingBalance: 25000, emi: 2500, paymentsCount: 0, totalPaid: 0, totalInterestPaid: 0, totalPrincipalPaid: 0, progressPercent: 0, payoffDate: now, totalInterest: 0, nextDueDate: now + 5 * 24 * 60 * 60 * 1000 },
        ];

        const summary = calculatePortfolioSummary(loans);

        expect(summary.totalDebt).toBeCloseTo(75000, 2);
        expect(summary.totalMonthlyEMI).toBeCloseTo(7500, 2);
        expect(summary.loansCount).toBe(2);
        expect(summary.nextDueLoanName).toBe("Loan B");
        expect(summary.nextDueAmount).toBeCloseTo(2500, 2);
    });

    it("computeLoanSummary derives remaining balance, totals, and payoff/next due dates", () => {
        const startDate = new Date("2025-01-01").getTime();
        const loan = makeLoan({
            id: "summary-loan",
            principal: 100000,
            interestRate: 12,
            termMonths: 12,
            startDate,
        });

        const payment1 = makePayment({
            id: "p1",
            loanId: loan.id,
            amount: loan.emi,
            principalPortion: loan.emi - (loan.principal * (loan.interestRate / 100 / 12)),
            interestPortion: loan.principal * (loan.interestRate / 100 / 12),
            date: new Date("2025-02-01").getTime(),
        });

        const summary = asSummary(loan, [payment1]);

        expect(summary.remainingBalance).toBeLessThan(loan.principal);
        expect(summary.totalPaid).toBeCloseTo(payment1.amount, 2);
        expect(summary.totalInterestPaid).toBeCloseTo(payment1.interestPortion ?? 0, 2);
        expect(summary.totalPrincipalPaid).toBeCloseTo(payment1.principalPortion ?? 0, 2);
        expect(summary.payoffDate).toBeGreaterThanOrEqual(startDate);
    });
});
