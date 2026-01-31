/**
 * useInfiniteTransactions Hook
 * 
 * Handles paginated loading of transactions for infinite scrolling.
 * Manages offset, limit, and appending data.
 */

import { database } from '@/services/database';
import { transactionService } from '@/services/transactionService';
import { Transaction, TransactionFilters } from '@/types/transaction';
import { useCallback, useEffect, useState } from 'react';

const PAGE_SIZE = 50;

export function useInfiniteTransactions(initialFilters?: TransactionFilters) {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [offset, setOffset] = useState(0);
    const [isDbReady, setIsDbReady] = useState(false);

    // Merge initialFilters with pagination
    const [filters, setFilters] = useState<TransactionFilters>(initialFilters || {});

    // Initial DB Check
    useEffect(() => {
        const init = async () => {
            try {
                // Ensure DB is ready (idempotent if already open)
                await database.init();
                setIsDbReady(true);
            } catch (error) {
                console.error('useInfiniteTransactions: DB Init Failed', error);
                setIsLoading(false);
            }
        };
        init();
    }, []);

    const loadTransactions = useCallback(async (currentOffset: number, isRefreshing = false) => {
        try {
            if (isRefreshing) setIsLoading(true);
            else if (currentOffset > 0) setIsLoadingMore(true);

            console.log(`Loading transactions: offset=${currentOffset}, limit=${PAGE_SIZE}`);

            const newTransactions = await transactionService.getTransactions({
                ...filters,
                limit: PAGE_SIZE,
                offset: currentOffset,
            });

            if (isRefreshing || currentOffset === 0) {
                setTransactions(newTransactions);
            } else {
                setTransactions(prev => [...prev, ...newTransactions]);
            }

            // Check if we reached the end
            if (newTransactions.length < PAGE_SIZE) {
                setHasMore(false);
            } else {
                setHasMore(true);
            }

        } catch (error) {
            console.error('Failed to load infinite transactions:', error);
        } finally {
            setIsLoading(false);
            setIsLoadingMore(false);
        }
    }, [filters]);

    // Initial Load & Filter Changes
    useEffect(() => {
        if (!isDbReady) return;

        // Reset state on filter change
        setOffset(0);
        setHasMore(true);
        loadTransactions(0, true);
    }, [isDbReady, filters, loadTransactions]);

    const loadMore = useCallback(() => {
        if (!hasMore || isLoadingMore || isLoading) return;

        const nextOffset = offset + PAGE_SIZE;
        setOffset(nextOffset);
        loadTransactions(nextOffset, false);
    }, [hasMore, isLoadingMore, isLoading, offset, loadTransactions]);

    const refresh = useCallback(() => {
        setOffset(0);
        setHasMore(true);
        loadTransactions(0, true);
    }, [loadTransactions]);

    const updateFilter = useCallback((newFilters: Partial<TransactionFilters>) => {
        setFilters(prev => ({ ...prev, ...newFilters }));
    }, []);

    return {
        transactions,
        isLoading,
        isLoadingMore,
        hasMore,
        loadMore,
        refresh,
        updateFilter,
        filters
    };
}
