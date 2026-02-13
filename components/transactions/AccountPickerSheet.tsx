/**
 * AccountPickerSheet
 * 
 * Bottom sheet for picking an account or creating a new one inline.
 */

import { Box, Input, Text } from '@/components/ui';
import { AccountWithBalance } from '@/types/account';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import {
    FlatList,
    Modal,
    Pressable,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface AccountPickerSheetProps {
    visible: boolean;
    onClose: () => void;
    accounts: AccountWithBalance[];
    selectedAccountId?: string;
    onSelect: (account: AccountWithBalance) => void;
    onCreateAccount: (name: string) => Promise<void>;
}

export const AccountPickerSheet: React.FC<AccountPickerSheetProps> = ({
    visible,
    onClose,
    accounts,
    selectedAccountId,
    onSelect,
    onCreateAccount,
}) => {
    const { theme } = useUnistyles();
    const [isCreating, setIsCreating] = useState(false);
    const [newAccountName, setNewAccountName] = useState('');

    const handleCreate = async () => {
        if (!newAccountName.trim()) return;
        try {
            await onCreateAccount(newAccountName.trim());
            setNewAccountName('');
            setIsCreating(false);
        } catch (error) {
            console.error('Failed to create account:', error);
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <Box flex={1} justify="flex-end">
                <Pressable style={styles.backdrop} onPress={onClose} />
                <Box
                    bg="surface"
                    style={[
                        styles.sheet,
                        {
                            borderTopLeftRadius: theme.radii.card,
                            borderTopRightRadius: theme.radii.card,
                            maxHeight: '70%',
                        },
                    ]}
                >
                    {/* Header */}
                    <Box row justify="space-between" align="center" mb="lg">
                        <Text variant="subheading" weight="bold">
                            Select Account
                        </Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color={theme.colors.textHeading} />
                        </TouchableOpacity>
                    </Box>

                    {/* Inline Create Form */}
                    {isCreating ? (
                        <Box mb="lg" p="md" style={{ borderRadius: theme.radii.card, backgroundColor: theme.colors.background }}>
                            <Text variant="caption" color="tertiary" mb="xs">New Account Name</Text>
                            <Box row align="center" gap="sm">
                                <Input
                                    label="Account Name"
                                    value={newAccountName}
                                    onChangeText={setNewAccountName}
                                    placeholder="Enter bank name..."
                                    style={{ flex: 1 }}
                                    autoFocus
                                    noMargin
                                />
                                <TouchableOpacity
                                    onPress={handleCreate}
                                    style={[styles.createIconButton, { backgroundColor: theme.colors.primary }]}
                                >
                                    <Ionicons name="checkmark" size={20} color={theme.colors.secondary} />
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => setIsCreating(false)}>
                                    <Ionicons name="close-circle" size={28} color={theme.colors.error} />
                                </TouchableOpacity>
                            </Box>
                        </Box>
                    ) : (
                        <TouchableOpacity
                            onPress={() => setIsCreating(true)}
                            style={[styles.addItemRow, { borderColor: theme.colors.border, borderStyle: 'dashed' }]}
                        >
                            <Ionicons name="add-circle-outline" size={20} color={theme.colors.primary} />
                            <Text color="primary" weight="semibold" ml="sm">Add New Account</Text>
                        </TouchableOpacity>
                    )}

                    {/* List */}
                    <FlatList
                        data={accounts}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => {
                            const isSelected = item.id === selectedAccountId;
                            return (
                                <TouchableOpacity
                                    onPress={() => {
                                        Haptics.selectionAsync();
                                        onSelect(item);
                                        onClose();
                                    }}
                                    style={[
                                        styles.accountRow,
                                        {
                                            borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                                            backgroundColor: isSelected ? theme.colors.background : 'transparent',
                                            borderRadius: theme.radii.small,
                                        },
                                    ]}
                                >
                                    <Box row align="center">
                                        <Box center style={[styles.iconBox, { backgroundColor: theme.colors.background }]}>
                                            <Text style={{ fontSize: 20 }}>{item.icon || '🏦'}</Text>
                                        </Box>
                                        <Box ml="md" flex={1}>
                                            <Text weight="semibold" color="textHeading">{item.name}</Text>
                                            <Text variant="caption" color="tertiary">Balance: PKR {item.balance.toLocaleString()}</Text>
                                        </Box>
                                        {isSelected && (
                                            <Ionicons name="checkmark-circle" size={24} color={theme.colors.primary} />
                                        )}
                                    </Box>
                                </TouchableOpacity>
                            );
                        }}
                        contentContainerStyle={{ paddingBottom: 20 }}
                    />
                </Box>
            </Box>
        </Modal>
    );
};

const styles = StyleSheet.create({
    backdrop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    sheet: {
        padding: 24,
    },
    addItemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderWidth: 1,
        borderRadius: 12,
        marginBottom: 16,
        justifyContent: 'center',
    },
    accountRow: {
        padding: 16,
        borderWidth: 1,
        marginBottom: 8,
    },
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: 20,
    },
    createIconButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    }
});
