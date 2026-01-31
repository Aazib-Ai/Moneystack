import { Transaction } from '@/types/transaction';

interface Section {
    title: string;
    data: Transaction[];
}

export function groupTransactionsByDate(transactions: Transaction[]): (string | Transaction)[] {
    const groups: Record<string, Transaction[]> = {};

    transactions.forEach((tx) => {
        const date = new Date(tx.date);
        const today = new Date();
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        let key = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

        if (date.toDateString() === today.toDateString()) {
            key = 'Today';
        } else if (date.toDateString() === yesterday.toDateString()) {
            key = 'Yesterday';
        }

        if (!groups[key]) {
            groups[key] = [];
        }
        groups[key].push(tx);
    });

    // Flatten to [Header, Item, Item, Header, Item...]
    const flatList: (string | Transaction)[] = [];

    Object.keys(groups).forEach(key => {
        flatList.push(key); // Header
        flatList.push(...groups[key]); // Items
    });

    return flatList;
}
