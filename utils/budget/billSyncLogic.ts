import { Bill } from '@/types/budget';
import { Category } from '@/types/category';
import { Goal } from '@/types/goal';
import { Loan } from '@/types/loan';

/**
 * Ensures a system-locked bill exists for an active loan's EMI.
 * 
 * Returns a partial Bill configuration that can be upserted.
 */
export function generateBillForLoan(
    loan: Loan,
    debtRepaymentCategoryId: string,
    existingBill?: Bill
): Partial<Bill> & { isSystemLocked: true } {

    // In a real approach, periodAnchorDate might be derived from current month + loan.dueDay
    // For simplicity, we just create a baseline date.
    let anchorDate = Date.now();
    if (loan.dueDay) {
        const d = new Date();
        d.setDate(loan.dueDay);
        anchorDate = d.getTime();
    }

    return {
        categoryId: debtRepaymentCategoryId,
        name: `EMI: ${loan.name}`,
        amount: loan.emi,
        recurrence: loan.paymentFrequency === 'monthly' ? 'monthly' :
            loan.paymentFrequency === 'yearly' ? 'yearly' : 'custom',
        periodAnchorDate: existingBill?.periodAnchorDate || anchorDate,
        isSystemLocked: true,
        linkedLoanId: loan.id,
        isActive: true,
    };
}

/**
 * Ensures a system-locked bill exists for an active goal's required contribution.
 */
export function generateBillForGoal(
    goal: Goal,
    savingsCategoryId: string,
    requiredMonthlyContribution: number,
    existingBill?: Bill
): Partial<Bill> & { isSystemLocked: true } {

    return {
        categoryId: savingsCategoryId,
        name: `Goal: ${goal.name}`,
        amount: requiredMonthlyContribution,
        recurrence: 'monthly',
        periodAnchorDate: existingBill?.periodAnchorDate || Date.now(),
        isSystemLocked: true,
        linkedGoalId: goal.id,
        isActive: goal.status === 'active',
    };
}

/**
 * Finds or maps the best matched categories to use for system generation.
 * (Debt Repayment vs Savings)
 */
export function resolveSystemCategories(categories: Category[]): { debtCategoryId?: string, savingsCategoryId?: string } {
    // Basic heuristic: look for names
    const debtCat = categories.find(c => c.name.toLowerCase().includes('debt') || c.name.toLowerCase().includes('loan'));
    const savingsCat = categories.find(c => c.name.toLowerCase().includes('saving'));

    return {
        debtCategoryId: debtCat?.id,
        savingsCategoryId: savingsCat?.id
    };
}
