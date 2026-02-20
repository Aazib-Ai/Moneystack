import { Bill, BudgetConfig, BudgetPeriod, BudgetPeriodSnapshot, CategoryBudgetPeriodState, CategoryBudgetSetting } from '@/types/budget';
import { Category } from '@/types/category';
import { Transaction } from '@/types/transaction';

export function calculatePeriodSnapshot(
    config: BudgetConfig,
    period: BudgetPeriod,
    transactions: Transaction[],
    categories: Category[]
): BudgetPeriodSnapshot {
    const periodTransactions = transactions.filter(
        (t) => t.date >= period.startDate && t.date <= period.endDate
    );

    let totalIncome = period.manualIncomeOverride;
    if (totalIncome === undefined || totalIncome === null) {
        totalIncome = periodTransactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);
    }

    // 2. Set targets
    const totalBudgetedNeeds = totalIncome * (config.needTargetPercent / 100);
    const totalBudgetedWants = totalIncome * (config.wantTargetPercent / 100);
    const totalBudgetedExclude = totalIncome * (config.excludeTargetPercent / 100);

    // 3. Summarize Actuals
    let totalActualNeeds = 0;
    let totalActualWants = 0;
    let totalActualExclude = 0;

    for (const t of periodTransactions) {
        if (t.type === 'expense') {
            const cat = categories.find(c => c.id === t.categoryId);
            if (cat) {
                if (cat.budgetRule === 'need') totalActualNeeds += t.amount;
                else if (cat.budgetRule === 'want') totalActualWants += t.amount;
                else if (cat.budgetRule === 'exclude') totalActualExclude += t.amount;
            }
        }
    }

    return {
        periodId: period.id,
        totalIncome,
        totalBudgetedNeeds,
        totalBudgetedWants,
        totalBudgetedExclude,
        totalActualNeeds,
        totalActualWants,
        totalActualExclude,
    };
}

export function computeCategoryEffectiveBudget(
    setting: CategoryBudgetSetting,
    incomeBaseline: number,
    bills: Bill[],
    rolledOverAmount: number = 0
): number {
    let budget = 0;

    switch (setting.mode) {
        case 'fixed':
            budget = setting.fixedAmount || 0;
            break;
        case 'percent_of_income':
            budget = incomeBaseline * ((setting.percentOfIncome || 0) / 100);
            break;
        case 'bill_based':
            budget = bills
                .filter(b => b.categoryId === setting.categoryId && b.isActive)
                .reduce((sum, b) => sum + b.amount, 0);
            if (setting.fixedAmount) {
                budget += setting.fixedAmount; // Optional buffer
            }
            break;
        case 'off':
            budget = 0; // Or whatever signifies 'no limit'
            break;
    }

    if (setting.rolloverEnabled) {
        return budget + rolledOverAmount;
    }

    return budget;
}

export function calculateCategoryState(
    period: BudgetPeriod,
    setting: CategoryBudgetSetting,
    incomeBaseline: number,
    bills: Bill[],
    transactions: Transaction[],
    rolledOverAmount: number = 0
): CategoryBudgetPeriodState {
    const periodTransactions = transactions.filter(
        (t) => t.date >= period.startDate && t.date <= period.endDate
    );

    const budgetedAmount = computeCategoryEffectiveBudget({ ...setting, rolloverEnabled: false }, incomeBaseline, bills, 0);
    const effectiveBudget = computeCategoryEffectiveBudget(setting, incomeBaseline, bills, rolledOverAmount);

    const actualSpend = periodTransactions
        .filter(t => t.categoryId === setting.categoryId && t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    let status: 'under' | 'approaching' | 'over' = 'under';
    if (setting.mode !== 'off') {
        if (actualSpend > effectiveBudget) {
            status = 'over';
        } else if (actualSpend >= effectiveBudget * 0.8) {
            status = 'approaching';
        }
    }

    return {
        periodId: period.id,
        categoryId: setting.categoryId,
        budgetedAmount,
        rolledOverAmount: setting.rolloverEnabled ? rolledOverAmount : 0,
        effectiveBudget,
        actualSpend,
        status,
    };
}
