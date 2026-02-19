/**
 * AccountPickerSheet
 * 
 * Bottom sheet for picking an account or creating a new one inline.
 */

import { Box, FluentEmoji, Text } from '@/components/ui';
import { AccountWithBalance } from '@/types/account';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import {
    FlatList,
    Modal,
    Pressable,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

interface AccountPickerSheetProps {
    visible: boolean;
    onClose: () => void;
    accounts: AccountWithBalance[];
    selectedAccountId?: string;
    onSelect: (account: AccountWithBalance) => void;
    onAddNew: () => void;
    noModal?: boolean;
}

export const AccountPickerSheet: React.FC<AccountPickerSheetProps> = ({
    visible,
    onClose,
    accounts,
    selectedAccountId,
    onSelect,
    onAddNew,
    noModal = false,
}) => {
    const { theme } = useUnistyles();
    const insets = useSafeAreaInsets();

    const renderContent = () => (
        <Box flex={1} justify="flex-end">
            <Pressable style={styles.backdrop} onPress={onClose} />
            <Box
                bg="surface"
                style={[
                    styles.sheet,
                    {
                        borderTopLeftRadius: 32,
                        borderTopRightRadius: 32,
                        maxHeight: '85%',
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
                <Box row justify="space-between" align="center" mb="xl" px="sm">
                    <Text variant="subheading" weight="bold">
                        Select Account
                    </Text>
                    <TouchableOpacity
                        onPress={onClose}
                        style={[styles.closeButton, { backgroundColor: theme.colors.background }]}
                    >
                        <Ionicons name="close" size={20} color={theme.colors.textBody} />
                    </TouchableOpacity>
                </Box>

                {/* List */}
                <FlatList
                    data={accounts}
                    keyExtractor={(item) => item.id}
                    showsVerticalScrollIndicator={false}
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
                                        borderWidth: isSelected ? 1 : 1, // Redesign: consistent 1px
                                        backgroundColor: isSelected ? theme.colors.background : 'transparent',
                                        borderRadius: 16,
                                    },
                                ]}
                            >
                                <Box row align="center">
                                    <Box center style={[styles.iconBox, { backgroundColor: theme.colors.background }]}>
                                        <FluentEmoji emoji={item.icon || '🏦'} size={20} />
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
                    contentContainerStyle={{ paddingBottom: 24 }}
                />

                {/* Sticky Footer Add New */}
                <Box mt="md">
                    <TouchableOpacity
                        onPress={() => {
                            onClose();
                            onAddNew();
                        }}
                        style={[styles.addItemRow, { borderColor: theme.colors.primary, borderStyle: 'dashed' }]}
                    >
                        <Ionicons name="add-circle-outline" size={20} color={theme.colors.primary} />
                        <Text color="primary" weight="semibold" ml="sm">Add New Account</Text>
                    </TouchableOpacity>
                </Box>
            </Box>
        </Box>
    );

    if (noModal) {
        if (!visible) return null;
        return (
            <View style={[StyleSheet.absoluteFill, { zIndex: 100 }]}>
                {renderContent()}
            </View>
        );
    }

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            {renderContent()}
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
    closeButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    addItemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderWidth: 1.5,
        borderRadius: 16,
        justifyContent: 'center',
    },
    accountRow: {
        padding: 16,
        borderWidth: 1,
        marginBottom: 12,
    },
    iconBox: {
        width: 44,
        height: 44,
        borderRadius: 12,
    },
});
