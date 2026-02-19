/**
 * CreateEditAccountSheet
 * 
 * Unified bottom sheet for:
 * - Creating a new account
 * - Editing an existing account
 * - Adjusting account balance
 */

import { Box, FluentEmoji, Input, Text } from '@/components/ui';
import { AccountWithBalance, CreateAccountInput, UpdateAccountInput } from '@/types/account';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

const ACCOUNT_ICONS = ['🏦', '🏧', '💳', '💵', '📱', '🏪', '💰', '🐖', '🏢', '💼'];

interface CreateEditAccountSheetProps {
    visible: boolean;
    onClose: () => void;
    mode: 'create' | 'edit' | 'adjust';
    account?: AccountWithBalance | null;
    onCreate?: (input: CreateAccountInput) => Promise<any>;
    onUpdate?: (id: string, input: UpdateAccountInput) => Promise<any>;
    onAdjust?: (id: string, amount: number, type: 'income' | 'expense') => Promise<any>;
}

export const CreateEditAccountSheet: React.FC<CreateEditAccountSheetProps> = ({
    visible,
    onClose,
    mode,
    account,
    onCreate,
    onUpdate,
    onAdjust,
}) => {
    const { theme } = useUnistyles();
    const insets = useSafeAreaInsets();

    const [name, setName] = useState('');
    const [icon, setIcon] = useState('🏦');
    const [initialBalance, setInitialBalance] = useState('');

    // Adjustment state
    const [adjustAmount, setAdjustAmount] = useState('');
    const [adjustType, setAdjustType] = useState<'income' | 'expense'>('income');

    useEffect(() => {
        if (visible) {
            if (account && mode === 'edit') {
                setName(account.name);
                setIcon(account.icon || '🏦');
            } else if (mode === 'create') {
                setName('');
                setIcon('🏦');
                setInitialBalance('');
            } else if (mode === 'adjust') {
                setAdjustAmount('');
                setAdjustType('income');
            }
        }
    }, [visible, account, mode]);

    const handleSave = async () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        try {
            if (mode === 'create' && onCreate) {
                await onCreate({
                    name: name.trim(),
                    icon,
                    initialBalance: initialBalance ? parseFloat(initialBalance) : 0,
                });
            } else if (mode === 'edit' && account && onUpdate) {
                await onUpdate(account.id, {
                    name: name.trim(),
                    icon,
                });
            } else if (mode === 'adjust' && account && onAdjust) {
                const amount = parseFloat(adjustAmount);
                if (amount > 0) {
                    await onAdjust(account.id, amount, adjustType);
                }
            }
            onClose();
        } catch (error) {
            console.error('Failed to save account:', error);
        }
    };

    const isFormValid = () => {
        if (mode === 'adjust') {
            return parseFloat(adjustAmount) > 0;
        }
        return name.trim().length > 0;
    };

    const renderAdjustForm = () => (
        <Box gap="lg">
            <Box row gap="sm">
                <TouchableOpacity
                    style={[
                        styles.toggleButton,
                        {
                            backgroundColor: adjustType === 'income' ? theme.colors.primary : theme.colors.background,
                            borderColor: theme.colors.border,
                            borderWidth: adjustType === 'income' ? 0 : 1
                        }
                    ]}
                    onPress={() => setAdjustType('income')}
                >
                    <Text weight="bold" color={adjustType === 'income' ? 'textOnActiveTab' : 'textBody'}>Add Money</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[
                        styles.toggleButton,
                        {
                            backgroundColor: adjustType === 'expense' ? theme.colors.expense : theme.colors.background,
                            borderColor: theme.colors.border,
                            borderWidth: adjustType === 'expense' ? 0 : 1
                        }
                    ]}
                    onPress={() => setAdjustType('expense')}
                >
                    <Text weight="bold" color={adjustType === 'expense' ? 'surface' : 'textBody'}>Withdraw</Text>
                </TouchableOpacity>
            </Box>

            <Box>
                <Text variant="body" color="tertiary" mb="xs">Amount</Text>
                <Box row align="center" style={[styles.inputContainer, { borderColor: theme.colors.border }]}>
                    <Text variant="heading" weight="bold" color="tertiary" mr="sm">₨</Text>
                    <Input
                        value={adjustAmount}
                        onChangeText={setAdjustAmount}
                        placeholder="0.00"
                        keyboardType="numeric"
                        noMargin
                        borderless
                        style={{ flex: 1, fontSize: 20 }}
                        autoFocus
                    />
                </Box>
            </Box>
        </Box>
    );

    const renderAccountForm = () => (
        <Box gap="lg">
            {/* Icon Picker */}
            <Box>
                <Text variant="body" color="tertiary" mb="sm">Choose Icon</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                    {ACCOUNT_ICONS.map((item) => (
                        <TouchableOpacity
                            key={item}
                            onPress={() => {
                                Haptics.selectionAsync();
                                setIcon(item);
                            }}
                            style={[
                                styles.iconOption,
                                {
                                    backgroundColor: icon === item ? theme.colors.primary : theme.colors.background,
                                    borderColor: theme.colors.border
                                }
                            ]}
                        >
                            <FluentEmoji emoji={item} size={24} />
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </Box>

            {/* Name Input */}
            <Box>
                <Text variant="body" color="tertiary" mb="xs">Account Name</Text>
                <Box row align="center" style={[styles.inputContainer, { borderColor: theme.colors.border }]}>
                    <Box mr="sm">
                        <Ionicons name="wallet-outline" size={24} color={theme.colors.tertiary} />
                    </Box>
                    <Input
                        value={name}
                        onChangeText={setName}
                        placeholder="e.g. HBL Savings"
                        noMargin
                        borderless
                        style={{ flex: 1 }}
                        autoFocus={mode === 'create'}
                    />
                </Box>
            </Box>

            {/* Initial Balance (Create mode only) */}
            {mode === 'create' && (
                <Box>
                    <Text variant="body" color="tertiary" mb="xs">Initial Balance (Optional)</Text>
                    <Box row align="center" style={[styles.inputContainer, { borderColor: theme.colors.border }]}>
                        <Text variant="heading" weight="bold" color="tertiary" mr="sm">₨</Text>
                        <Input
                            value={initialBalance}
                            onChangeText={setInitialBalance}
                            placeholder="0.00"
                            keyboardType="numeric"
                            noMargin
                            borderless
                            style={{ flex: 1 }}
                        />
                    </Box>
                </Box>
            )}
        </Box>
    );

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <Box flex={1}>
                <Pressable style={styles.backdrop} onPress={onClose} />
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={{ flex: 1, justifyContent: 'flex-end' }}
                >
                    <Box
                        bg="surface"
                        style={[
                            styles.sheet,
                            {
                                height: mode === 'adjust' ? '50%' : '75%',
                                borderTopLeftRadius: 32,
                                borderTopRightRadius: 32,
                                paddingBottom: Math.max(insets.bottom, 24),
                                shadowColor: theme.colors.shadow,
                            },
                        ]}
                    >
                        {/* Handle */}
                        <Box center mt="xs" mb="lg">
                            <View style={[styles.handle, { backgroundColor: theme.colors.border }]} />
                        </Box>

                        {/* Header */}
                        <Box row justify="space-between" align="center" mb="xl">
                            <Text variant="heading" weight="bold">
                                {mode === 'create' ? 'Add New Account' : mode === 'edit' ? 'Edit Account' : 'Adjust Balance'}
                            </Text>
                            <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: theme.colors.border }]}>
                                <Ionicons name="close" size={20} color={theme.colors.textHeading} />
                            </TouchableOpacity>
                        </Box>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            {mode === 'adjust' ? renderAdjustForm() : renderAccountForm()}
                        </ScrollView>

                        {/* Sticky Footer Actions */}
                        <Box row gap="md" mt="xl">
                            <TouchableOpacity
                                onPress={onClose}
                                style={[styles.footerBtn, { flex: 0.4, backgroundColor: theme.colors.background, borderWidth: 1, borderColor: theme.colors.border }]}
                            >
                                <Text weight="semibold">Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={handleSave}
                                disabled={!isFormValid()}
                                style={[
                                    styles.footerBtn,
                                    {
                                        flex: 1,
                                        backgroundColor: isFormValid() ? (mode === 'adjust' && adjustType === 'expense' ? theme.colors.expense : theme.colors.primary) : theme.colors.border
                                    }
                                ]}
                            >
                                <Text weight="bold" color={isFormValid() ? (mode === 'adjust' && adjustType === 'expense' ? 'surface' : 'textOnActiveTab') : 'tertiary'}>
                                    {mode === 'adjust' ? 'Confirm Adjustment' : mode === 'edit' ? 'Save Changes' : 'Create Account'}
                                </Text>
                            </TouchableOpacity>
                        </Box>
                    </Box>
                </KeyboardAvoidingView>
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
    closeBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    inputContainer: {
        height: 56,
        borderWidth: 1,
        borderRadius: 16,
        paddingHorizontal: 16,
    },
    iconOption: {
        width: 56,
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
    },
    toggleButton: {
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 12,
        flex: 1,
        alignItems: 'center',
    },
    footerBtn: {
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    }
});
