/**
 * AddTransactionSheet
 *
 * Premium animated bottom sheet for adding new transactions.
 * Uses a Modal so it covers the bottom navigation bar.
 * Features a custom numeric keypad, smart category shortcuts,
 * and a one-screen flow for rapid data entry.
 */

import { CategoryModal } from '@/components/categories/CategoryModal';
import { Box, Input, Text } from '@/components/ui';
import { FluentEmoji } from '@/components/ui/FluentEmoji';
import { NumericKeypad } from '@/components/ui/NumericKeypad';
import { useAccounts } from '@/hooks/useAccounts';
import { useCategories } from '@/hooks/useCategories';
import { useLoans } from '@/hooks/useLoans';
import { AccountWithBalance } from '@/types/account';
import { Category } from '@/types/category';
import { LoanWithSummary } from '@/types/loan';
import { CreateTransactionInput, TransactionType } from '@/types/transaction';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as SecureStore from 'expo-secure-store';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    Alert,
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
import { CreateEditAccountSheet } from './CreateEditAccountSheet';
import { DatePickerSheet } from './DatePickerSheet';
import { LoanPickerSheet } from './LoanPickerSheet';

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

// Entry type — extends TransactionType with 'loan'
type EntryType = TransactionType | 'loan';

export const AddTransactionSheet: React.FC<AddTransactionSheetProps> = ({
    visible,
    onClose,
    onSubmit,
}) => {
    const { theme } = useUnistyles();
    const insets = useSafeAreaInsets();
    const { accounts, createAccount, refresh: refreshAccounts } = useAccounts();
    const { categories, createCategory, updateCategory, deleteCategory } = useCategories();
    const { loans, logPayment } = useLoans();

    // Form State
    const [type, setType] = useState<EntryType>('expense');
    const [amountExpression, setAmountExpression] = useState('');
    const [note, setNote] = useState('');
    const [selectedAccount, setSelectedAccount] = useState<AccountWithBalance | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
    const [selectedLoan, setSelectedLoan] = useState<LoanWithSummary | null>(null);
    const [date, setDate] = useState(new Date());

    // UI State
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [accountPickerVisible, setAccountPickerVisible] = useState(false);
    const [categoryPickerVisible, setCategoryPickerVisible] = useState(false);
    const [loanPickerVisible, setLoanPickerVisible] = useState(false);
    const [isSheetVisible, setIsSheetVisible] = useState(false);
    const [isNoteModalVisible, setIsNoteModalVisible] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [createAccountVisible, setCreateAccountVisible] = useState(false);

    // Category Modal State
    const [isCategoryModalVisible, setIsCategoryModalVisible] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | undefined>(undefined);

    const handleDateChange = (selectedDate: Date) => {
        setDate(selectedDate);
        setShowDatePicker(false);
    };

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

    // Smart shortcuts:
    // - For expense/income: first 10 categories of current type
    // - For loan: all loans
    const shortcuts = useMemo(() => {
        if (type === 'loan') return loans.slice(0, 10) as any[];
        return categories.filter(c => c.type === type).slice(0, 10);
    }, [categories, loans, type]);

    // Animate segment indicator (3 tabs: 0=expense, 1=income, 2=loan)
    useEffect(() => {
        const idx = type === 'expense' ? 0 : type === 'income' ? 1 : 2;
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

        // === LOAN PAYMENT FLOW ===
        if (type === 'loan') {
            if (!selectedLoan) {
                await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                Alert.alert('Select a Loan', 'Please select which loan you are paying.');
                return;
            }
            setIsSubmitting(true);
            try {
                await logPayment({
                    loanId: selectedLoan.id,
                    amount: finalAmount,
                    date: date.getTime(),
                    note: note.trim() || undefined,
                });
                await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                setAmountExpression('');
                setNote('');
                setType('expense');
                setSelectedLoan(null);
                setDate(new Date());
                handleClose();
            } catch (error) {
                console.error('Failed to log loan payment:', error);
                await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            } finally {
                setIsSubmitting(false);
            }
            return;
        }

        // === INCOME / EXPENSE FLOW ===
        if (!selectedAccount) {
            setAccountPickerVisible(true);
            return;
        }

        if (!selectedCategory) {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert('Validation Error', 'Please select a category');
            return;
        }

        setIsSubmitting(true);
        try {
            await onSubmit({
                type: type as TransactionType,
                amount: finalAmount,
                note: note.trim() || undefined,
                accountId: selectedAccount.id,
                categoryId: selectedCategory.id,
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

    // Category Modal Handlers
    const handleAddCategory = () => {
        setEditingCategory(undefined);
        setCategoryPickerVisible(false);
        setTimeout(() => setIsCategoryModalVisible(true), 150);
    };

    const handleEditCategory = (category: Category) => {
        setEditingCategory(category);
        setCategoryPickerVisible(false);
        setTimeout(() => setIsCategoryModalVisible(true), 150);
    };

    const handleCategoryModalClose = () => {
        setIsCategoryModalVisible(false);
        setTimeout(() => setCategoryPickerVisible(true), 300);
    };

    const handleCategoryModalSubmit = async (input: any) => {
        try {
            if (editingCategory) {
                const updated = await updateCategory(editingCategory.id, input);
                if (updated) setSelectedCategory(updated);
            } else {
                const created = await createCategory(input);
                if (created) setSelectedCategory(created);
            }
        } catch (error) {
            console.error('Failed to save category:', error);
        }
    };

    const handleCategoryDelete = async () => {
        if (editingCategory) {
            await deleteCategory(editingCategory.id);
            if (selectedCategory?.id === editingCategory.id) {
                setSelectedCategory(null);
            }
            setIsCategoryModalVisible(false);
            setTimeout(() => setCategoryPickerVisible(true), 300);
        }
    };

    // Segment pill animation: pill width is (280 - 8) / 3 = ~90.67px
    const PILL_W = (280 - 8) / 3;
    const segmentIndicatorStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: segmentIndicatorX.value * PILL_W }],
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

                {/* ── Note Entry Sheet (Inline Overlay) ── */}
                {isNoteModalVisible && (
                    <View style={[StyleSheet.absoluteFill, { zIndex: 100 }]}>
                        <KeyboardAvoidingView
                            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                            style={{ flex: 1, justifyContent: 'flex-end' }}
                        >
                            <Pressable
                                style={StyleSheet.absoluteFill}
                                onPress={() => setIsNoteModalVisible(false)}
                            />
                            <Animated.View
                                entering={SlideInDown.duration(300).springify().damping(20)}
                                exiting={SlideOutDown.duration(200)}
                            >
                                <Box
                                    bg="surface"
                                    p="lg"
                                    style={{
                                        borderTopLeftRadius: 32,
                                        borderTopRightRadius: 32,
                                        paddingBottom: Math.max(insets.bottom, 24),
                                        shadowColor: theme.colors.shadow,
                                        elevation: 24,
                                        shadowOffset: { width: 0, height: -10 },
                                        shadowOpacity: 0.15,
                                        shadowRadius: 20,
                                    }}
                                >
                                    {/* Handle */}
                                    <Box center mt="xs" mb="md">
                                        <View style={{
                                            width: 40,
                                            height: 4,
                                            borderRadius: 2,
                                            backgroundColor: theme.colors.border
                                        }} />
                                    </Box>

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
                                    {/* Extra padding for keyboard/safe area if needed */}
                                    <Box height={16} />
                                </Box>
                            </Animated.View>
                        </KeyboardAvoidingView>
                    </View>
                )}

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

                                {/* Center: Expense / Income / Loan toggle */}
                                <View style={[styles.segmentContainer, { backgroundColor: theme.colors.background }]}>
                                    <Animated.View
                                        style={[
                                            styles.segmentPill,
                                            segmentIndicatorStyle,
                                            {
                                                backgroundColor:
                                                    type === 'expense' ? theme.colors.expense
                                                        : type === 'income' ? theme.colors.income
                                                            : theme.colors.loanAccent,
                                            },
                                        ]}
                                    />
                                    <Pressable style={styles.segmentTab} onPress={() => { setType('expense'); setSelectedLoan(null); }}>
                                        <Text
                                            variant="caption"
                                            weight="bold"
                                            style={{ color: type === 'expense' ? theme.colors.surface : theme.colors.tertiary }}
                                        >
                                            Expense
                                        </Text>
                                    </Pressable>
                                    <Pressable style={styles.segmentTab} onPress={() => { setType('income'); setSelectedLoan(null); }}>
                                        <Text
                                            variant="caption"
                                            weight="bold"
                                            style={{ color: type === 'income' ? theme.colors.surface : theme.colors.tertiary }}
                                        >
                                            Income
                                        </Text>
                                    </Pressable>
                                    <Pressable style={styles.segmentTab} onPress={() => { setType('loan'); setSelectedCategory(null); }}>
                                        <Text
                                            variant="caption"
                                            weight="bold"
                                            style={{ color: type === 'loan' ? theme.colors.surface : theme.colors.tertiary }}
                                        >
                                            Loan
                                        </Text>
                                    </Pressable>
                                </View>
                                {/* Right: Account pill */}
                                <TouchableOpacity
                                    onPress={() => setAccountPickerVisible(true)}
                                    style={[styles.accountPill, { backgroundColor: theme.colors.background, borderColor: theme.colors.border }]}
                                >
                                    <FluentEmoji emoji={selectedAccount?.icon || '🏦'} size={16} />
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

                            {/* ═══ Hero: Category/Loan Icon + Amount ═══ */}
                            <Box mt="lg" mb="xl">
                                <Box row align="center" justify="center" gap="md">
                                    {/* Icon (tap to pick category or loan) */}
                                    <TouchableOpacity
                                        onPress={() => type === 'loan' ? setLoanPickerVisible(true) : setCategoryPickerVisible(true)}
                                        activeOpacity={0.7}
                                        style={[
                                            styles.heroCategoryIcon,
                                            {
                                                backgroundColor: type === 'loan'
                                                    ? selectedLoan
                                                        ? ((theme.colors as any)[selectedLoan.color] || theme.colors.loanAccent) + '15'
                                                        : theme.colors.background
                                                    : selectedCategory
                                                        ? (theme.colors[selectedCategory.color as keyof typeof theme.colors] || theme.colors.primary) + '15'
                                                        : theme.colors.background,
                                                borderColor: type === 'loan'
                                                    ? selectedLoan
                                                        ? ((theme.colors as any)[selectedLoan.color] || theme.colors.loanAccent) + '40'
                                                        : theme.colors.border
                                                    : selectedCategory
                                                        ? (theme.colors[selectedCategory.color as keyof typeof theme.colors] || theme.colors.primary) + '40'
                                                        : theme.colors.border,
                                                borderWidth: 1.5,
                                            },
                                        ]}
                                    >
                                        <Box center>
                                            {type === 'loan'
                                                ? <FluentEmoji emoji={selectedLoan?.icon || '💳'} size={32} />
                                                : selectedCategory
                                                    ? <FluentEmoji emoji={selectedCategory.icon} size={32} />
                                                    : <FluentEmoji emoji={type === 'expense' ? '💸' : '💰'} size={32} />
                                            }
                                        </Box>

                                        {/* Clickable Cue Indicator */}
                                        <View style={[
                                            styles.selectionIndicator,
                                            {
                                                backgroundColor: type === 'loan'
                                                    ? selectedLoan ? (theme.colors as any)[selectedLoan.color] || theme.colors.loanAccent : theme.colors.loanAccent
                                                    : selectedCategory
                                                        ? theme.colors[selectedCategory.color as keyof typeof theme.colors] || theme.colors.primary
                                                        : theme.colors.primary,
                                                borderColor: theme.colors.surface,
                                            }
                                        ]}>
                                            <Ionicons name="chevron-down" size={10} color={theme.colors.surface} />
                                        </View>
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
                                    {type === 'loan' ? (
                                        // Loan shortcuts
                                        <>
                                            {(shortcuts as LoanWithSummary[]).map(loan => {
                                                const loanColor = (theme.colors as any)[loan.color] || theme.colors.loanAccent;
                                                const isSelected = selectedLoan?.id === loan.id;
                                                return (
                                                    <TouchableOpacity
                                                        key={loan.id}
                                                        onPress={() => {
                                                            Haptics.selectionAsync();
                                                            setSelectedLoan(loan);
                                                        }}
                                                        style={[
                                                            styles.shortcutPill,
                                                            {
                                                                backgroundColor: isSelected ? loanColor + '20' : theme.colors.background,
                                                                borderColor: isSelected ? loanColor : theme.colors.border,
                                                            },
                                                        ]}
                                                    >
                                                        <Box style={{ width: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}>
                                                            <FluentEmoji emoji={loan.icon} size={18} />
                                                        </Box>
                                                        <Text
                                                            variant="caption"
                                                            weight="bold"
                                                            style={{ color: isSelected ? loanColor : theme.colors.textBody }}
                                                            ml="xs"
                                                        >
                                                            {loan.name}
                                                        </Text>
                                                    </TouchableOpacity>
                                                );
                                            })}
                                            <TouchableOpacity
                                                onPress={() => setLoanPickerVisible(true)}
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
                                                <Text variant="caption" color="tertiary" ml="xs">All</Text>
                                            </TouchableOpacity>
                                        </>
                                    ) : (
                                        // Category shortcuts
                                        <>
                                            {shortcuts.map((cat: any) => (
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
                                                                ? (theme.colors[cat.color as keyof typeof theme.colors] || theme.colors.primary) + '20'
                                                                : theme.colors.background,
                                                            borderColor: selectedCategory?.id === cat.id
                                                                ? (theme.colors[cat.color as keyof typeof theme.colors] || theme.colors.primary)
                                                                : theme.colors.border,
                                                        },
                                                    ]}
                                                >
                                                    <Box style={{ width: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}>
                                                        <FluentEmoji emoji={cat.icon} size={18} />
                                                    </Box>
                                                    <Text
                                                        variant="caption"
                                                        weight="bold"
                                                        style={{
                                                            color: selectedCategory?.id === cat.id
                                                                ? (theme.colors[cat.color as keyof typeof theme.colors] || theme.colors.textHeading)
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
                                        </>
                                    )}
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
                                    onPress={() => setShowDatePicker(true)}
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
                            <Box>
                                <NumericKeypad
                                    onPress={handleKeypadPress}
                                    onDelete={handleKeypadDelete}
                                    onSubmit={handleSubmit}
                                />
                            </Box>
                        </Animated.View>
                    )}
                </View>

                {/* Local Backdrop for Sub-sheets */}
                {(accountPickerVisible || categoryPickerVisible || loanPickerVisible || showDatePicker || isNoteModalVisible) && (
                    <Animated.View
                        entering={FadeIn.duration(200)}
                        exiting={FadeOut.duration(200)}
                        style={[
                            StyleSheet.absoluteFill,
                            {
                                backgroundColor: 'rgba(0,0,0,0.15)',
                            }
                        ]}
                    >
                        <Pressable
                            style={StyleSheet.absoluteFill}
                            onPress={() => {
                                setAccountPickerVisible(false);
                                setCategoryPickerVisible(false);
                                setLoanPickerVisible(false);
                            }}
                        />
                    </Animated.View>
                )}

                {/* Sub-sheets (rendered as non-modal overlays within the same window context) */}
                <AccountPickerSheet
                    visible={accountPickerVisible}
                    onClose={() => setAccountPickerVisible(false)}
                    accounts={accounts}
                    selectedAccountId={selectedAccount?.id}
                    onSelect={setSelectedAccount}
                    onAddNew={() => {
                        setAccountPickerVisible(false);
                        setTimeout(() => setCreateAccountVisible(true), 300);
                    }}
                    noModal
                />

                <CreateEditAccountSheet
                    visible={createAccountVisible}
                    onClose={() => setCreateAccountVisible(false)}
                    mode="create"
                    onCreate={async (input) => {
                        const acc = await createAccount(input);
                        setSelectedAccount(acc as any);
                    }}
                />

                <CategoryPickerSheet
                    visible={categoryPickerVisible}
                    onClose={() => setCategoryPickerVisible(false)}
                    categories={categories.filter(c => c.type === type)}
                    selectedCategoryId={selectedCategory?.id}
                    onSelect={setSelectedCategory}
                    onAddCategory={handleAddCategory}
                    onEditCategory={handleEditCategory}
                    noModal
                />

                {/* Category Add/Edit Modal */}
                <CategoryModal
                    visible={isCategoryModalVisible}
                    category={editingCategory}
                    onClose={handleCategoryModalClose}
                    onSubmit={handleCategoryModalSubmit}
                    onDelete={editingCategory ? handleCategoryDelete : undefined}
                />

                <DatePickerSheet
                    visible={showDatePicker}
                    onClose={() => setShowDatePicker(false)}
                    date={date}
                    onSelect={handleDateChange}
                    noModal
                />

                {/* Loan Picker Sheet */}
                <LoanPickerSheet
                    visible={loanPickerVisible}
                    onClose={() => setLoanPickerVisible(false)}
                    loans={loans}
                    selectedLoanId={selectedLoan?.id}
                    onSelect={setSelectedLoan}
                    noModal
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
        width: 280,
        borderRadius: 22,
        padding: 4,
        position: 'relative',
    },
    segmentPill: {
        position: 'absolute',
        top: 4,
        left: 4,
        bottom: 4,
        width: (280 - 8) / 3,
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
        position: 'relative',
    },
    selectionIndicator: {
        position: 'absolute',
        bottom: -2,
        right: -2,
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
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
