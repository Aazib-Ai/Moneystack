/**
 * AddTransactionSheet
 *
 * Premium animated bottom sheet for adding new transactions.
 * Uses a Modal so it covers the bottom navigation bar.
 * Features a custom numeric keypad, smart category shortcuts,
 * and a one-screen flow for rapid data entry.
 */

import { Box, Input, Text } from '@/components/ui';
import { NumericKeypad } from '@/components/ui/NumericKeypad';
import { useAccounts } from '@/hooks/useAccounts';
import { useCategories } from '@/hooks/useCategories';
import { AccountWithBalance } from '@/types/account';
import { Category } from '@/types/category';
import { CreateTransactionInput, TransactionType } from '@/types/transaction';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as SecureStore from 'expo-secure-store';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import Animated, {
    Easing,
    FadeIn,
    FadeOut,
    SlideInDown,
    SlideOutDown,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';
import { AccountPickerSheet } from './AccountPickerSheet';
import { CategoryPickerSheet } from './CategoryPickerSheet';

const LAST_USED_ACCOUNT_KEY = 'last_used_account_id';

const SPRING_CONFIG = {
    damping: 20,
    stiffness: 150,
    mass: 0.8,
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
    const insets = useSafeAreaInsets();
    const { accounts, createAccount, refresh: refreshAccounts } = useAccounts();
    const { categories } = useCategories();

    // Form State
    const [type, setType] = useState<TransactionType>('expense');
    const [amountExpression, setAmountExpression] = useState('');
    const [note, setNote] = useState('');
    const [selectedAccount, setSelectedAccount] = useState<AccountWithBalance | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
    const [date, setDate] = useState(new Date());

    // UI State
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [accountPickerVisible, setAccountPickerVisible] = useState(false);
    const [categoryPickerVisible, setCategoryPickerVisible] = useState(false);
    const [isSheetVisible, setIsSheetVisible] = useState(false);
    const [isNoteModalVisible, setIsNoteModalVisible] = useState(false);

    // Animation
    const segmentIndicatorX = useSharedValue(0);

    useEffect(() => {
        if (visible) {
            setIsSheetVisible(true);
            refreshAccounts();
            loadLastUsedAccount();
        }
    }, [visible]);

    const loadLastUsedAccount = async () => {
        try {
            const id = await SecureStore.getItemAsync(LAST_USED_ACCOUNT_KEY);
            if (id && accounts.length > 0) {
                const acc = accounts.find(a => a.id === id);
                if (acc) setSelectedAccount(acc);
            }
        } catch (e) {
            console.log('Failed to load last used account', e);
        }
    };

    // Auto-select first account if none selected
    useEffect(() => {
        if (accounts.length > 0 && !selectedAccount) {
            setSelectedAccount(accounts[0]);
        }
    }, [accounts, selectedAccount]);

    // Smart shortcuts: first 10 categories of current type
    const shortcuts = useMemo(() => {
        return categories.filter(c => c.type === type).slice(0, 10);
    }, [categories, type]);

    // Animate segment indicator
    useEffect(() => {
        const idx = type === 'expense' ? 0 : 1;
        segmentIndicatorX.value = withSpring(idx, SPRING_CONFIG);
    }, [type]);

    const handleClose = useCallback(() => {
        setIsSheetVisible(false);
        setTimeout(onClose, 250);
    }, [onClose]);

    // Safe math evaluator (supports + and -)
    const evaluateAmount = (expression: string): number => {
        try {
            const cleanExp = expression.replace(/[+\-\.]$/, '');
            const parts = cleanExp.split(/([+\-])/);
            let total = parseFloat(parts[0] || '0');
            for (let i = 1; i < parts.length; i += 2) {
                const op = parts[i];
                const val = parseFloat(parts[i + 1] || '0');
                if (op === '+') total += val;
                if (op === '-') total -= val;
            }
            return isNaN(total) ? 0 : total;
        } catch {
            return 0;
        }
    };

    const handleKeypadPress = (key: string) => {
        setAmountExpression(prev => {
            if (['+', '-', '.'].includes(key)) {
                if (prev.endsWith(key)) return prev;
                if (['+', '-', '.'].includes(prev.slice(-1))) return prev.slice(0, -1) + key;
                if (prev === '') return '0' + key;
            }
            return prev + key;
        });
    };

    const handleKeypadDelete = () => {
        setAmountExpression(prev => prev.slice(0, -1));
    };

    const handleSubmit = async () => {
        const finalAmount = evaluateAmount(amountExpression);

        if (finalAmount <= 0) {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            return;
        }

        if (!selectedAccount) {
            setAccountPickerVisible(true);
            return;
        }

        setIsSubmitting(true);
        try {
            await onSubmit({
                type,
                amount: finalAmount,
                note: note.trim() || undefined,
                accountId: selectedAccount.id,
                categoryId: selectedCategory?.id,
                date: date.getTime(),
            });

            await SecureStore.setItemAsync(LAST_USED_ACCOUNT_KEY, selectedAccount.id);
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

            // Reset form
            setAmountExpression('');
            setNote('');
            setType('expense');
            setSelectedCategory(null);
            setDate(new Date());
            handleClose();
        } catch (error) {
            console.error('Failed to add transaction:', error);
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        } finally {
            setIsSubmitting(false);
        }
    };

    // Segment pill animation: pill width is (200 - 8) / 2 = 96
    const segmentIndicatorStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: segmentIndicatorX.value * 96 }],
    }));

    const showModal = visible || isSheetVisible;

    if (!showModal) return null;

    return (
        <Modal
            transparent
            visible={showModal}
            onRequestClose={handleClose}
            animationType="none"
            statusBarTranslucent
        >
            <View style={StyleSheet.absoluteFill} pointerEvents="box-none">

                {/* ── Backdrop ── */}
                {isSheetVisible && (
                    <Animated.View
                        entering={FadeIn.duration(250)}
                        exiting={FadeOut.duration(200)}
                        style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.4)' }]}
                    >
                        <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />
                    </Animated.View>
                )}

                {/* ── Note Entry Modal ── */}
                <Modal
                    visible={isNoteModalVisible}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setIsNoteModalVisible(false)}
                >
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                        style={{ flex: 1, justifyContent: 'flex-end' }}
                    >
                        <Pressable
                            style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.5)' }]}
                            onPress={() => setIsNoteModalVisible(false)}
                        />
                        <Box
                            bg="surface"
                            p="lg"
                            style={{ borderTopLeftRadius: 24, borderTopRightRadius: 24 }}
                        >
                            <Box row justify="space-between" align="center" mb="md">
                                <Text variant="subheading" weight="bold">Add Note</Text>
                                <TouchableOpacity onPress={() => setIsNoteModalVisible(false)}>
                                    <Text color="primary" weight="bold">Done</Text>
                                </TouchableOpacity>
                            </Box>
                            <Input
                                autoFocus
                                placeholder="Dinner with client..."
                                value={note}
                                onChangeText={setNote}
                                returnKeyType="done"
                                onSubmitEditing={() => setIsNoteModalVisible(false)}
                            />
                            <Box height={insets.bottom + 16} />
                        </Box>
                    </KeyboardAvoidingView>
                </Modal>

                {/* ── Main Sheet ── */}
                <View
                    style={styles.keyboardAvoid}
                    pointerEvents="box-none"
                >
                    {isSheetVisible && (
                        <Animated.View
                            entering={SlideInDown.duration(300).easing(Easing.out(Easing.poly(4)))}
                            exiting={SlideOutDown.duration(250)}
                            style={[
                                styles.sheet,
                                {
                                    backgroundColor: theme.colors.surface,
                                    borderTopLeftRadius: 32,
                                    borderTopRightRadius: 32,
                                    paddingBottom: insets.bottom,
                                },
                            ]}
                        >
                            {/* Skirt to cover any bottom gap */}
                            <View style={{
                                position: 'absolute',
                                top: '100%',
                                left: 0,
                                right: 0,
                                height: 1000,
                                backgroundColor: theme.colors.surface
                            }} />

                            {/* ═══ Header ═══ */}
                            <View style={styles.header}>
                                {/* Left: Close */}
                                <TouchableOpacity
                                    onPress={handleClose}
                                    style={[styles.iconButton, { backgroundColor: theme.colors.background }]}
                                >
                                    <Ionicons name="close" size={20} color={theme.colors.textBody} />
                                </TouchableOpacity>

                                {/* Center: Expense / Income toggle */}
                                <View style={[styles.segmentContainer, { backgroundColor: theme.colors.background }]}>
                                    <Animated.View
                                        style={[
                                            styles.segmentPill,
                                            segmentIndicatorStyle,
                                            {
                                                backgroundColor: type === 'expense'
                                                    ? theme.colors.expense
                                                    : theme.colors.income,
                                            },
                                        ]}
                                    />
                                    <Pressable style={styles.segmentTab} onPress={() => setType('expense')}>
                                        <Text
                                            variant="caption"
                                            weight="bold"
                                            style={{ color: type === 'expense' ? '#fff' : theme.colors.tertiary }}
                                        >
                                            Expense
                                        </Text>
                                    </Pressable>
                                    <Pressable style={styles.segmentTab} onPress={() => setType('income')}>
                                        <Text
                                            variant="caption"
                                            weight="bold"
                                            style={{ color: type === 'income' ? '#fff' : theme.colors.tertiary }}
                                        >
                                            Income
                                        </Text>
                                    </Pressable>
                                </View>
                                {/* Right: Account pill */}
                                <TouchableOpacity
                                    onPress={() => setAccountPickerVisible(true)}
                                    style={[styles.accountPill, { backgroundColor: theme.colors.background, borderColor: theme.colors.border }]}
                                >
                                    <Text style={{ fontSize: 16 }}>{selectedAccount?.icon || '🏦'}</Text>
                                    <Text
                                        variant="caption"
                                        weight="bold"
                                        color="textHeading"
                                        ml="xs"
                                        numberOfLines={1}
                                        style={{ maxWidth: 70 }}
                                    >
                                        {selectedAccount?.name || 'Account'}
                                    </Text>
                                </TouchableOpacity>
                            </View>

                            {/* ═══ Hero: Category Icon + Amount ═══ */}
                            <Box mt="lg" mb="xl">
                                <Box row align="center" justify="center" gap="md">
                                    {/* Category icon (tap to pick) */}
                                    <TouchableOpacity
                                        onPress={() => setCategoryPickerVisible(true)}
                                        style={[
                                            styles.heroCategoryIcon,
                                            {
                                                backgroundColor: selectedCategory
                                                    ? (theme.colors[selectedCategory.color as keyof typeof theme.colors] || theme.colors.background)
                                                    : theme.colors.background,
                                            },
                                        ]}
                                    >
                                        <Text style={{ fontSize: 32 }}>
                                            {selectedCategory?.icon || (type === 'expense' ? '💸' : '💰')}
                                        </Text>
                                        {!selectedCategory && (
                                            <View style={[styles.badge, { backgroundColor: theme.colors.primary }]} />
                                        )}
                                    </TouchableOpacity>

                                    {/* Amount display */}
                                    <Text
                                        weight="bold"
                                        style={{
                                            fontSize: 56,
                                            color: amountExpression ? theme.colors.textHeading : theme.colors.tertiary,
                                            includeFontPadding: false,
                                            lineHeight: 64,
                                        }}
                                    >
                                        {amountExpression || '0'}
                                    </Text>
                                </Box>
                            </Box>

                            {/* ═══ Smart Shortcuts ═══ */}
                            <Box mb="lg">
                                <ScrollView
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={{ paddingHorizontal: 24, gap: 12 }}
                                >
                                    {shortcuts.map(cat => (
                                        <TouchableOpacity
                                            key={cat.id}
                                            onPress={() => {
                                                Haptics.selectionAsync();
                                                setSelectedCategory(cat);
                                            }}
                                            style={[
                                                styles.shortcutPill,
                                                {
                                                    backgroundColor: selectedCategory?.id === cat.id
                                                        ? theme.colors.primary
                                                        : theme.colors.background,
                                                    borderColor: selectedCategory?.id === cat.id
                                                        ? theme.colors.primary
                                                        : theme.colors.border,
                                                },
                                            ]}
                                        >
                                            <Text style={{ fontSize: 18 }}>{cat.icon}</Text>
                                            <Text
                                                variant="caption"
                                                weight="bold"
                                                style={{
                                                    color: selectedCategory?.id === cat.id
                                                        ? theme.colors.secondary
                                                        : theme.colors.textBody,
                                                }}
                                                ml="xs"
                                            >
                                                {cat.name}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                    <TouchableOpacity
                                        onPress={() => setCategoryPickerVisible(true)}
                                        style={[
                                            styles.shortcutPill,
                                            {
                                                backgroundColor: theme.colors.background,
                                                borderColor: theme.colors.border,
                                                borderStyle: 'dashed',
                                            },
                                        ]}
                                    >
                                        <Ionicons name="grid-outline" size={14} color={theme.colors.tertiary} />
                                        <Text variant="caption" color="tertiary" ml="xs">More</Text>
                                    </TouchableOpacity>
                                </ScrollView>
                            </Box>

                            {/* ═══ Context Bar: Note + Date ═══ */}
                            <Box px="lg" mb="md" row justify="space-between" align="center">
                                {/* Note button */}
                                <TouchableOpacity
                                    onPress={() => setIsNoteModalVisible(true)}
                                    style={[
                                        styles.contextButton,
                                        {
                                            backgroundColor: note ? theme.colors.primary : theme.colors.background,
                                            borderColor: note ? theme.colors.primary : theme.colors.border,
                                        },
                                    ]}
                                >
                                    <Ionicons
                                        name={note ? 'document-text' : 'create-outline'}
                                        size={18}
                                        color={note ? theme.colors.secondary : theme.colors.textBody}
                                    />
                                    <Text
                                        weight="bold"
                                        ml="xs"
                                        style={{ color: note ? theme.colors.secondary : theme.colors.textBody }}
                                    >
                                        {note ? 'Edit Note' : 'Add Note'}
                                    </Text>
                                </TouchableOpacity>

                                {/* Date button */}
                                <TouchableOpacity
                                    style={[
                                        styles.contextButton,
                                        { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
                                    ]}
                                >
                                    <Ionicons name="calendar-outline" size={18} color={theme.colors.textBody} />
                                    <Text weight="bold" color="textBody" ml="xs">
                                        {date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                    </Text>
                                </TouchableOpacity>
                            </Box>

                            {/* ═══ Keypad ═══ */}
                            <Box style={{ paddingBottom: 8 }}>
                                <NumericKeypad
                                    onPress={handleKeypadPress}
                                    onDelete={handleKeypadDelete}
                                    onSubmit={handleSubmit}
                                />
                            </Box>
                        </Animated.View>
                    )}
                </View>

                {/* Sub-sheets (inside Modal so they also cover the tab bar) */}
                <AccountPickerSheet
                    visible={accountPickerVisible}
                    onClose={() => setAccountPickerVisible(false)}
                    accounts={accounts}
                    selectedAccountId={selectedAccount?.id}
                    onSelect={setSelectedAccount}
                    onCreateAccount={async name => {
                        const acc = await createAccount({ name });
                        setSelectedAccount(acc as any);
                    }}
                />

                <CategoryPickerSheet
                    visible={categoryPickerVisible}
                    onClose={() => setCategoryPickerVisible(false)}
                    categories={categories.filter(c => c.type === type)}
                    selectedCategoryId={selectedCategory?.id}
                    onSelect={setSelectedCategory}
                />
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    keyboardAvoid: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    sheet: {
        width: '100%',
        elevation: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
    },

    /* ── Header ── */
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 24,
        paddingTop: 24,
        marginBottom: 8,
        height: 68, // explicit row height for perfect alignment
    },
    iconButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
    segmentContainer: {
        flexDirection: 'row',
        height: 44,
        width: 200,
        borderRadius: 22,
        padding: 4,
        position: 'relative',
    },
    segmentPill: {
        position: 'absolute',
        top: 4,
        left: 4,
        bottom: 4,
        width: 96,
        borderRadius: 20,
    },
    segmentTab: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
    },
    accountPill: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 44,
        paddingHorizontal: 14,
        borderRadius: 22,
        borderWidth: 1,
    },

    /* ── Hero ── */
    heroCategoryIcon: {
        width: 64,
        height: 64,
        borderRadius: 26,
        alignItems: 'center',
        justifyContent: 'center',
    },
    badge: {
        position: 'absolute',
        top: -4,
        right: -4,
        width: 16,
        height: 16,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: '#fff',
    },

    /* ── Shortcuts ── */
    shortcutPill: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 16,
        borderWidth: 1,
    },

    /* ── Context buttons ── */
    contextButton: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 44,
        paddingHorizontal: 16,
        borderRadius: 14,
        borderWidth: 1,
    },
});
