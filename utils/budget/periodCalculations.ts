import { BudgetConfig, BudgetPeriodType } from '@/types/budget';

/**
 * Get the boundaries of the current period based on the configuration.
 */
export function getCurrentPeriodBoundaries(config: BudgetConfig | null, date: Date = new Date()): { startDate: number, endDate: number, displayLabel: string, type: BudgetPeriodType } {
    if (!config) {
        // Fallback to current calendar month
        const start = new Date(date.getFullYear(), date.getMonth(), 1);
        const end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
        return {
            type: 'monthly',
            startDate: start.getTime(),
            endDate: end.getTime(),
            displayLabel: start.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
        };
    }

    if (config.defaultPeriodType === 'weekly') {
        const dayOfWeek = date.getDay(); // 0 is Sunday
        const startDay = config.periodStartDay === undefined ? 1 : (config.periodStartDay % 7); // Default to Monday if not specified, modulo 7 for safety

        let diff = date.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : startDay);
        // Simple fallback: just use Sunday to Saturday if it's too complex or just start from 'startDay' being the day of week.
        // For weekly, periodStartDay means 0=Sunday, 1=Monday, etc.
        const start = new Date(date);
        const currentDay = start.getDay();
        const distance = (currentDay + 7 - startDay) % 7;
        start.setDate(start.getDate() - distance);
        start.setHours(0, 0, 0, 0);

        const end = new Date(start);
        end.setDate(end.getDate() + 6);
        end.setHours(23, 59, 59, 999);

        // e.g. "Feb 3 - Feb 9"
        const labelStr = `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;

        return {
            type: 'weekly',
            startDate: start.getTime(),
            endDate: end.getTime(),
            displayLabel: labelStr
        };
    } else {
        // Monthly
        const startDay = config.periodStartDay || 1;
        let start = new Date(date.getFullYear(), date.getMonth(), startDay);
        // If the current date is before the startDay, we are in the previous month's period
        if (date.getDate() < startDay) {
            start = new Date(date.getFullYear(), date.getMonth() - 1, startDay);
        }

        const end = new Date(start.getFullYear(), start.getMonth() + 1, startDay - 1, 23, 59, 59, 999);

        // If startDay is 1, label is like "Feb 2026", else "Jan 15 - Feb 14"
        let labelStr = '';
        if (startDay === 1) {
            labelStr = start.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        } else {
            labelStr = `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
        }

        return {
            type: 'monthly',
            startDate: start.getTime(),
            endDate: end.getTime(),
            displayLabel: labelStr
        };
    }
}
