import { AccountActionsSheet } from '@/components/transactions/AccountActionsSheet';
import { CreateEditAccountSheet } from '@/components/transactions/CreateEditAccountSheet';
import { Box, Text } from '@/components/ui';
import { useAccounts } from '@/hooks/useAccounts';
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

    // Bottom Sheet Visibility
    const [actionSheetVisible, setActionSheetVisible] = useState(false);
    const [createEditVisible, setCreateEditVisible] = useState(false);
    const [sheetMode, setSheetMode] = useState<'create' | 'edit' | 'adjust'>('create');
    const [selectedAccount, setSelectedAccount] = useState<AccountWithBalance | null>(null);

    const netWorth = useMemo(() => {
        return accounts.reduce((acc, curr) => acc + curr.balance, 0);
    }, [accounts]);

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

                {/* Accounts Header */}
                <Box row justify="space-between" align="center" mt="xl" mb="md" px="md">
                    <Text variant="heading" weight="bold">Accounts</Text>
                    <TouchableOpacity onPress={openCreate}>
                        <Ionicons name="add-circle" size={32} color={theme.colors.primary} />
                    </TouchableOpacity>
                </Box>

                {/* Account List */}
                {accounts.length === 0 && !isLoading && (
                    <Box center p="xxl">
                        <Ionicons name="wallet-outline" size={64} color={theme.colors.border} />
                        <Text color="tertiary" mt="md">No accounts found. Add one to get started!</Text>
                    </Box>
                )}

                {accounts.map((item) => (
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
});
