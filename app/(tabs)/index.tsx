/**
 * Home Screen - Transaction Dashboard
 * 
 * Main screen showing transaction list, balance summary, and FAB for adding transactions.
 */

import { AddTransactionSheet, FAB, TransactionList } from '@/components/transactions';
import { Box, IconSymbol, Text } from '@/components/ui';
import { useTransactions } from '@/hooks/useTransactions';
import { useUserSync } from '@/hooks/useUserSync';
import { categoryService } from '@/services/categoryService';
import { syncManager, useSyncManager } from '@/services/syncManager';
import { transactionCache } from '@/services/transactionCache';
import { transactionService } from '@/services/transactionService';
import { useAuth, useUser } from '@clerk/clerk-expo';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

export default function HomeScreen() {
  const { theme } = useUnistyles();
  const [sheetVisible, setSheetVisible] = useState(false);
  const { transactions, isLoading, addTransaction, refresh } = useTransactions();
  const { isOnline, isSyncing } = useSyncManager();
  const { signOut } = useAuth();
  const { user } = useUser();
  const { syncUser, resetSync } = useUserSync();

  const handleLogout = async () => {
    try {
      console.log("Logging out...");

      // Clear all local state
      transactionCache.clear();
      syncManager.resetSyncState();
      resetSync();

      // Wipe local database (Security)
      await transactionService.clearAllTransactions();
      await categoryService.clearAllCategories();
      const { accountService } = require('@/services/accountService');
      await accountService.clearAllAccounts();

      await signOut();
      console.log("Logout complete");
    } catch (error) {
      console.error("Logout failed", error);
      Alert.alert("Logout Error", "Something went wrong while signing out.");
    }
  };

  const handleSyncUser = async () => {
    console.log("Manual sync triggered - user:", user?.id);
    try {
      await syncUser();
      Alert.alert("Sync Complete", "Check console logs and Convex dashboard for results.");
    } catch (error) {
      console.error("Manual sync failed:", error);
      Alert.alert("Sync Failed", String(error));
    }
  };

  // Calculate balance summary
  const summary = useMemo(() => {
    const income = transactions
      .filter((tx) => tx.type === 'income')
      .reduce((sum, tx) => sum + tx.amount, 0);

    const expenses = transactions
      .filter((tx) => tx.type === 'expense')
      .reduce((sum, tx) => sum + tx.amount, 0);

    const balance = income - expenses;

    return { income, expenses, balance };
  }, [transactions]);

  if (isLoading) {
    return (
      <Box flex={1} center bg="background">
        <ActivityIndicator
          testID="home-loading-indicator"
          size="large"
          color={theme.colors.primary}
        />
      </Box>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header with Balance Summary */}
      <Box bg="primary" pt="xl" pb="lg" px="lg">
        <Box row justify="space-between" align="center" mb="md">
          <Text variant="heading" weight="bold" color="secondary">
            MoneyStack
          </Text>
          <Box row align="center" gap="xs">
            {!isOnline && (
              <Box
                testID="offline-indicator"
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: theme.colors.error,
                }}
              />
            )}
            {isSyncing && (
              <ActivityIndicator size="small" color={theme.colors.secondary} />
            )}
            <TouchableOpacity
              testID="sync-button"
              onPress={handleSyncUser}
              style={{ padding: 8 }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <IconSymbol name="arrow.trianglehead.2.clockwise.rotate.90" size={24} color={theme.colors.secondary} />
            </TouchableOpacity>
            <TouchableOpacity
              testID="sign-out-button"
              onPress={handleLogout}
              style={{ padding: 8 }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <IconSymbol name="arrow.right.to.line" size={24} color={theme.colors.secondary} />
            </TouchableOpacity>
          </Box>
        </Box>

        {/* Balance Card */}
        <Box
          bg="surface"
          p="lg"
          style={{
            borderRadius: theme.radii.card,
          }}
        >
          <Text variant="caption" color="tertiary" style={{ marginBottom: 4 }}>
            Total Balance
          </Text>
          <Text
            variant="display"
            weight="bold"
            style={{
              color:
                summary.balance >= 0
                  ? theme.colors.primary
                  : theme.colors.error,
              marginBottom: 16,
            }}
          >
            PKR {summary.balance.toLocaleString()}
          </Text>

          <Box row justify="space-between">
            <Box>
              <Text variant="caption" color="tertiary">
                Income
              </Text>
              <Text variant="subheading" weight="semibold" color="primary">
                +{summary.income.toLocaleString()}
              </Text>
            </Box>
            <Box>
              <Text variant="caption" color="tertiary">
                Expenses
              </Text>
              <Text variant="subheading" weight="semibold" color="error">
                -{summary.expenses.toLocaleString()}
              </Text>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Transaction List */}
      <Box flex={1}>
        <TransactionList
          transactions={transactions}
          isLoading={isLoading}
          isRefreshing={false}
          isLoadingMore={false}
          onRefresh={refresh}
          onLoadMore={() => { }}
        />
      </Box>

      {/* FAB */}
      <FAB onPress={() => setSheetVisible(true)} />

      {/* Add Transaction Sheet */}
      <AddTransactionSheet
        visible={sheetVisible}
        onClose={() => setSheetVisible(false)}
        onSubmit={addTransaction}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
