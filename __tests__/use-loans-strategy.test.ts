import { renderHook, waitFor } from "@testing-library/react-native";
import { useLoans } from "@/hooks/useLoans";
import { database } from "@/services/database";
import { loanService } from "@/services/loanService";

jest.mock("@/services/database", () => ({
    database: {
        waitForReady: jest.fn(),
    },
}));

jest.mock("@/services/loanService", () => ({
    loanService: {
        getLoans: jest.fn(),
        getStrategyPlan: jest.fn(),
        saveStrategyPlan: jest.fn(),
        createLoan: jest.fn(),
        updateLoan: jest.fn(),
        deleteLoan: jest.fn(),
        logPayment: jest.fn(),
        getPayments: jest.fn(),
    },
}));

jest.mock("@/services/syncManager", () => ({
    syncManager: {
        addListener: jest.fn(() => () => {}),
    },
}));

describe("useLoans – LOAN-10 strategy plan persistence", () => {
    it("LOAN-10: updateStrategy persists settings via loanService and reloads loans", async () => {
        (database.waitForReady as jest.Mock).mockResolvedValue(undefined);
        (loanService.getLoans as jest.Mock).mockResolvedValue([]);
        (loanService.getStrategyPlan as jest.Mock).mockResolvedValue({
            id: "plan-existing",
            strategyMode: "snowball",
            extraMonthly: 0,
            extraYearly: 0,
            updatedAt: Date.now(),
        });
        (loanService.saveStrategyPlan as jest.Mock).mockResolvedValue(undefined);

        const { result } = renderHook(() => useLoans());

        await waitFor(() => expect(database.waitForReady).toHaveBeenCalled());
        await waitFor(() => expect(loanService.getLoans).toHaveBeenCalled());
        await waitFor(() => expect(loanService.getStrategyPlan).toHaveBeenCalled());

        await waitFor(async () => {
            await result.current.updateStrategy({
                strategyMode: "avalanche",
                extraMonthly: 5000,
            });
        });

        expect(loanService.saveStrategyPlan).toHaveBeenCalledWith({
            strategyMode: "avalanche",
            extraMonthly: 5000,
        });
        expect(loanService.getLoans).toHaveBeenCalledTimes(2);
    });
});
