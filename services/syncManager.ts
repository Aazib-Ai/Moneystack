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
import { assetService } from './assetService';
import { categoryService } from './categoryService';
import { loanService } from './loanService';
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
    const bulkSyncLoans = useMutation((api as any).loans?.bulkSyncLoans);
    const bulkSyncAssets = useMutation((api as any).assets?.bulkSyncAssets);
    const bulkSyncAssetValuations = useMutation((api as any).assets?.bulkSyncAssetValuations);
    const syncLoanPayment = useMutation((api as any).loans?.syncLoanPayment);
    const deduplicateCategories = useMutation((api as any).categories?.deduplicateCategories);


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

            // 2.2 Push Local Loan Changes
            const pendingLoans = await loanService.getPendingSync();

            if (pendingLoans.length > 0 && bulkSyncLoans) {
                console.log(`SyncManager: Syncing ${pendingLoans.length} pending loans`);

                const loanResults = await bulkSyncLoans({
                    loans: pendingLoans.map((loan: any) => ({
                        localId: loan.id,
                        name: loan.name,
                        principal: loan.principal,
                        interestRate: loan.interestRate,
                        termMonths: loan.termMonths,
                        startDate: loan.startDate,
                        emi: loan.emi,
                        loanType: loan.loanType,
                        lender: loan.lender,
                        dueDay: loan.dueDay,
                        icon: loan.icon,
                        notes: loan.notes,
                        createdAt: loan.createdAt,
                        updatedAt: loan.updatedAt,
                        deletedAt: loan.deletedAt ?? undefined,
                    })),
                });

                if (loanResults) {
                    for (const result of loanResults) {
                        await loanService.markLoanAsSynced(
                            result.localId,
                            result.convexId as string
                        );
                    }
                    console.log(`Synced ${loanResults.length} loans`);
                }
            }

            // 2.2.1 Push Local Loan Payment Changes
            const pendingLoanPayments = await loanService.getPendingPaymentSync();

            if (pendingLoanPayments.length > 0 && syncLoanPayment) {
                console.log(`SyncManager: Syncing ${pendingLoanPayments.length} pending loan payments`);

                for (const payment of pendingLoanPayments) {
                    const convexId = await syncLoanPayment({
                        localId: payment.id,
                        loanLocalId: payment.loanId,
                        amount: payment.amount,
                        date: payment.date,
                        principalPortion: payment.principalPortion,
                        interestPortion: payment.interestPortion,
                        feePortion: payment.feePortion,
                        isExtra: payment.isExtra,
                        note: payment.note,
                        createdAt: payment.createdAt,
                        updatedAt: payment.updatedAt,
                        deletedAt: payment.deletedAt ?? undefined,
                    });

                    await loanService.markPaymentAsSynced(payment.id, convexId as string);
                }
            }

            // 2.1.1 Push Local Asset Changes
            const pendingAssets = await assetService.getPendingSync();

            if (pendingAssets.length > 0 && bulkSyncAssets) {
                console.log(`SyncManager: Syncing ${pendingAssets.length} pending assets`);

                const assetResults = await bulkSyncAssets({
                    assets: pendingAssets.map((asset) => ({
                        localId: asset.id,
                        name: asset.name,
                        category: asset.category,
                        type: asset.type,
                        currency: asset.currency,
                        icon: asset.icon,
                        liquidityLevel: asset.liquidityLevel,
                        costBasis: asset.costBasis,
                        currentValue: asset.currentValue,
                        linkedAccountId: asset.linkedAccountId,
                        linkedLoanId: asset.linkedLoanId,
                        units: asset.units,
                        averageCostPerUnit: asset.averageCostPerUnit,
                        lastKnownPricePerUnit: asset.lastKnownPricePerUnit,
                        purchaseDate: asset.purchaseDate,
                        purchasePrice: asset.purchasePrice,
                        depreciationMode: asset.depreciationMode,
                        annualRate: asset.annualRate,
                        salvageValue: asset.salvageValue,
                        salvagePercentOfCost: asset.salvagePercentOfCost,
                        maxYears: asset.maxYears,
                        createdAt: asset.createdAt,
                        updatedAt: asset.updatedAt,
                        deletedAt: asset.deletedAt ?? undefined,
                    })),
                });

                if (assetResults) {
                    for (const result of assetResults) {
                        await assetService.markAssetAsSynced(
                            result.localId,
                            result.convexId as string
                        );
                    }
                    console.log(`Synced ${assetResults.length} assets`);
                }
            }

            // 2.1.2 Push Local Asset Valuation Changes
            const pendingValuations = await assetService.getPendingValuationSync();

            if (pendingValuations.length > 0 && bulkSyncAssetValuations) {
                console.log(`SyncManager: Syncing ${pendingValuations.length} pending asset valuations`);

                const valuationResults = await bulkSyncAssetValuations({
                    valuations: pendingValuations.map((val) => ({
                        localId: val.id,
                        assetLocalId: val.assetId,
                        date: val.date,
                        value: val.value,
                        source: val.source,
                        note: val.note,
                        createdAt: val.createdAt,
                        updatedAt: val.updatedAt,
                        deletedAt: val.deletedAt ?? undefined,
                    })),
                });

                if (valuationResults) {
                    for (const result of valuationResults) {
                        await assetService.markValuationAsSynced(
                            result.localId,
                            result.convexId as string
                        );
                    }
                    console.log(`Synced ${valuationResults.length} asset valuations`);
                }
            }

            // 2.3 Pull Remote Loans
            console.log('SyncManager: Pulling latest loans from Convex...');
            const remoteLoans = await convex.query((api as any).loans?.getLoans, {});

            if (remoteLoans) {
                const mappedLoans = remoteLoans.map((doc: any) => ({
                    id: doc.localId,
                    convexId: doc._id,
                    name: doc.name,
                    principal: doc.principal,
                    interestRate: doc.interestRate,
                    termMonths: doc.termMonths,
                    startDate: doc.startDate,
                    emi: doc.emi,
                    loanType: doc.loanType,
                    lender: doc.lender,
                    dueDay: doc.dueDay,
                    icon: doc.icon,
                    createdAt: doc.createdAt,
                    updatedAt: doc.updatedAt,
                    syncStatus: 'synced',
                }));

                await loanService.syncWithRemote(mappedLoans as any);
            }

            // 2.4 Pull Remote Loan Payments
            console.log('SyncManager: Pulling latest loan payments from Convex...');
            const remoteLoanPayments = await convex.query((api as any).loans?.getLoanPayments, {});

            if (remoteLoanPayments) {
                const mappedPayments = remoteLoanPayments.map((doc: any) => ({
                    id: doc.localId,
                    convexId: doc._id,
                    loanId: doc.loanLocalId,
                    amount: doc.amount,
                    date: doc.date,
                    principalPortion: doc.principalPortion,
                    interestPortion: doc.interestPortion,
                    feePortion: doc.feePortion,
                    isExtra: doc.isExtra,
                    note: doc.note,
                    createdAt: doc.createdAt,
                    updatedAt: doc.updatedAt,
                    deletedAt: doc.deletedAt,
                    syncStatus: 'synced',
                }));

                await loanService.syncPaymentsWithRemote(mappedPayments as any);
            }

            // 3. Deduplicate remote categories (one-time cleanup for existing duplicates)
            // This fixes the issue where both local seed + backend seed created two sets
            // of categories with different localIds.
            if (deduplicateCategories) {
                try {
                    const result = await deduplicateCategories({});
                    if (result.deletedCount > 0) {
                        console.log(`SyncManager: Deduplicated ${result.deletedCount} categories on server`);
                    }
                } catch (error: any) {
                    console.warn('SyncManager: Category deduplication failed:', error?.message);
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
