/**
 * AccountActionsSheet
 * 
 * Bottom sheet providing actions for a selected account:
 * - Adjust Balance
 * - Edit Account
 * - Delete Account
 */

import { Box, FluentEmoji, Text } from '@/components/ui';
import { AccountWithBalance } from '@/types/account';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import {
    Modal,
    Pressable,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

interface AccountActionsSheetProps {
    visible: boolean;
    onClose: () => void;
    account: AccountWithBalance | null;
    onEdit: () => void;
    onAdjustBalance: () => void;
    onDelete: () => void;
}

export const AccountActionsSheet: React.FC<AccountActionsSheetProps> = ({
    visible,
    onClose,
    account,
    onEdit,
    onAdjustBalance,
    onDelete,
}) => {
    const { theme } = useUnistyles();
    const insets = useSafeAreaInsets();

    if (!account) return null;

    const handleAction = (action: () => void) => {
        Haptics.selectionAsync();
        action();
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
                            borderTopLeftRadius: 32,
                            borderTopRightRadius: 32,
                            paddingBottom: Math.max(insets.bottom, 24),
                            shadowColor: theme.colors.shadow,
                        },
                    ]}
                >
                    {/* Handle */}
                    <Box center mt="xs" mb="md">
                        <View style={[styles.handle, { backgroundColor: theme.colors.border }]} />
                    </Box>

                    {/* Header */}
                    <Box center mb="xl">
                        <Box center style={[styles.iconContainer, { backgroundColor: theme.colors.background }]}>
                            <FluentEmoji emoji={account.icon} size={32} />
                        </Box>
                        <Text variant="heading" weight="bold" mt="sm">
                            {account.name}
                        </Text>
                        <Text variant="body" color="tertiary" mt="xs">
                            PKR {account.balance.toLocaleString()}
                        </Text>
                    </Box>

                    {/* Actions */}
                    <Box gap="md">
                        <TouchableOpacity
                            onPress={() => handleAction(onAdjustBalance)}
                            style={[styles.actionRow, { backgroundColor: theme.colors.background }]}
                        >
                            <Box row align="center">
                                <Box center style={[styles.miniIcon, { backgroundColor: theme.colors.primary }]}>
                                    <Ionicons name="swap-horizontal" size={20} color={theme.colors.surface} />
                                </Box>
                                <Text weight="semibold" ml="md" flex={1}>Adjust Balance</Text>
                                <Ionicons name="chevron-forward" size={20} color={theme.colors.tertiary} />
                            </Box>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => handleAction(onEdit)}
                            style={[styles.actionRow, { backgroundColor: theme.colors.background }]}
                        >
                            <Box row align="center">
                                <Box center style={[styles.miniIcon, { backgroundColor: theme.colors.border }]}>
                                    <Ionicons name="create-outline" size={20} color={theme.colors.textHeading} />
                                </Box>
                                <Text weight="semibold" ml="md" flex={1}>Edit Account</Text>
                                <Ionicons name="chevron-forward" size={20} color={theme.colors.tertiary} />
                            </Box>
                        </TouchableOpacity>

                        <Box height={1} bg="border" my="xs" />

                        <TouchableOpacity
                            onPress={() => handleAction(onDelete)}
                            style={[styles.actionRow, { backgroundColor: theme.colors.background }]}
                        >
                            <Box row align="center">
                                <Box center style={[styles.miniIcon, { backgroundColor: theme.colors.errorSurface }]}>
                                    <Ionicons name="trash-outline" size={20} color={theme.colors.error} />
                                </Box>
                                <Text weight="semibold" color="error" ml="md" flex={1}>Delete Account</Text>
                                <Ionicons name="chevron-forward" size={20} color={theme.colors.tertiary} />
                            </Box>
                        </TouchableOpacity>
                    </Box>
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
        backgroundColor: 'rgba(0,0,0,0.4)',
    },
    sheet: {
        paddingTop: 12,
        paddingHorizontal: 24,
        elevation: 24,
        shadowOffset: { width: 0, height: -10 },
        shadowOpacity: 0.15,
        shadowRadius: 20,
    },
    handle: {
        width: 40,
        height: 4,
        borderRadius: 2,
    },
    iconContainer: {
        width: 72,
        height: 72,
        borderRadius: 24,
    },
    actionRow: {
        padding: 16,
        borderRadius: 20,
    },
    miniIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
    },
});
