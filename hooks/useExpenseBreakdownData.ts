import { useCategories } from '@/hooks/useCategories';
import { useTransactions } from '@/hooks/useTransactions';
import { palette } from '@/theme/palette';
import { BudgetRule } from '@/types/category';
import { Transaction } from '@/types/transaction';
import { useMemo } from 'react';

export interface CategoryBreakdown {
    id: string;
    name: string;
    icon: string;
    amount: number;
    percentage: number;
    color: string;
    history: number[];
    trend: string;
    budgetRule?: BudgetRule;
    topTransactions: {
        note: string;
        amount: number;
        date: number;
    }[];
    isOther?: boolean;
}

export interface ExpenseBreakdownData {
    totalExpenses: number;
    isEmpty: boolean;
    categoryData: CategoryBreakdown[];
    selectedPeriod: {
        month: number;
        year: number;
    };
}

export function useExpenseBreakdownData(month: number, year: number): ExpenseBreakdownData {
    // 1. Fetch Categories and Transactions
    const { categories } = useCategories();

    // Calculate start and end of the selected month
    const startDate = new Date(year, month, 1).getTime();
    const endDate = new Date(year, month + 1, 0, 23, 59, 59, 999).getTime();

    // Calculate dates for the last 6 months (for sparklines)
    const sixMonthsAgo = new Date(year, month - 5, 1).getTime();

    const { transactions } = useTransactions({
        startDate: sixMonthsAgo,
        endDate: endDate,
        type: 'expense'
    });

    return useMemo(() => {
        // Filter transactions for the current month
        const currentMonthTransactions = transactions.filter(
            tx => tx.date >= startDate && tx.date <= endDate
        );

        if (currentMonthTransactions.length === 0) {
            return {
                totalExpenses: 0,
                isEmpty: true,
                categoryData: [],
                selectedPeriod: { month, year }
            };
        }

        const totalExpenses = currentMonthTransactions.reduce((sum, tx) => sum + tx.amount, 0);

        if (totalExpenses <= 0) {
            return {
                totalExpenses: 0,
                isEmpty: true,
                categoryData: [],
                selectedPeriod: { month, year }
            };
        }

        // Group transactions by category for BOTH current month and history
        const categoryMap = new Map<string, {
            amount: number;
            txs: Transaction[];
            history: number[]
        }>();

        // Initialize with default history bins (6 months)
        const historyBins = Array.from({ length: 6 }, (_, i) => {
            const date = new Date(year, month - 5 + i, 1);
            return {
                start: new Date(date.getFullYear(), date.getMonth(), 1).getTime(),
                end: new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999).getTime()
            };
        });

        // Group current month data and initialize history
        currentMonthTransactions.forEach(tx => {
            const catId = tx.categoryId || 'uncategorized';
            if (!categoryMap.has(catId)) {
                categoryMap.set(catId, { amount: 0, txs: [], history: [0, 0, 0, 0, 0, 0] });
            }
            const catData = categoryMap.get(catId)!;
            catData.amount += tx.amount;
            catData.txs.push(tx);
        });

        // Fill history bins for all categories present in the last 6 months
        transactions.forEach(tx => {
            const catId = tx.categoryId || 'uncategorized';
            if (!categoryMap.has(catId)) {
                // If a category was present in previous months but not this one, we still track it for global sorting?
                // Actually, the donut only shows categories from THIS month.
                return;
            }

            const catData = categoryMap.get(catId)!;
            historyBins.forEach((bin, index) => {
                if (tx.date >= bin.start && tx.date <= bin.end) {
                    catData.history[index] += tx.amount;
                }
            });
        });

        // Process categories into breakdown objects
        let breakdown: CategoryBreakdown[] = [];
        let otherAmount = 0;
        let otherTxs: Transaction[] = [];
        let otherHistory = [0, 0, 0, 0, 0, 0];

        categoryMap.forEach((data, catId) => {
            const percentage = (data.amount / totalExpenses) * 100;
            const category = categories.find(c => c.id === catId);

            // "Other" bucket logic (< 3%)
            if (percentage < 3 && catId !== 'uncategorized') {
                otherAmount += data.amount;
                otherTxs.push(...data.txs);
                data.history.forEach((val, i) => otherHistory[i] += val);
                return;
            }

            // Calculate trend (current vs previous month)
            const currentVal = data.history[5];
            const prevVal = data.history[4];
            let trend = '0%';
            if (prevVal > 0) {
                const diff = ((currentVal - prevVal) / prevVal) * 100;
                trend = `${diff > 0 ? '+' : ''}${Math.round(diff)}%`;
            } else if (currentVal > 0) {
                trend = '+100%';
            }

            breakdown.push({
                id: catId,
                name: category?.name || 'Uncategorized',
                icon: category?.icon || '📦',
                amount: data.amount,
                percentage: percentage,
                color: palette[category?.color as keyof typeof palette] || palette.categoryNeutral,
                history: data.history,
                trend: trend,
                budgetRule: category?.budgetRule,
                topTransactions: data.txs
                    .sort((a, b) => b.amount - a.amount)
                    .slice(0, 3)
                    .map(tx => ({
                        note: tx.note || category?.name || 'Uncategorized',
                        amount: tx.amount,
                        date: tx.date
                    }))
            });
        });

        // Add "Other" bucket if it has content
        if (otherAmount > 0) {
            // Trend for Other
            let otherTrend = '0%';
            const currentOther = otherHistory[5];
            const prevOther = otherHistory[4];
            if (prevOther > 0) {
                const diff = ((currentOther - prevOther) / prevOther) * 100;
                otherTrend = `${diff > 0 ? '+' : ''}${Math.round(diff)}%`;
            } else if (currentOther > 0) {
                otherTrend = '+100%';
            }

            breakdown.push({
                id: 'other',
                name: 'Other',
                icon: '📁',
                amount: otherAmount,
                percentage: (otherAmount / totalExpenses) * 100,
                color: palette.otherCategory,
                history: otherHistory,
                trend: otherTrend,
                isOther: true,
                topTransactions: otherTxs
                    .sort((a, b) => b.amount - a.amount)
                    .slice(0, 3)
                    .map(tx => {
                        const txCat = categories.find(c => c.id === tx.categoryId);
                        return {
                            note: tx.note || txCat?.name || 'Other',
                            amount: tx.amount,
                            date: tx.date
                        };
                    })
            });
        }

        // Final sorting
        return {
            totalExpenses,
            isEmpty: totalExpenses === 0,
            categoryData: breakdown.sort((a, b) => {
                if (a.isOther) return 1;
                if (b.isOther) return -1;
                return b.amount - a.amount;
            }),
            selectedPeriod: { month, year }
        };
    }, [transactions, categories, month, year, startDate, endDate, sixMonthsAgo]);
}
