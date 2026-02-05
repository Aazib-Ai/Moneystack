import { Transaction } from '@/types/transaction';

interface Section {
    title: string;
    data: Transaction[];
}

export interface DailyGroup {
    dateLabel: string;
    transactions: Transaction[];
}

export function groupTransactionsByDate(transactions: Transaction[]): DailyGroup[] {
    const groups: Record<string, Transaction[]> = {};
    const dateLabels: Record<string, string> = {}; // Map key to a readable label

    transactions.forEach((tx) => {
        const date = new Date(tx.date);
        const today = new Date();
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        // Sorting key: YYYY-MM-DD for stability
        const key = date.toISOString().split('T')[0];

        if (!groups[key]) {
            groups[key] = [];

            // Calculate label once per date group
            let label = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
            if (date.toDateString() === today.toDateString()) {
                label = 'Today';
            } else if (date.toDateString() === yesterday.toDateString()) {
                label = 'Yesterday';
            }
            dateLabels[key] = label;
        }
        groups[key].push(tx);
    });

    // Return as array of DailyGroup, sorted by date key descending
    return Object.keys(groups)
        .sort((a, b) => b.localeCompare(a))
        .map(key => ({
            dateLabel: dateLabels[key],
            transactions: groups[key]
        }));
}
