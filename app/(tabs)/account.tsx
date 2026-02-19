import { AssetOverview } from '@/components/assets';
import LoanOverview from '@/components/loans/LoanOverview';
import { AccountActionsSheet } from '@/components/transactions/AccountActionsSheet';
import { CreateEditAccountSheet } from '@/components/transactions/CreateEditAccountSheet';
import { Box, Text } from '@/components/ui';
import { useAccounts } from '@/hooks/useAccounts';
import { useAssets } from '@/hooks/useAssets';
import { AccountWithBalance } from '@/types/account';
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
    Alert,
    RefreshControl,
    ScrollView,
    StyleSheet,
    TouchableOpacity
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

/**
 * Account Screen
 * 
 * Displays net worth summary and manageable list of accounts/banks.
 */
export default function AccountScreen() {
    const { theme } = useUnistyles();
    const insets = useSafeAreaInsets();
    const { accounts, isLoading, refresh, createAccount, updateAccount, deleteAccount, adjustBalance } = useAccounts();
    const { netWorthSummary: assetSummary } = useAssets();

    // Bottom Sheet Visibility
    const [actionSheetVisible, setActionSheetVisible] = useState(false);
    const [createEditVisible, setCreateEditVisible] = useState(false);
    const [sheetMode, setSheetMode] = useState<'create' | 'edit' | 'adjust'>('create');
    const [selectedAccount, setSelectedAccount] = useState<AccountWithBalance | null>(null);
    const [activeTab, setActiveTab] = useState<'accounts' | 'loan' | 'asset' | 'goals'>('accounts');

    const netWorth = useMemo(() => {
        const accountsTotal = accounts.reduce((acc, curr) => acc + curr.balance, 0);
        const assetsTotal = assetSummary?.totalAssets || 0;
        return accountsTotal + assetsTotal;
    }, [accounts, assetSummary]);

    const tabs = [
        { id: 'accounts', label: 'Accounts', icon: 'wallet-outline' },
        { id: 'loan', label: 'Loan', icon: 'cash-outline' },
        { id: 'asset', label: 'Asset', icon: 'trending-up-outline' },
        { id: 'goals', label: 'Goals', icon: 'trophy-outline' },
    ] as const;

    const filteredAccounts = useMemo(() => {
        if (activeTab === 'accounts') return accounts;
        // Placeholder: currently all accounts are in 'accounts' category
        // In the future, accounts might have a 'type' property
        return [];
    }, [accounts, activeTab]);

    const handleDelete = (account: AccountWithBalance) => {
        Alert.alert(
            'Delete Account',
            `Are you sure you want to delete ${account.name}? This will unlink all associated transactions.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteAccount(account.id);
                            setActionSheetVisible(false);
                        } catch (error) {
                            console.error('Failed to delete account:', error);
                        }
                    }
                },
            ]
        );
    };

    const handleAccountPress = (account: AccountWithBalance) => {
        setSelectedAccount(account);
        setActionSheetVisible(true);
    };

    const openCreate = () => {
        setSheetMode('create');
        setSelectedAccount(null);
        setCreateEditVisible(true);
    };

    const openEdit = () => {
        setActionSheetVisible(false);
        setSheetMode('edit');
        setCreateEditVisible(true);
    };

    const openAdjust = () => {
        setActionSheetVisible(false);
        setSheetMode('adjust');
        setCreateEditVisible(true);
    };

    return (
        <Box flex={1} bg="background" style={{ paddingTop: insets.top }}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl refreshing={isLoading} onRefresh={refresh} />
                }
            >
                {/* Net Worth Summary */}
                <Box p="xl" bg="surface" style={[styles.summaryCard, { borderRadius: theme.radii.card, shadowColor: theme.colors.shadow }]}>
                    <Text variant="body" color="tertiary" mb="xs" style={{ letterSpacing: 0.5 }}>TOTAL NET WORTH</Text>
                    <Text variant="display" weight="bold" color="textHeading">
                        PKR {netWorth.toLocaleString()}
                    </Text>
                    <Box row align="center" mt="md">
                        <Box bg="primary" style={styles.indicator} />
                        <Text variant="caption" color="primary" weight="semibold">
                            {accounts.length} Active Accounts
                        </Text>
                    </Box>
                </Box>

                {/* Tabs Selection */}
                <Box px="md" mt="sm" row style={styles.tabsContainer}>
                    {tabs.map((tab) => {
                        const isActive = activeTab === tab.id;
                        return (
                            <TouchableOpacity
                                key={tab.id}
                                onPress={() => setActiveTab(tab.id as any)}
                                activeOpacity={0.7}
                                style={[
                                    styles.tabItem,
                                    {
                                        backgroundColor: isActive ? theme.colors.primary : theme.colors.surface,
                                        borderColor: isActive ? theme.colors.primary : theme.colors.border,
                                    }
                                ]}
                            >
                                <Ionicons
                                    name={tab.icon as any}
                                    size={14}
                                    color={isActive ? theme.colors.textOnActiveTab : theme.colors.tertiary}
                                />
                                <Text
                                    variant="caption"
                                    weight={isActive ? "bold" : "medium"}
                                    ml="xs"
                                    style={{
                                        color: isActive ? theme.colors.textOnActiveTab : theme.colors.tertiary,
                                        fontSize: 11 // Slightly smaller to ensure fit
                                    }}
                                >
                                    {tab.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </Box>

                {/* Loan Tab — renders dedicated LoanOverview */}
                {activeTab === 'loan' && (
                    <LoanOverview />
                )}

                {/* Accounts Tab Content */}
                {activeTab === 'accounts' && (
                    <>
                        {/* Accounts Header */}
                        <Box row justify="space-between" align="center" mt="xl" mb="md" px="md">
                            <Text variant="heading" weight="bold">
                                Accounts
                            </Text>
                            <TouchableOpacity onPress={openCreate}>
                                <Ionicons name="add-circle" size={32} color={theme.colors.primary} />
                            </TouchableOpacity>
                        </Box>

                        {/* Account List */}
                        {filteredAccounts.length === 0 && !isLoading && (
                            <Box center p="xxl">
                                <Ionicons name="wallet-outline" size={64} color={theme.colors.border} />
                                <Text color="tertiary" mt="md" center>
                                    No accounts found. Add one to get started!
                                </Text>
                            </Box>
                        )}

                        {filteredAccounts.map((item) => (
                            <TouchableOpacity
                                key={item.id}
                                activeOpacity={0.7}
                                onPress={() => handleAccountPress(item)}
                            >
                                <Box
                                    row
                                    align="center"
                                    p="lg"
                                    mb="sm"
                                    mx="md"
                                    bg="surface"
                                    style={{ borderRadius: theme.radii.card }}
                                >
                                    <Box center style={[styles.iconBox, { backgroundColor: theme.colors.background }]}>
                                        <Text style={{ fontSize: 24 }}>{item.icon || '🏦'}</Text>
                                    </Box>
                                    <Box flex={1} ml="md">
                                        <Text variant="subheading" weight="bold" color="textHeading">{item.name}</Text>
                                        <Text variant="caption" color="tertiary">
                                            PKR {item.balance.toLocaleString()}
                                        </Text>
                                    </Box>
                                    <Ionicons name="ellipsis-horizontal-circle" size={24} color={theme.colors.primary} />
                                </Box>
                            </TouchableOpacity>
                        ))}
                    </>
                )}

                {/* Asset Tab — renders dedicated AssetOverview */}
                {activeTab === 'asset' && (
                    <AssetOverview />
                )}

                {/* Placeholder for Goals tab */}
                {activeTab === 'goals' && (
                    <Box center p="xxl">
                        <Ionicons
                            name="trophy-outline"
                            size={64}
                            color={theme.colors.border}
                        />
                        <Text color="tertiary" mt="md" center>
                            No goals found.
                        </Text>
                    </Box>
                )}

                <Box height={100} />
            </ScrollView>

            <AccountActionsSheet
                visible={actionSheetVisible}
                onClose={() => setActionSheetVisible(false)}
                account={selectedAccount}
                onEdit={openEdit}
                onAdjustBalance={openAdjust}
                onDelete={() => selectedAccount && handleDelete(selectedAccount)}
            />

            <CreateEditAccountSheet
                visible={createEditVisible}
                onClose={() => setCreateEditVisible(false)}
                mode={sheetMode}
                account={selectedAccount}
                onCreate={createAccount}
                onUpdate={updateAccount}
                onAdjust={adjustBalance}
            />
        </Box>
    );
}

const styles = StyleSheet.create({
    scrollContent: {
        paddingBottom: 20,
    },
    summaryCard: {
        margin: 16,
        padding: 24,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 3,
    },
    indicator: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 8,
    },
    iconBox: {
        width: 50,
        height: 50,
        borderRadius: 16, // Smoother than 25 (circle)
    },
    tabsContainer: {
        gap: 6,
    },
    tabItem: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 4,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 1,
    },
});
