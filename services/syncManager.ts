/**
 * Sync Manager
 * 
 * Orchestrates offline-first synchronization between local SQLite and Convex.
 * Handles network state changes, conflict resolution, and data migration.
 */

import { useAuth } from '@clerk/clerk-expo';
import NetInfo from '@react-native-community/netinfo';
import { useMutation } from 'convex/react';
import { useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { api } from '../convex/_generated/api';
import { transactionService } from './transactionService';

class SyncManager {
    private isSyncing = false;
    private syncInterval: ReturnType<typeof setInterval> | null = null;

    /**
     * Start periodic sync (every 5 minutes when online)
     * This is a fallback - most syncs happen immediately after changes
     */
    startPeriodicSync(syncFn: () => Promise<void>) {
        if (this.syncInterval) return;

        this.syncInterval = setInterval(async () => {
            await syncFn();
        }, 300000); // 5 minutes (was 30 seconds)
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
    }
}

export const syncManager = new SyncManager();

/**
 * React hook for automatic sync management
 */
export function useSyncManager() {
    const { isSignedIn } = useAuth();
    const [isOnline, setIsOnline] = useState(true);
    const [lastSyncTime, setLastSyncTime] = useState<number | null>(null);
    const appState = useRef(AppState.currentState);

    // Convex mutations (may be undefined if types not generated yet)
    const syncTransaction = useMutation((api as any).transactions?.syncTransaction);
    const bulkSync = useMutation((api as any).transactions?.bulkSync);

    /**
     * Sync pending transactions to Convex
     */
    const syncPendingTransactions = async () => {
        if (!isSignedIn || !isOnline || syncManager.getIsSyncing()) {
            return;
        }

        // Check if mutation is available (Convex auth ready)
        if (!bulkSync) {
            console.log('Convex not ready yet, skipping sync');
            return;
        }

        try {
            syncManager.setIsSyncing(true);
            const pending = await transactionService.getPendingSync();

            if (pending.length === 0) {
                setLastSyncTime(Date.now());
                return;
            }

            // Bulk sync all pending transactions
            const results = await bulkSync({
                transactions: pending.map((tx) => ({
                    localId: tx.id,
                    type: tx.type,
                    amount: tx.amount,
                    currency: tx.currency,
                    note: tx.note,
                    categoryId: tx.categoryId,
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

            // Mark as synced locally
            if (results) {
                for (const result of results) {
                    await transactionService.markAsSynced(
                        result.localId,
                        result.convexId as string
                    );
                }
                setLastSyncTime(Date.now());
                console.log(`Synced ${results.length} transactions`);
            }
        } catch (error: any) {
            // Only log non-auth errors
            if (!error?.message?.includes('auth')) {
                console.error('Sync failed:', error);
            }
            // Don't mark as failed on auth errors - will retry when auth is ready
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
                syncPendingTransactions();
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
                syncPendingTransactions();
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
            syncManager.startPeriodicSync(syncPendingTransactions);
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
            syncPendingTransactions();
        }
    }, [isSignedIn]);

    return {
        isOnline,
        isSyncing: syncManager.getIsSyncing(),
        lastSyncTime,
        syncNow: syncPendingTransactions,
    };
}
