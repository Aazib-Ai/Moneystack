import { database } from '@/services/database';
import { transactionService } from '@/services/transactionService';
import { Transaction, TransactionFilters } from '@/types/transaction';
import { useCallback, useEffect, useRef, useState } from 'react';

const PAGE_SIZE = 50;

export function useInfiniteTransactions(initialFilters?: TransactionFilters) {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [offset, setOffset] = useState(0);
    const [isDbReady, setIsDbReady] = useState(false);

    // Filter state
    const [filters, setFilters] = useState<TransactionFilters>(initialFilters || {});

    // Refs to avoid stale closures and prevent dependency cycles
    const txCountRef = useRef(0);
    const filtersRef = useRef(filters);
    const isLoadingRef = useRef(false);

    // Keep refs in sync
    useEffect(() => {
        txCountRef.current = transactions.length;
    }, [transactions]);

    useEffect(() => {
        filtersRef.current = filters;
    }, [filters]);

    // Initial DB Check
    useEffect(() => {
        const init = async () => {
            try {
                await database.init();
                setIsDbReady(true);
            } catch (error) {
                console.error('useInfiniteTransactions: DB Init Failed', error);
                setIsLoading(false);
            }
        };
        init();
    }, []);

    // Stable load function that reads from refs
    const loadTransactions = useCallback(async (currentOffset: number, refreshMode: 'none' | 'full' | 'silent' = 'none') => {
        // Prevent concurrent loads
        if (isLoadingRef.current && refreshMode === 'silent') return;
        isLoadingRef.current = true;

        try {
            if (refreshMode === 'full') {
                if (txCountRef.current === 0) setIsLoading(true);
                else setIsRefreshing(true);
            } else if (currentOffset > 0) {
                setIsLoadingMore(true);
            }

            console.log(`Loading transactions: offset=${currentOffset}, limit=${PAGE_SIZE}, mode=${refreshMode}`);

            const newTransactions = await transactionService.getTransactions({
                ...filtersRef.current,
                limit: PAGE_SIZE,
                offset: currentOffset,
            });

            if (refreshMode !== 'none' || currentOffset === 0) {
                setTransactions(newTransactions);
            } else {
                setTransactions(prev => [...prev, ...newTransactions]);
            }

            setHasMore(newTransactions.length >= PAGE_SIZE);
        } catch (error) {
            console.error('Failed to load infinite transactions:', error);
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
            setIsLoadingMore(false);
            isLoadingRef.current = false;
        }
    }, []); // No dependencies - reads from refs

    // Initial Load & Filter Changes with Search Debounce
    useEffect(() => {
        if (!isDbReady) return;

        // Debounce search to 300ms, but tabs (type) switch instantly
        const delay = filters.searchQuery ? 300 : 0;
        const timer = setTimeout(() => {
            setOffset(0);
            setHasMore(true);
            loadTransactions(0, 'silent');
        }, delay);

        return () => clearTimeout(timer);
    }, [isDbReady, filters, loadTransactions]);

    const loadMore = useCallback(() => {
        if (!hasMore || isLoadingMore || isLoading) return;

        const nextOffset = offset + PAGE_SIZE;
        setOffset(nextOffset);
        loadTransactions(nextOffset, 'none');
    }, [hasMore, isLoadingMore, isLoading, offset, loadTransactions]);

    const refresh = useCallback(() => {
        setOffset(0);
        setHasMore(true);
        loadTransactions(0, 'full');
    }, [loadTransactions]);

    const updateFilter = useCallback((newFilters: Partial<TransactionFilters>) => {
        setFilters(prev => ({ ...prev, ...newFilters }));
    }, []);

    return {
        transactions,
        isLoading,
        isRefreshing,
        isLoadingMore,
        hasMore,
        loadMore,
        refresh,
        updateFilter,
        filters
    };
}
