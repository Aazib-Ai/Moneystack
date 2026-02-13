/**
 * AddTransactionSheet
 *
 * Premium animated bottom sheet for adding new transactions.
 * Uses react-native-reanimated for smooth spring-based entry/exit
 * and a polished neo-bank UI with gesture handle, segmented control,
 * and refined form elements.
 */

import { Box, Input, Text } from '@/components/ui';
import { useAccounts } from '@/hooks/useAccounts';
import { useCategories } from '@/hooks/useCategories';
import { AccountWithBalance } from '@/types/account';
import { Category } from '@/types/category';
import { CreateTransactionInput, TransactionType } from '@/types/transaction';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import Animated, {
    Easing,
    FadeIn,
    FadeOut,
    SlideInDown,
    SlideOutDown,
    useAnimatedStyle,
    useSharedValue,
    withSpring
} from 'react-native-reanimated';
import { useUnistyles } from 'react-native-unistyles';
import { AccountPickerSheet } from './AccountPickerSheet';
import { CategoryPickerSheet } from './CategoryPickerSheet';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const SPRING_CONFIG = {
    damping: 20,
    stiffness: 150,
    mass: 0.8,
    overshootClamping: false,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 2,
};

interface AddTransactionSheetProps {
    visible: boolean;
    onClose: () => void;
    onSubmit: (transaction: CreateTransactionInput) => Promise<void>;
}

export const AddTransactionSheet: React.FC<AddTransactionSheetProps> = ({
    visible,
    onClose,
    onSubmit,
}) => {
    const { theme } = useUnistyles();
    const { accounts, createAccount, refresh: refreshAccounts } = useAccounts();
    const { categories } = useCategories();

    // Form State
    const [type, setType] = useState<TransactionType>('expense');
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [selectedAccount, setSelectedAccount] = useState<AccountWithBalance | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

    // UI State
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [accountPickerVisible, setAccountPickerVisible] = useState(false);
    const [categoryPickerVisible, setCategoryPickerVisible] = useState(false);
    const [isSheetVisible, setIsSheetVisible] = useState(false);

    // Animation values
    const segmentIndicatorX = useSharedValue(0);
    const segmentWidth = useSharedValue(0);

    // Refresh accounts when sheet opens
    useEffect(() => {
        if (visible) {
            refreshAccounts();
        }
    }, [visible]);

    // Construct valid accounts map for fast lookup
    const validAccountIds = useMemo(() => new Set(accounts.map(a => a.id)), [accounts]);

    // Auto-select or re-validate account
    useEffect(() => {
        // If no accounts, clear selection
        if (accounts.length === 0) {
            setSelectedAccount(null);
            return;
        }

        // If no account selected, select first
        if (!selectedAccount) {
            setSelectedAccount(accounts[0]);
            return;
        }

        // If selected account is deleted (not in list), select first valid one
        if (!validAccountIds.has(selectedAccount.id)) {
            console.log('Selected account no longer valid, resetting partial state...');
            setSelectedAccount(accounts[0]);
        } else {
            // Update reference to get latest balance
            const updated = accounts.find(a => a.id === selectedAccount.id);
            if (updated) setSelectedAccount(updated);
        }
    }, [accounts, visible, validAccountIds]);

    // Derived Categories based on Type
    const filteredCategories = useMemo(() => {
        return categories.filter(c => c.type === type);
    }, [categories, type]);

    // Reset category if it doesn't match selected type
    useEffect(() => {
        if (selectedCategory && selectedCategory.type !== type) {
            setSelectedCategory(null);
        }
    }, [type, selectedCategory]);

    // Handle visibility with animation timing
    useEffect(() => {
        if (visible) {
            setIsSheetVisible(true);
        }
    }, [visible]);

    // Animate segmented control on type change
    useEffect(() => {
        // expense = index 0, income = index 1 — we default expense to left
        const idx = type === 'expense' ? 0 : 1;
        segmentIndicatorX.value = withSpring(idx, SPRING_CONFIG);
    }, [type, segmentIndicatorX]);

    // Balance Validation
    const amountNum = parseFloat(amount) || 0;
    const isInsufficientBalance = type === 'expense' &&
        selectedAccount &&
        amountNum > selectedAccount.balance;

    const canSubmit = amountNum > 0 && selectedAccount && !isSubmitting && !isInsufficientBalance;

    const handleClose = useCallback(() => {
        setIsSheetVisible(false);
        // Delay the parent onClose slightly so exit animation can play
        setTimeout(onClose, 250);
    }, [onClose]);

    const handleSubmit = async () => {
        if (!canSubmit) {
            if (isInsufficientBalance) {
                await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            }
            return;
        }

        setIsSubmitting(true);
        try {
            await onSubmit({
                type,
                amount: amountNum,
                note: description.trim() || undefined,
                accountId: selectedAccount!.id,
                categoryId: selectedCategory?.id,
            });

            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

            // Reset form
            setAmount('');
            setDescription('');
            setType('expense');
            setSelectedCategory(null);
            onClose();
        } catch (error) {
            console.error('Failed to add transaction:', error);
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        } finally {
            setIsSubmitting(false);
        }
    };

    // Segmented control animated pill
    const segmentIndicatorStyle = useAnimatedStyle(() => {
        return {
            transform: [{ translateX: segmentIndicatorX.value * (segmentWidth.value) }],
            width: segmentWidth.value,
        };
    });

    if (!visible && !isSheetVisible) return null;

    return (
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
            {/* Animated Backdrop */}
            {isSheetVisible && (
                <Animated.View
                    entering={FadeIn.duration(250)}
                    exiting={FadeOut.duration(200)}
                    style={[
                        StyleSheet.absoluteFill,
                        { backgroundColor: 'rgba(0, 0, 0, 0.55)' },
                    ]}
                >
                    <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />
                </Animated.View>
            )}

            {/* Animated Sheet */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardAvoid}
                pointerEvents="box-none"
            >
                {isSheetVisible && (
                    <Animated.View
                        entering={SlideInDown.springify()
                            .damping(SPRING_CONFIG.damping)
                            .stiffness(SPRING_CONFIG.stiffness)
                            .mass(SPRING_CONFIG.mass)}
                        exiting={SlideOutDown.duration(250).easing(Easing.out(Easing.cubic))}
                        style={[
                            styles.sheet,
                            {
                                backgroundColor: theme.colors.surface,
                                borderTopLeftRadius: theme.radii.card,
                                borderTopRightRadius: theme.radii.card,
                                shadowColor: theme.colors.shadow,
                            },
                        ]}
                    >
                        {/* Gesture Handle */}
                        <View style={styles.handleContainer}>
                            <View
                                style={[
                                    styles.handle,
                                    { backgroundColor: theme.colors.border },
                                ]}
                            />
                        </View>

                        {/* Header */}
                        <Box row justify="space-between" align="center" px="lg" mb="md">
                            <Text variant="heading" weight="bold" color="textHeading">
                                New Transaction
                            </Text>
                            <TouchableOpacity
                                onPress={handleClose}
                                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                                style={[styles.closeButton, { backgroundColor: theme.colors.background }]}
                            >
                                <Ionicons
                                    name="close"
                                    size={18}
                                    color={theme.colors.textBody}
                                />
                            </TouchableOpacity>
                        </Box>

                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={styles.scrollContent}
                            keyboardShouldPersistTaps="handled"
                            bounces={false}
                        >
                            {/* ═══ Segmented Control ═══ */}
                            <Box px="lg" mb="lg">
                                <View
                                    style={[
                                        styles.segmentContainer,
                                        { backgroundColor: theme.colors.background, borderRadius: theme.radii.button },
                                    ]}
                                    onLayout={(e) => {
                                        const containerW = e.nativeEvent.layout.width;
                                        segmentWidth.value = containerW / 2;
                                    }}
                                >
                                    {/* Animated pill background */}
                                    <Animated.View
                                        style={[
                                            styles.segmentPill,
                                            segmentIndicatorStyle,
                                            {
                                                backgroundColor: type === 'expense'
                                                    ? theme.colors.error
                                                    : theme.colors.income,
                                                borderRadius: theme.radii.button,
                                            },
                                        ]}
                                    />

                                    {/* Expense tab */}
                                    <Pressable
                                        style={styles.segmentTab}
                                        onPress={() => {
                                            Haptics.selectionAsync();
                                            setType('expense');
                                        }}
                                    >
                                        <Ionicons
                                            name="arrow-up-outline"
                                            size={16}
                                            color={type === 'expense' ? theme.colors.surface : theme.colors.textBody}
                                            style={{ marginRight: 6 }}
                                        />
                                        <Text
                                            variant="subheading"
                                            weight="semibold"
                                            style={{
                                                color: type === 'expense'
                                                    ? theme.colors.surface
                                                    : theme.colors.textBody,
                                            }}
                                        >
                                            Expense
                                        </Text>
                                    </Pressable>

                                    {/* Income tab */}
                                    <Pressable
                                        style={styles.segmentTab}
                                        onPress={() => {
                                            Haptics.selectionAsync();
                                            setType('income');
                                        }}
                                    >
                                        <Ionicons
                                            name="arrow-down-outline"
                                            size={16}
                                            color={type === 'income' ? theme.colors.surface : theme.colors.textBody}
                                            style={{ marginRight: 6 }}
                                        />
                                        <Text
                                            variant="subheading"
                                            weight="semibold"
                                            style={{
                                                color: type === 'income'
                                                    ? theme.colors.surface
                                                    : theme.colors.textBody,
                                            }}
                                        >
                                            Income
                                        </Text>
                                    </Pressable>
                                </View>
                            </Box>

                            {/* ═══ Amount Input ═══ */}
                            <Box px="lg" mb="lg">
                                <Text variant="caption" weight="medium" color="tertiary" mb="xs">
                                    Amount
                                </Text>
                                <View
                                    style={[
                                        styles.amountContainer,
                                        {
                                            borderColor: isInsufficientBalance
                                                ? theme.colors.error
                                                : theme.colors.border,
                                            borderRadius: theme.radii.input,
                                            backgroundColor: isInsufficientBalance
                                                ? theme.colors.errorSurface
                                                : theme.colors.background,
                                        },
                                    ]}
                                >
                                    <Text
                                        variant="heading"
                                        weight="bold"
                                        style={{ color: theme.colors.tertiary, marginRight: 8 }}
                                    >
                                        PKR
                                    </Text>
                                    <Input
                                        style={[styles.amountInput, { color: theme.colors.textHeading }]}
                                        value={amount}
                                        onChangeText={setAmount}
                                        placeholder="0"
                                        keyboardType="decimal-pad"
                                        autoFocus
                                        borderless
                                        noMargin
                                    />
                                </View>
                                {isInsufficientBalance && (
                                    <Box row align="center" mt="xs" gap="xs">
                                        <Ionicons name="warning-outline" size={14} color={theme.colors.error} />
                                        <Text color="error" variant="caption" weight="medium">
                                            Insufficient balance in {selectedAccount?.name}
                                        </Text>
                                    </Box>
                                )}
                            </Box>

                            {/* ═══ Account Selector ═══ */}
                            <Box px="lg" mb="md">
                                <Text variant="caption" weight="medium" color="tertiary" mb="xs">
                                    Account
                                </Text>
                                <TouchableOpacity
                                    onPress={() => setAccountPickerVisible(true)}
                                    activeOpacity={0.7}
                                    style={[
                                        styles.selectorButton,
                                        {
                                            borderColor: theme.colors.border,
                                            borderRadius: theme.radii.input,
                                            backgroundColor: theme.colors.background,
                                        },
                                    ]}
                                >
                                    <Box row align="center">
                                        <View
                                            style={[
                                                styles.selectorIcon,
                                                { backgroundColor: theme.colors.surface },
                                            ]}
                                        >
                                            <Text style={{ fontSize: 20 }}>
                                                {selectedAccount?.icon || '🏦'}
                                            </Text>
                                        </View>
                                        <Box flex={1} ml="md">
                                            <Text weight="semibold" color="textHeading">
                                                {selectedAccount?.name || 'Select Account'}
                                            </Text>
                                            {selectedAccount && (
                                                <Text variant="caption" color="tertiary">
                                                    PKR {selectedAccount.balance.toLocaleString()}
                                                </Text>
                                            )}
                                        </Box>
                                        <Ionicons name="chevron-forward" size={18} color={theme.colors.textBody} />
                                    </Box>
                                </TouchableOpacity>
                            </Box>

                            {/* ═══ Category Selector ═══ */}
                            <Box px="lg" mb="md">
                                <Text variant="caption" weight="medium" color="tertiary" mb="xs">
                                    Category
                                </Text>
                                <TouchableOpacity
                                    onPress={() => setCategoryPickerVisible(true)}
                                    activeOpacity={0.7}
                                    style={[
                                        styles.selectorButton,
                                        {
                                            borderColor: theme.colors.border,
                                            borderRadius: theme.radii.input,
                                            backgroundColor: theme.colors.background,
                                        },
                                    ]}
                                >
                                    <Box row align="center">
                                        <View
                                            style={[
                                                styles.selectorIcon,
                                                { backgroundColor: theme.colors.surface },
                                            ]}
                                        >
                                            <Text style={{ fontSize: 20 }}>
                                                {selectedCategory?.icon || '📂'}
                                            </Text>
                                        </View>
                                        <Text
                                            flex={1}
                                            weight="semibold"
                                            ml="md"
                                            color={selectedCategory ? 'textHeading' : 'tertiary'}
                                        >
                                            {selectedCategory?.name || 'Optional'}
                                        </Text>
                                        <Ionicons name="chevron-forward" size={18} color={theme.colors.textBody} />
                                    </Box>
                                </TouchableOpacity>
                            </Box>

                            {/* ═══ Description Input ═══ */}
                            <Box px="lg" mb="lg">
                                <Text variant="caption" weight="medium" color="tertiary" mb="xs">
                                    Note (Optional)
                                </Text>
                                <Input
                                    value={description}
                                    onChangeText={setDescription}
                                    placeholder="What was this for?"
                                    multiline
                                    noMargin
                                    style={{
                                        height: 80,
                                        textAlignVertical: 'top',
                                        borderRadius: theme.radii.input,
                                        backgroundColor: theme.colors.background,
                                    }}
                                />
                            </Box>

                            {/* ═══ Submit Button ═══ */}
                            <Box px="lg" mb="lg">
                                <Pressable
                                    style={[
                                        styles.submitButton,
                                        {
                                            backgroundColor: canSubmit
                                                ? theme.colors.primary
                                                : theme.colors.border,
                                            borderRadius: theme.radii.button,
                                        },
                                    ]}
                                    onPress={handleSubmit}
                                    disabled={!canSubmit}
                                >
                                    {isSubmitting ? (
                                        <Text variant="subheading" weight="bold" color="secondary">
                                            Adding…
                                        </Text>
                                    ) : (
                                        <Box row align="center" gap="sm">
                                            <Ionicons
                                                name="add-circle-outline"
                                                size={20}
                                                color={canSubmit ? theme.colors.secondary : theme.colors.textBody}
                                            />
                                            <Text
                                                variant="subheading"
                                                weight="bold"
                                                style={{
                                                    color: canSubmit
                                                        ? theme.colors.secondary
                                                        : theme.colors.textBody,
                                                }}
                                            >
                                                Add Transaction
                                            </Text>
                                        </Box>
                                    )}
                                </Pressable>
                            </Box>

                            {/* Bottom safe area spacer */}
                            <Box height={24} />
                        </ScrollView>
                    </Animated.View>
                )}
            </KeyboardAvoidingView>

            {/* Sub-Sheets */}
            <AccountPickerSheet
                visible={accountPickerVisible}
                onClose={() => setAccountPickerVisible(false)}
                accounts={accounts}
                selectedAccountId={selectedAccount?.id}
                onSelect={setSelectedAccount}
                onCreateAccount={async (name) => {
                    const acc = await createAccount({ name });
                    setSelectedAccount(acc as any);
                }}
            />

            <CategoryPickerSheet
                visible={categoryPickerVisible}
                onClose={() => setCategoryPickerVisible(false)}
                categories={filteredCategories}
                selectedCategoryId={selectedCategory?.id}
                onSelect={setSelectedCategory}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    keyboardAvoid: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    sheet: {
        maxHeight: SCREEN_HEIGHT * 0.88,
        paddingTop: 0,
        elevation: 24,
        shadowOffset: { width: 0, height: -8 },
        shadowOpacity: 0.15,
        shadowRadius: 24,
    },
    handleContainer: {
        alignItems: 'center',
        paddingTop: 12,
        paddingBottom: 8,
    },
    handle: {
        width: 40,
        height: 4,
        borderRadius: 2,
    },
    closeButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    scrollContent: {
        paddingBottom: 8,
    },

    /* ── Segmented Control ── */
    segmentContainer: {
        flexDirection: 'row',
        height: 48,
        padding: 4,
        position: 'relative',
    },
    segmentPill: {
        position: 'absolute',
        top: 4,
        left: 4,
        height: 40,
    },
    segmentTab: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
    },

    /* ── Amount ── */
    amountContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 64,
        borderWidth: 1.5,
        paddingHorizontal: 16,
    },
    amountInput: {
        flex: 1,
        fontSize: 28,
        fontWeight: 'bold',
        height: '100%',
        padding: 0,
    },

    /* ── Selectors ── */
    selectorButton: {
        paddingVertical: 14,
        paddingHorizontal: 14,
        borderWidth: 1,
    },
    selectorIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },

    /* ── Submit ── */
    submitButton: {
        height: 54,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
