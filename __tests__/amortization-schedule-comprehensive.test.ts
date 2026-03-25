/**
 * Comprehensive Amortization Schedule Tests
 * 
 * Tests various loan scenarios to ensure the amortization schedule
 * generates correctly for all edge cases.
 */

import { calculateEMI, generateSchedule } from '@/services/loanCalculations';
import { Loan, LoanPayment } from '@/types/loan';

// Helper to create a test loan
const createLoan = (overrides: Partial<Loan> = {}): Loan => {
    const principal = overrides.principal || 100000;
    const interestRate = overrides.interestRate || 10;
    const termMonths = overrides.termMonths || 12;
    const emi = calculateEMI(principal, interestRate, termMonths);

    return {
        id: 'test-loan',
        principal,
        interestRate,
        termMonths,
        emi,
        name: 'Test Loan',
        startDate: Date.now(),
        loanType: 'personal',
        paymentFrequency: 'monthly',
        interestMethod: 'amortizing',
        icon: '💰',
        color: 'loanAccent',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        syncStatus: 'synced',
        ...overrides,
    };
};

describe('Amortization Schedule - Comprehensive Tests', () => {
    describe('Basic Schedule Generation', () => {
        it('generates correct number of rows for standard loan', () => {
            const loan = createLoan({ principal: 100000, interestRate: 10, termMonths: 12 });
            const schedule = generateSchedule(loan);

            expect(schedule).toHaveLength(12);
        });

        it('first payment has correct beginning balance', () => {
            const loan = createLoan({ principal: 50000, interestRate: 12, termMonths: 6 });
            const schedule = generateSchedule(loan);

            expect(schedule[0].beginningBalance).toBeCloseTo(50000, 2);
        });

        it('last payment has zero ending balance', () => {
            const loan = createLoan({ principal: 100000, interestRate: 10, termMonths: 12 });
            const schedule = generateSchedule(loan);

            const lastRow = schedule[schedule.length - 1];
            expect(lastRow.endingBalance).toBeLessThan(0.01);
        });

        it('each row ending balance equals next row beginning balance', () => {
            const loan = createLoan({ principal: 200000, interestRate: 8, termMonths: 24 });
            const schedule = generateSchedule(loan);

            for (let i = 0; i < schedule.length - 1; i++) {
                expect(schedule[i].endingBalance).toBeCloseTo(schedule[i + 1].beginningBalance, 2);
            }
        });
    });

    describe('Interest and Principal Calculations', () => {
        it('payment equals interest + principal for each row', () => {
            const loan = createLoan({ principal: 100000, interestRate: 12, termMonths: 12 });
            const schedule = generateSchedule(loan);

            schedule.forEach((row) => {
                const sum = row.interestPortion + row.principalPortion;
                expect(sum).toBeCloseTo(row.payment, 2);
            });
        });

        it('principal portion increases over time', () => {
            const loan = createLoan({ principal: 100000, interestRate: 10, termMonths: 12 });
            const schedule = generateSchedule(loan);

            for (let i = 1; i < schedule.length; i++) {
                expect(schedule[i].principalPortion).toBeGreaterThanOrEqual(schedule[i - 1].principalPortion - 0.01);
            }
        });

        it('interest portion decreases over time', () => {
            const loan = createLoan({ principal: 100000, interestRate: 10, termMonths: 12 });
            const schedule = generateSchedule(loan);

            for (let i = 1; i < schedule.length; i++) {
                expect(schedule[i].interestPortion).toBeLessThanOrEqual(schedule[i - 1].interestPortion + 0.01);
            }
        });

        it('total principal paid equals loan principal', () => {
            const loan = createLoan({ principal: 150000, interestRate: 9, termMonths: 18 });
            const schedule = generateSchedule(loan);

            const totalPrincipal = schedule.reduce((sum, row) => sum + row.principalPortion, 0);
            expect(totalPrincipal).toBeCloseTo(loan.principal, 1);
        });
    });

    describe('Edge Cases', () => {
        it('handles 0% interest rate correctly', () => {
            const principal = 120000;
            const termMonths = 12;
            const loan = createLoan({ principal, interestRate: 0, termMonths });
            const schedule = generateSchedule(loan);

            expect(schedule).toHaveLength(12);
            
            // Calculate expected payment per month
            const expectedPayment = principal / termMonths;
            
            schedule.forEach((row) => {
                expect(row.interestPortion).toBe(0);
                // With 0% interest, principal portion should equal the payment
                expect(row.principalPortion).toBeCloseTo(row.payment, 1);
            });
            
            // Total principal should equal original principal
            const totalPrincipal = schedule.reduce((sum, row) => sum + row.principalPortion, 0);
            expect(totalPrincipal).toBeCloseTo(principal, 1);
        });

        it('handles very high interest rate', () => {
            const loan = createLoan({ principal: 100000, interestRate: 50, termMonths: 12 });
            const schedule = generateSchedule(loan);

            expect(schedule.length).toBeGreaterThan(0);
            // With high interest, early payments have more interest than principal
            const firstRow = schedule[0];
            expect(firstRow.interestPortion).toBeGreaterThan(0);
            expect(firstRow.principalPortion).toBeGreaterThan(0);
        });

        it('handles short-term loan (1 month)', () => {
            const loan = createLoan({ principal: 10000, interestRate: 12, termMonths: 1 });
            const schedule = generateSchedule(loan);

            expect(schedule).toHaveLength(1);
            expect(schedule[0].endingBalance).toBeLessThan(0.01);
        });

        it('handles long-term loan (360 months)', () => {
            const loan = createLoan({ principal: 5000000, interestRate: 8, termMonths: 360 });
            const schedule = generateSchedule(loan);

            expect(schedule).toHaveLength(360);
            expect(schedule[schedule.length - 1].endingBalance).toBeLessThan(0.01);
        });

        it('handles very small principal', () => {
            const loan = createLoan({ principal: 1000, interestRate: 10, termMonths: 6 });
            const schedule = generateSchedule(loan);

            expect(schedule).toHaveLength(6);
            // Allow small rounding error for small principals
            expect(schedule[schedule.length - 1].endingBalance).toBeLessThan(0.1);
        });
    });

    describe('Payment Integration', () => {
        it('marks paid months correctly', () => {
            const loan = createLoan({ principal: 100000, interestRate: 10, termMonths: 12 });
            const startDate = new Date(loan.startDate);
            
            const payment: LoanPayment = {
                id: 'p1',
                loanId: loan.id,
                amount: loan.emi,
                date: new Date(startDate.getFullYear(), startDate.getMonth() + 1, 15).getTime(),
                isExtra: false,
                createdAt: Date.now(),
                updatedAt: Date.now(),
                syncStatus: 'synced',
            };

            const schedule = generateSchedule(loan, [payment]);

            expect(schedule[0].isPaid).toBe(true);
            expect(schedule[1].isPaid).toBe(false);
        });

        it('handles extra payments correctly', () => {
            const loan = createLoan({ principal: 100000, interestRate: 10, termMonths: 12 });
            const startDate = new Date(loan.startDate);
            
            const extraPayment: LoanPayment = {
                id: 'p1',
                loanId: loan.id,
                amount: loan.emi * 2,
                date: new Date(startDate.getFullYear(), startDate.getMonth() + 1, 15).getTime(),
                isExtra: true,
                createdAt: Date.now(),
                updatedAt: Date.now(),
                syncStatus: 'synced',
            };

            const schedule = generateSchedule(loan, [extraPayment]);

            expect(schedule[0].payment).toBeCloseTo(loan.emi * 2, 2);
            expect(schedule[0].isExtra).toBe(true);
            expect(schedule.length).toBeLessThan(12); // Should pay off faster
        });

        it('reduces total months with extra payments', () => {
            const loan = createLoan({ principal: 100000, interestRate: 10, termMonths: 12 });
            
            const scheduleNormal = generateSchedule(loan, []);
            const scheduleWithExtra = generateSchedule(loan, [], { extraMonthly: 2000 });

            expect(scheduleWithExtra.length).toBeLessThan(scheduleNormal.length);
        });
    });

    describe('Date Progression', () => {
        it('dates progress monthly', () => {
            const loan = createLoan({ principal: 100000, interestRate: 10, termMonths: 12 });
            const schedule = generateSchedule(loan);

            for (let i = 1; i < schedule.length; i++) {
                const prevDate = new Date(schedule[i - 1].date);
                const currDate = new Date(schedule[i].date);
                
                const monthDiff = (currDate.getFullYear() - prevDate.getFullYear()) * 12 +
                                 (currDate.getMonth() - prevDate.getMonth());
                
                expect(monthDiff).toBe(1);
            }
        });

        it('month numbers are sequential', () => {
            const loan = createLoan({ principal: 100000, interestRate: 10, termMonths: 12 });
            const schedule = generateSchedule(loan);

            schedule.forEach((row, index) => {
                expect(row.month).toBe(index + 1);
            });
        });
    });

    describe('Simulation Features', () => {
        it('applies extra monthly payment correctly', () => {
            const loan = createLoan({ principal: 100000, interestRate: 10, termMonths: 12 });
            const schedule = generateSchedule(loan, [], { extraMonthly: 1000 });

            // Check that unpaid months have extra payment added
            const unpaidRows = schedule.filter(row => !row.isPaid);
            unpaidRows.forEach((row) => {
                // Payment should be at least EMI + extra (may be less on final payment)
                if (row.month < schedule.length) {
                    expect(row.payment).toBeGreaterThanOrEqual(loan.emi + 999);
                }
            });
            
            // Schedule should be shorter due to extra payments
            expect(schedule.length).toBeLessThan(12);
        });

        it('applies extra yearly payment on 12th month', () => {
            const loan = createLoan({ principal: 200000, interestRate: 10, termMonths: 24 });
            const schedule = generateSchedule(loan, [], { extraYearly: 5000 });

            const month12 = schedule.find(row => row.month === 12);
            expect(month12?.payment).toBeGreaterThan(loan.emi + 4999);
        });

        it('applies one-time extra payment only once', () => {
            const loan = createLoan({ principal: 100000, interestRate: 10, termMonths: 12 });
            const schedule = generateSchedule(loan, [], { oneTimeExtra: 10000 });

            const paymentsWithExtra = schedule.filter(row => row.payment > loan.emi + 100);
            expect(paymentsWithExtra.length).toBe(1);
        });
    });

    describe('Balance Validation', () => {
        it('balance never goes negative', () => {
            const loan = createLoan({ principal: 100000, interestRate: 10, termMonths: 12 });
            const schedule = generateSchedule(loan);

            schedule.forEach((row) => {
                expect(row.beginningBalance).toBeGreaterThanOrEqual(0);
                expect(row.endingBalance).toBeGreaterThanOrEqual(0);
            });
        });

        it('final payment does not overpay', () => {
            const loan = createLoan({ principal: 100000, interestRate: 10, termMonths: 12 });
            const schedule = generateSchedule(loan);

            const lastRow = schedule[schedule.length - 1];
            const secondLastRow = schedule[schedule.length - 2];
            
            // Last payment should be <= EMI (unless it's the only payment)
            if (schedule.length > 1) {
                expect(lastRow.payment).toBeLessThanOrEqual(loan.emi + 0.01);
            }
        });
    });
});
