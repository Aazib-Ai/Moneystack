import { Bill, BudgetConfig, BudgetPeriod, CategoryBudgetSetting } from '@/types/budget';
import { Category } from '@/types/category';
import { Transaction } from '@/types/transaction';
import { calculateCategoryState, calculatePeriodSnapshot, computeCategoryEffectiveBudget } from '@/utils/budget/targetCalculations';
import { generateBillForGoal, generateBillForLoan, resolveSystemCategories } from '@/utils/budget/billSyncLogic';

describe('Budget target calculations', () => {
    const baseConfig: BudgetConfig = {
        id: 'config-1',
        defaultPeriodType: 'monthly',
        periodStartDay: 1,
        needTargetPercent: 50,
        wantTargetPercent: 30,
        excludeTargetPercent: 20,
        currency: 'PKR',
        createdAt: 0,
        updatedAt: 0,
        syncStatus: 'pending',
    };

    const period: BudgetPeriod = {
        id: 'period-1',
        startDate: new Date(2025, 0, 1).getTime(),
        endDate: new Date(2025, 0, 31, 23, 59, 59, 999).getTime(),
        type: 'monthly',
        displayLabel: 'Jan 2025',
        createdAt: 0,
        updatedAt: 0,
        syncStatus: 'pending',
    };

    const categories: Category[] = [
        {
            id: 'need-cat',
            name: 'Rent',
            type: 'expense',
            icon: '🏠',
            color: 'categoryBlue',
            budgetRule: 'need',
            isMoneyDial: false,
            isVisible: true,
            isDefault: false,
            sortOrder: 1,
            createdAt: 0,
            updatedAt: 0,
            syncStatus: 'pending',
        },
        {
            id: 'want-cat',
            name: 'Dining Out',
            type: 'expense',
            icon: '🍔',
            color: 'categoryPink',
            budgetRule: 'want',
            isMoneyDial: false,
            isVisible: true,
            isDefault: false,
            sortOrder: 2,
            createdAt: 0,
            updatedAt: 0,
            syncStatus: 'pending',
        },
        {
            id: 'exclude-cat',
            name: 'Investing',
            type: 'expense',
            icon: '📈',
            color: 'categoryGreen',
            budgetRule: 'exclude',
            isMoneyDial: false,
            isVisible: true,
            isDefault: false,
            sortOrder: 3,
            createdAt: 0,
            updatedAt: 0,
            syncStatus: 'pending',
        },
    ];

    const mkTx = (overrides: Partial<Transaction>): Transaction => ({
        id: 'tx-1',
        convexId: undefined,
        userId: 'user-1',
        type: 'expense',
        amount: 0,
        currency: 'PKR',
        accountId: 'acc-1',
        categoryId: 'need-cat',
        note: null,
        date: period.startDate,
        isMoneyDial: false,
        createdAt: 0,
        updatedAt: 0,
        syncStatus: 'pending',
        deletedAt: null,
        ...overrides,
    });

    it('calculates period snapshot using only transactions inside the period', () => {
        const transactions: Transaction[] = [
            mkTx({ id: 'inc-1', type: 'income', amount: 100000, categoryId: 'need-cat', date: period.startDate + 1000 }),
            mkTx({ id: 'need-1', type: 'expense', amount: 30000, categoryId: 'need-cat', date: period.startDate + 2000 }),
            mkTx({ id: 'want-1', type: 'expense', amount: 20000, categoryId: 'want-cat', date: period.startDate + 3000 }),
            mkTx({ id: 'exclude-1', type: 'expense', amount: 10000, categoryId: 'exclude-cat', date: period.startDate + 4000 }),
            mkTx({ id: 'old-income', type: 'income', amount: 999999, date: period.startDate - 5 * 24 * 60 * 60 * 1000 }),
            mkTx({ id: 'future-expense', type: 'expense', amount: 999999, date: period.endDate + 5 * 24 * 60 * 60 * 1000 }),
        ];

        const snapshot = calculatePeriodSnapshot(baseConfig, period, transactions, categories);

        expect(snapshot.totalIncome).toBe(100000);
        expect(snapshot.totalBudgetedNeeds).toBeCloseTo(50000);
        expect(snapshot.totalBudgetedWants).toBeCloseTo(30000);
        expect(snapshot.totalBudgetedExclude).toBeCloseTo(20000);
        expect(snapshot.totalActualNeeds).toBe(30000);
        expect(snapshot.totalActualWants).toBe(20000);
        expect(snapshot.totalActualExclude).toBe(10000);
    });

    it('prefers manual income override over computed income', () => {
        const transactions: Transaction[] = [
            mkTx({ id: 'inc-1', type: 'income', amount: 50000 }),
        ];

        const manualPeriod: BudgetPeriod = {
            ...period,
            manualIncomeOverride: 80000,
        };

        const snapshot = calculatePeriodSnapshot(baseConfig, manualPeriod, transactions, categories);
        expect(snapshot.totalIncome).toBe(80000);
        expect(snapshot.totalBudgetedNeeds).toBe(40000);
    });

    it('computes category effective budget for all modes and rollover', () => {
        const baseSetting: CategoryBudgetSetting = {
            id: 'setting-1',
            categoryId: 'need-cat',
            mode: 'fixed',
            fixedAmount: 10000,
            percentOfIncome: 10,
            includeBillsInBudget: true,
            rolloverEnabled: false,
            priority: 'normal',
            createdAt: 0,
            updatedAt: 0,
            syncStatus: 'pending',
        };

        const bills: Bill[] = [
            {
                id: 'bill-1',
                categoryId: 'need-cat',
                name: 'Rent',
                amount: 30000,
                recurrence: 'monthly',
                periodAnchorDate: period.startDate,
                isSystemLocked: false,
                isActive: true,
                createdAt: 0,
                updatedAt: 0,
                syncStatus: 'pending',
            },
        ];

        expect(computeCategoryEffectiveBudget({ ...baseSetting, mode: 'fixed' }, 100000, bills, 0)).toBe(10000);
        expect(computeCategoryEffectiveBudget({ ...baseSetting, mode: 'percent_of_income' }, 100000, bills, 0)).toBe(10000);
        expect(computeCategoryEffectiveBudget({ ...baseSetting, mode: 'bill_based', fixedAmount: undefined }, 100000, bills, 0)).toBe(30000);
        expect(computeCategoryEffectiveBudget({ ...baseSetting, mode: 'bill_based', fixedAmount: 5000 }, 100000, bills, 0)).toBe(35000);
        expect(computeCategoryEffectiveBudget({ ...baseSetting, mode: 'off' }, 100000, bills, 0)).toBe(0);
        expect(computeCategoryEffectiveBudget({ ...baseSetting, mode: 'fixed', rolloverEnabled: true }, 100000, bills, 2000)).toBe(12000);
    });

    it('computes category state and status based on spend and effective budget', () => {
        const setting: CategoryBudgetSetting = {
            id: 'setting-1',
            categoryId: 'need-cat',
            mode: 'fixed',
            fixedAmount: 10000,
            percentOfIncome: undefined,
            includeBillsInBudget: true,
            rolloverEnabled: true,
            priority: 'normal',
            createdAt: 0,
            updatedAt: 0,
            syncStatus: 'pending',
        };

        const transactions: Transaction[] = [
            mkTx({ id: 'tx-under', amount: 5000 }),
            mkTx({ id: 'tx-approach', amount: 4000 }),
        ];

        const stateUnder = calculateCategoryState(period, setting, 100000, [], [transactions[0]], 1000);
        expect(stateUnder.effectiveBudget).toBe(11000);
        expect(stateUnder.actualSpend).toBe(5000);
        expect(stateUnder.status).toBe('under');

        const stateApproaching = calculateCategoryState(period, setting, 100000, [], transactions, 1000);
        expect(stateApproaching.actualSpend).toBe(9000);
        expect(stateApproaching.effectiveBudget).toBe(11000);
        expect(stateApproaching.status).toBe('approaching');

        const stateOver = calculateCategoryState(period, setting, 100000, [], [mkTx({ amount: 20000 })], 0);
        expect(stateOver.status).toBe('over');

        const offSetting: CategoryBudgetSetting = { ...setting, mode: 'off' };
        const offState = calculateCategoryState(period, offSetting, 100000, [], [mkTx({ amount: 50000 })], 0);
        expect(offState.status).toBe('under');
    });
});

describe('Bill sync helper logic', () => {
    it('generates a locked bill for loan EMI, respecting due day and existing anchor date', () => {
        const loan: any = {
            id: 'loan-1',
            name: 'Car Loan',
            emi: 15000,
            paymentFrequency: 'monthly',
            dueDay: 15,
        };

        const existingBill: Bill = {
            id: 'bill-1',
            categoryId: 'debt-cat',
            name: 'Old EMI',
            amount: 12000,
            recurrence: 'monthly',
            periodAnchorDate: 1234567890,
            isSystemLocked: true,
            isActive: true,
            createdAt: 0,
            updatedAt: 0,
            syncStatus: 'pending',
        };

        const result = generateBillForLoan(loan, 'debt-cat', existingBill);
        expect(result.categoryId).toBe('debt-cat');
        expect(result.amount).toBe(15000);
        expect(result.recurrence).toBe('monthly');
        expect(result.isSystemLocked).toBe(true);
        expect(result.linkedLoanId).toBe('loan-1');
        expect(result.periodAnchorDate).toBe(existingBill.periodAnchorDate);
    });

    it('generates a locked bill for goal contribution with active status', () => {
        const goal: any = {
            id: 'goal-1',
            name: 'Emergency Fund',
            status: 'active',
        };

        const result = generateBillForGoal(goal, 'savings-cat', 5000);
        expect(result.categoryId).toBe('savings-cat');
        expect(result.amount).toBe(5000);
        expect(result.recurrence).toBe('monthly');
        expect(result.isSystemLocked).toBe(true);
        expect(result.linkedGoalId).toBe('goal-1');
        expect(result.isActive).toBe(true);

        const inactiveGoal: any = { ...goal, status: 'completed' };
        const inactiveResult = generateBillForGoal(inactiveGoal, 'savings-cat', 5000);
        expect(inactiveResult.isActive).toBe(false);
    });

    it('resolves system categories for debt and savings', () => {
        const cats: Category[] = [
            {
                id: '1',
                name: 'Food',
                type: 'expense',
                icon: '🍔',
                color: 'categoryPink',
                budgetRule: 'want',
                isMoneyDial: false,
                isVisible: true,
                isDefault: false,
                sortOrder: 1,
                createdAt: 0,
                updatedAt: 0,
                syncStatus: 'pending',
            },
            {
                id: '2',
                name: 'Debt Repayment',
                type: 'expense',
                icon: '💳',
                color: 'categoryRed',
                budgetRule: 'need',
                isMoneyDial: false,
                isVisible: true,
                isDefault: false,
                sortOrder: 2,
                createdAt: 0,
                updatedAt: 0,
                syncStatus: 'pending',
            },
            {
                id: '3',
                name: 'Savings',
                type: 'expense',
                icon: '💰',
                color: 'categoryGreen',
                budgetRule: 'exclude',
                isMoneyDial: false,
                isVisible: true,
                isDefault: false,
                sortOrder: 3,
                createdAt: 0,
                updatedAt: 0,
                syncStatus: 'pending',
            },
        ];

        const result = resolveSystemCategories(cats);
        expect(result.debtCategoryId).toBe('2');
        expect(result.savingsCategoryId).toBe('3');
    });
});
