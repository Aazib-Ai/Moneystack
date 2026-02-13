import { Box, Input, Text } from '@/components/ui';
import { useAccounts } from '@/hooks/useAccounts';
import { AccountWithBalance } from '@/types/account';
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
    Alert,
    Modal,
    Pressable,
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

    const [isCreating, setIsCreating] = useState(false);
    const [newAccountName, setNewAccountName] = useState('');
    const [initialBalance, setInitialBalance] = useState('');

    // Account Actions State
    const [selectedAccount, setSelectedAccount] = useState<AccountWithBalance | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState('');

    // Balance Adjustment State
    const [isAdjusting, setIsAdjusting] = useState(false);
    const [adjustmentAmount, setAdjustmentAmount] = useState('');
    const [adjustmentType, setAdjustmentType] = useState<'income' | 'expense'>('income');

    const netWorth = useMemo(() => {
        return accounts.reduce((acc, curr) => acc + curr.balance, 0);
    }, [accounts]);

    const handleCreate = async () => {
        if (!newAccountName.trim()) return;
        try {
            await createAccount({
                name: newAccountName.trim(),
                initialBalance: initialBalance ? parseFloat(initialBalance) : 0
            });
            setNewAccountName('');
            setInitialBalance('');
            setIsCreating(false);
        } catch (error) {
            console.error('Failed to create account:', error);
        }
    };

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
                        } catch (error) {
                            console.error('Failed to delete account:', error);
                        }
                    }
                },
            ]
        );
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
                <Box p="xl" bg="surface" style={[styles.summaryCard, { borderRadius: theme.radii.card }]}>
                    <Text variant="body" color="tertiary" mb="xs">Total Net Worth</Text>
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
                    <TouchableOpacity onPress={() => setIsCreating(true)}>
                        <Ionicons name="add-circle" size={32} color={theme.colors.primary} />
                    </TouchableOpacity>
                </Box>

                {/* Inline Creation */}
                {isCreating && (
                    <Box mx="md" mb="lg" p="md" bg="surface" style={{ borderRadius: theme.radii.card }}>
                        <Text variant="subheading" weight="semibold" mb="md">Create New Account</Text>
                        <Input
                            label="Account Name"
                            value={newAccountName}
                            onChangeText={setNewAccountName}
                            placeholder="e.g. HBL Savings"
                            autoFocus
                        />
                        <Box height={12} />
                        <Input
                            label="Initial Balance (Optional)"
                            value={initialBalance}
                            onChangeText={setInitialBalance}
                            placeholder="0.00"
                            keyboardType="numeric"
                        />
                        <Box height={16} />
                        <Box row gap="sm">
                            <TouchableOpacity
                                onPress={handleCreate}
                                style={[styles.actionButton, { backgroundColor: theme.colors.primary, flex: 1 }]}
                            >
                                <Text color="secondary" weight="bold">Create Account</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => {
                                    setIsCreating(false);
                                    setNewAccountName('');
                                    setInitialBalance('');
                                }}
                                style={[styles.actionButton, { backgroundColor: theme.colors.border, flex: 0.5 }]}
                            >
                                <Text color="textBody">Cancel</Text>
                            </TouchableOpacity>
                        </Box>
                    </Box>
                )}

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
                        onPress={() => {
                            setSelectedAccount(item);
                            setEditName(item.name);
                        }}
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

            {/* Account Actions Modal */}
            <Modal
                visible={!!selectedAccount}
                transparent
                animationType="fade"
                onRequestClose={() => {
                    setSelectedAccount(null);
                    setIsEditing(false);
                    setIsAdjusting(false);
                }}
            >
                <Box flex={1} justify="center" align="center">
                    <Pressable
                        style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.5)' }]}
                        onPress={() => {
                            setSelectedAccount(null);
                            setIsEditing(false);
                            setIsAdjusting(false);
                        }}
                    />
                    <Box bg="surface" p="lg" m="lg" style={[styles.modalCard, { borderRadius: theme.radii.card, width: '90%', maxWidth: 400 }]}>
                        {selectedAccount && !isEditing && !isAdjusting && (
                            <>
                                <Box center mb="lg">
                                    <Text style={{ fontSize: 48, marginBottom: 12 }}>{selectedAccount.icon}</Text>
                                    <Text variant="heading" weight="bold" style={{ textAlign: 'center' }}>{selectedAccount.name}</Text>
                                    <Text variant="body" color="tertiary" mt="xs" style={{ textAlign: 'center' }}>
                                        Current Balance: PKR {selectedAccount.balance.toLocaleString()}
                                    </Text>
                                </Box>

                                <Box gap="md">
                                    <TouchableOpacity
                                        style={[styles.modalButton, { backgroundColor: theme.colors.primary }]}
                                        onPress={() => setIsAdjusting(true)}
                                    >
                                        <Text color="secondary" weight="bold">Adjust Balance</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.modalButton, { backgroundColor: theme.colors.background, borderWidth: 1, borderColor: theme.colors.border }]}
                                        onPress={() => setIsEditing(true)}
                                    >
                                        <Text color="textHeading" weight="medium">Edit Account</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.modalButton, { backgroundColor: theme.colors.errorSurface }]}
                                        onPress={() => {
                                            if (selectedAccount) {
                                                handleDelete(selectedAccount);
                                                setSelectedAccount(null);
                                            }
                                        }}
                                    >
                                        <Text color="error" weight="bold">Delete Account</Text>
                                    </TouchableOpacity>
                                </Box>
                            </>
                        )}

                        {isEditing && (
                            <>
                                <Text variant="subheading" weight="bold" mb="lg">Edit Account</Text>
                                <Input
                                    label="Account Name"
                                    value={editName}
                                    onChangeText={setEditName}
                                    autoFocus
                                />
                                <Box row gap="sm" mt="lg">
                                    <TouchableOpacity
                                        style={[styles.modalButton, { flex: 1, backgroundColor: theme.colors.primary }]}
                                        onPress={async () => {
                                            if (selectedAccount && editName.trim()) {
                                                await updateAccount(selectedAccount.id, { name: editName.trim() });
                                                setSelectedAccount(null);
                                                setIsEditing(false);
                                            }
                                        }}
                                    >
                                        <Text color="secondary" weight="bold">Save</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.modalButton, { flex: 1, backgroundColor: theme.colors.border }]}
                                        onPress={() => setIsEditing(false)}
                                    >
                                        <Text color="textBody">Cancel</Text>
                                    </TouchableOpacity>
                                </Box>
                            </>
                        )}

                        {isAdjusting && (
                            <>
                                <Text variant="subheading" weight="bold" mb="md">Adjust Balance</Text>
                                <Box row mb="md" gap="sm">
                                    {['income', 'expense'].map((t) => (
                                        <TouchableOpacity
                                            key={t}
                                            style={[
                                                styles.typeButton,
                                                {
                                                    backgroundColor: adjustmentType === t ? theme.colors.primary : theme.colors.border,
                                                    flex: 1
                                                }
                                            ]}
                                            onPress={() => setAdjustmentType(t as any)}
                                        >
                                            <Text color={adjustmentType === t ? 'secondary' : 'textBody'} weight="bold">
                                                {t === 'income' ? 'Add Money' : 'Withdraw'}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </Box>
                                <Input
                                    label="Amount"
                                    value={adjustmentAmount}
                                    onChangeText={setAdjustmentAmount}
                                    keyboardType="numeric"
                                    placeholder="0.00"
                                    autoFocus
                                />
                                <Box row gap="sm" mt="lg">
                                    <TouchableOpacity
                                        style={[styles.modalButton, { flex: 1, backgroundColor: theme.colors.primary }]}
                                        onPress={async () => {
                                            const amt = parseFloat(adjustmentAmount);
                                            if (selectedAccount && amt > 0) {
                                                await adjustBalance(selectedAccount.id, amt, adjustmentType, 'Manual Balance Adjustment');
                                                setSelectedAccount(null);
                                                setIsAdjusting(false);
                                                setAdjustmentAmount('');
                                            }
                                        }}
                                    >
                                        <Text color="secondary" weight="bold">Confirm</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.modalButton, { flex: 1, backgroundColor: theme.colors.border }]}
                                        onPress={() => setIsAdjusting(false)}
                                    >
                                        <Text color="textBody">Cancel</Text>
                                    </TouchableOpacity>
                                </Box>
                            </>
                        )}
                    </Box>
                </Box>
            </Modal>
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
        shadowColor: '#000',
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
        borderRadius: 25,
    },
    actionButton: {
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
    },
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalCard: {
        width: '85%',
        maxWidth: 400,
    },
    modalButton: {
        height: 48,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    typeButton: {
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
});
