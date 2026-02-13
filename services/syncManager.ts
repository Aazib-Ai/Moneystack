/**
 * Sync Manager
 * 
 * Orchestrates offline-first synchronization between local SQLite and Convex.
 * Handles network state changes, conflict resolution, and data migration.
 */

import { useAuth } from '@clerk/clerk-expo';
import NetInfo from '@react-native-community/netinfo';
import { useConvex, useMutation } from 'convex/react';
import { useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { api } from '../convex/_generated/api';
import { accountService } from './accountService';
import { categoryService } from './categoryService';
import { transactionService } from './transactionService';

class SyncManager {
    private isSyncing = false;
    private syncInterval: ReturnType<typeof setInterval> | null = null;
    private hasSyncedOnce = false;
    private lastSyncAttempt: number | null = null;
    private readonly SYNC_DEBOUNCE_MS = 30000; // 30 seconds

    /**
     * Start periodic sync (every 2 minutes when online)
     * This is a fallback - most syncs happen immediately after changes
     */
    startPeriodicSync(syncFn: () => Promise<void>) {
        if (this.syncInterval) return;

        this.syncInterval = setInterval(async () => {
            await syncFn();
        }, 300000); // 5 minutes (was 2 minutes)
    }

    /**
     * Stop periodic sync
     */
    stopPeriodicSync() {
        if (this.syncInterval) {
            clearInterval(this.syncInterval);
            this.syncInterval = null;
        }
    }

    /**
     * Check if currently syncing
     */
    getIsSyncing(): boolean {
        return this.isSyncing;
    }

    /**
     * Set syncing state
     */
    setIsSyncing(value: boolean) {
        this.isSyncing = value;
        if (!value && !this.hasSyncedOnce) {
            this.hasSyncedOnce = true;
            console.log('SyncManager: First sync completed');
        }
    }

    /**
     * Check if should allow sync (debouncing)
     */
    shouldAllowSync(): boolean {
        if (this.isSyncing) {
            console.log('SyncManager: Already syncing, skipping');
            return false;
        }

        if (this.lastSyncAttempt) {
            const timeSinceLastSync = Date.now() - this.lastSyncAttempt;
            if (timeSinceLastSync < this.SYNC_DEBOUNCE_MS) {
                console.log('SyncManager: Sync debounced, last attempt was', timeSinceLastSync, 'ms ago');
                return false;
            }
        }

        return true;
    }

    /**
     * Record sync attempt
     */
    recordSyncAttempt() {
        this.lastSyncAttempt = Date.now();
    }

    /**
     * Get sync state
     */
    getSyncState() {
        return {
            isSyncing: this.isSyncing,
            hasSyncedOnce: this.hasSyncedOnce,
            lastSyncAttempt: this.lastSyncAttempt,
        };
    }

    /**
     * Reset sync state (e.g., on logout)
     */
    resetSyncState() {
        this.hasSyncedOnce = false;
        this.lastSyncAttempt = null;
        console.log('SyncManager: Sync state reset');
    }

    // --- Listener Support for Auto-Refresh ---

    private listeners: (() => void)[] = [];

    /**
     * Subscribe to sync completion events
     * Returns a cleanup function to unsubscribe
     */
    addListener(callback: () => void): () => void {
        this.listeners.push(callback);
        return () => {
            this.listeners = this.listeners.filter(cb => cb !== callback);
        };
    }

    /**
     * Notify all listeners that a sync has completed
     * (Called by useSyncManager after successful sync)
     */
    notifyListeners() {
        console.log(`SyncManager: Notifying ${this.listeners.length} listeners of sync completion`);
        this.listeners.forEach(cb => cb());
    }
}

export const syncManager = new SyncManager();

/**
 * React hook for automatic sync management
 */
export function useSyncManager() {
    const { isSignedIn } = useAuth();
    const convex = useConvex();
    const [isOnline, setIsOnline] = useState(true);
    const [lastSyncTime, setLastSyncTime] = useState<number | null>(null);
    const appState = useRef(AppState.currentState);

    // Convex mutations (may be undefined if types not generated yet)
    const syncTransaction = useMutation((api as any).transactions?.syncTransaction);
    const bulkSync = useMutation((api as any).transactions?.bulkSync);
    const bulkSyncCategories = useMutation((api as any).categories?.bulkSyncCategories);
    const bulkSyncAccounts = useMutation((api as any).accounts?.bulkSync);
    const seedCategories = useMutation((api as any).categories?.seedCategories);

    /**
     * Sync pending transactions and categories to Convex
     */
    const syncAll = async () => {
        if (!isSignedIn || !isOnline) {
            return;
        }

        // Check debouncing
        if (!syncManager.shouldAllowSync()) {
            return;
        }

        // Check if mutation is available (Convex auth ready)
        if (!bulkSync) {
            console.log('Convex not ready yet, skipping sync');
            return;
        }

        try {
            syncManager.setIsSyncing(true);
            syncManager.recordSyncAttempt();

            // 1. Push Local Changes
            const pending = await transactionService.getPendingSync();

            if (pending.length > 0) {
                console.log(`SyncManager: Syncing ${pending.length} pending transactions`);

                // Bulk sync all pending transactions
                const results = await bulkSync({
                    transactions: pending.map((tx) => ({
                        localId: tx.id,
                        type: tx.type,
                        amount: tx.amount,
                        currency: tx.currency,
                        note: tx.note,
                        categoryId: tx.categoryId,
                        accountId: tx.accountId,
                        date: tx.date,
                        createdAt: tx.createdAt,
                        updatedAt: tx.updatedAt,
                        merchant: tx.merchant,
                        location: tx.location,
                        tags: tx.tags,
                        confidence: tx.confidence,
                        source: tx.source,
                    })),
                });

                // Bulk mark as synced locally (performance optimization)
                if (results && results.length > 0) {
                    await transactionService.bulkMarkAsSynced(results);
                    console.log(`Synced ${results.length} transactions`);
                }
            }

            // 1.1 Push Local Account Changes
            const pendingAccounts = await accountService.getPendingSync();

            if (pendingAccounts.length > 0 && bulkSyncAccounts) {
                console.log(`SyncManager: Syncing ${pendingAccounts.length} pending accounts`);

                const accResults = await bulkSyncAccounts({
                    accounts: pendingAccounts.map((acc) => ({
                        localId: acc.id,
                        name: acc.name,
                        currency: acc.currency,
                        icon: acc.icon,
                        createdAt: acc.createdAt,
                        updatedAt: acc.updatedAt,
                    })),
                });

                if (accResults) {
                    for (const result of accResults) {
                        await accountService.markAsSynced(
                            result.localId,
                            result.convexId as string
                        );
                    }
                    console.log(`Synced ${accResults.length} accounts`);
                }
            }

            // 2. Pull Remote Changes (Two-Way Sync)
            console.log('SyncManager: Pulling latest data from Convex...');
            const remoteData = await convex.query(api.transactions.getTransactions, {});

            if (remoteData) {
                const mappedTransactions = remoteData.map((doc: any) => ({
                    id: doc.localId,
                    convexId: doc._id,
                    type: doc.type,
                    amount: doc.amount,
                    currency: doc.currency,
                    note: doc.note,
                    categoryId: doc.categoryId,
                    accountId: doc.accountId,
                    date: doc.date,
                    createdAt: doc.createdAt,
                    updatedAt: doc.updatedAt,
                    syncStatus: 'synced',
                    source: doc.source,
                    merchant: doc.merchant,
                    location: doc.location,
                    tags: doc.tags,
                    confidence: doc.confidence,
                }));

                await transactionService.syncWithRemote(mappedTransactions as any);
            }

            // 2.1 Pull Remote Account Changes
            console.log('SyncManager: Pulling latest accounts from Convex...');
            const remoteAccounts = await convex.query(api.accounts.getAccounts, {});

            if (remoteAccounts) {
                const mappedAccounts = remoteAccounts.map((doc: any) => ({
                    id: doc.localId,
                    convexId: doc._id,
                    name: doc.name,
                    currency: doc.currency,
                    icon: doc.icon,
                    createdAt: doc.createdAt,
                    updatedAt: doc.updatedAt,
                    syncStatus: 'synced',
                }));

                await accountService.syncWithRemote(mappedAccounts as any);
            }

            // 3. Seed Categories on First Sync (for new users)
            if (!syncManager.getSyncState().hasSyncedOnce && seedCategories) {
                console.log('SyncManager: First sync detected, seeding categories...');
                try {
                    await seedCategories({});
                } catch (error: any) {
                    // Ignore if already seeded
                    if (!error?.message?.includes('already seeded')) {
                        console.error('Failed to seed categories:', error);
                    }
                }
            }

            // 4. Push Category Changes
            const pendingCategories = await categoryService.getPendingSync();

            if (pendingCategories.length > 0 && bulkSyncCategories) {
                console.log(`SyncManager: Syncing ${pendingCategories.length} pending categories`);

                const categoryResults = await bulkSyncCategories({
                    categories: pendingCategories.map((cat) => ({
                        localId: cat.id,
                        name: cat.name,
                        type: cat.type,
                        icon: cat.icon,
                        color: cat.color,
                        budgetRule: cat.budgetRule,
                        isMoneyDial: cat.isMoneyDial,
                        isVisible: cat.isVisible,
                        isDefault: cat.isDefault,
                        sortOrder: cat.sortOrder,
                        createdAt: cat.createdAt,
                        updatedAt: cat.updatedAt,
                    })),
                });

                // Mark as synced locally
                if (categoryResults) {
                    for (const result of categoryResults) {
                        await categoryService.markAsSynced(
                            result.localId,
                            result.convexId as string
                        );
                    }
                    console.log(`Synced ${categoryResults.length} categories`);
                }
            }

            // 5. Pull Remote Categories
            const remoteCategories = await convex.query(api.categories.getCategories, {});

            if (remoteCategories) {
                const mappedCategories = remoteCategories.map((doc: any) => ({
                    id: doc.localId,
                    convexId: doc._id,
                    name: doc.name,
                    type: doc.type,
                    icon: doc.icon,
                    color: doc.color,
                    budgetRule: doc.budgetRule,
                    isMoneyDial: doc.isMoneyDial,
                    isVisible: doc.isVisible,
                    isDefault: doc.isDefault,
                    sortOrder: doc.sortOrder,
                    createdAt: doc.createdAt,
                    updatedAt: doc.updatedAt,
                    syncStatus: 'synced' as const,
                }));

                await categoryService.syncWithRemote(mappedCategories as any);
            }

            setLastSyncTime(Date.now());

            // Notify UI to refresh data
            syncManager.notifyListeners();

        } catch (error: any) {
            // Check if database not initialized yet (race condition on app start)
            if (error?.message?.includes('Database not initialized')) {
                console.log('SyncManager: Database not ready yet, will retry later');
                return;
            }

            // Only log non-auth errors
            if (!error?.message?.includes('auth')) {
                console.error('Sync failed:', error);
            }
        } finally {
            syncManager.setIsSyncing(false);
        }
    };

    /**
     * Listen to network state changes
     */
    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener((state) => {
            const wasOffline = !isOnline;
            const isNowOnline = state.isConnected ?? false;

            setIsOnline(isNowOnline);

            // Trigger sync when coming back online
            if (wasOffline && isNowOnline && isSignedIn) {
                syncAll();
            }
        });

        return () => unsubscribe();
    }, [isOnline, isSignedIn]);

    /**
     * Listen to app state changes (foreground/background)
     */
    useEffect(() => {
        const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
            // Sync when app comes to foreground
            if (
                appState.current.match(/inactive|background/) &&
                nextAppState === 'active' &&
                isSignedIn &&
                isOnline
            ) {
                syncAll();
            }

            appState.current = nextAppState;
        });

        return () => {
            subscription.remove();
        };
    }, [isSignedIn, isOnline]);

    /**
     * Start/stop periodic sync based on auth state
     */
    useEffect(() => {
        if (isSignedIn && isOnline) {
            syncManager.startPeriodicSync(syncAll);
        } else {
            syncManager.stopPeriodicSync();
        }

        return () => {
            syncManager.stopPeriodicSync();
        };
    }, [isSignedIn, isOnline]);

    /**
     * Initial sync on mount
     */
    useEffect(() => {
        if (isSignedIn && isOnline) {
            syncAll();
        }
    }, [isSignedIn]);

    return {
        isOnline,
        isSyncing: syncManager.getIsSyncing(),
        lastSyncTime,
        syncNow: syncAll,
    };
}
