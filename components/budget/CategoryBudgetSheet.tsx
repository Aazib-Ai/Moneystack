import { Box, Text } from '@/components/ui';
import { CategoryBudgetSetting } from '@/types/budget';
import { Category } from '@/types/category';
import { BottomSheetBackdrop, BottomSheetModal, BottomSheetScrollView, BottomSheetTextInput } from '@gorhom/bottom-sheet';
import React, { ForwardRefRenderFunction, forwardRef, useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

interface CategoryBudgetSheetProps {
    category: Category | null;
    initialSetting?: CategoryBudgetSetting;
    onSave: (setting: Partial<CategoryBudgetSetting>) => void;
    onClose: () => void;
}

const CategoryBudgetSheetInner: ForwardRefRenderFunction<BottomSheetModal, CategoryBudgetSheetProps> = (
    { category, initialSetting, onSave, onClose },
    ref,
) => {
        const { theme } = useUnistyles();
        const insets = useSafeAreaInsets();
        const snapPoints = useMemo(() => ['70%', '90%'], []);

        const [mode, setMode] = useState<'off' | 'fixed' | 'percent_of_income' | 'bill_based'>('off');
        const [fixedAmount, setFixedAmount] = useState('');
        const [percent, setPercent] = useState('');
        const [priority, setPriority] = useState<'normal' | 'problem_category'>('normal');

        useEffect(() => {
            if (initialSetting) {
                setMode(initialSetting.mode);
                setFixedAmount(initialSetting.fixedAmount ? initialSetting.fixedAmount.toString() : '');
                setPercent(initialSetting.percentOfIncome ? initialSetting.percentOfIncome.toString() : '');
                setPriority(initialSetting.priority);
            } else {
                setMode('off');
                setFixedAmount('');
                setPercent('');
                setPriority('normal');
            }
        }, [initialSetting, category]);

        const handleSave = useCallback(() => {
            onSave({
                mode,
                fixedAmount: fixedAmount ? parseFloat(fixedAmount) : undefined,
                percentOfIncome: percent ? parseFloat(percent) : undefined,
                priority,
                includeBillsInBudget: false,
                rolloverEnabled: false,
            });
            onClose();
        }, [mode, fixedAmount, percent, priority, onSave, onClose]);

        const renderBackdrop = useCallback(
            (props: any) => (
                <BottomSheetBackdrop
                    {...props}
                    appearsOnIndex={0}
                    disappearsOnIndex={-1}
                    pressBehavior="close"
                />
            ),
            []
        );

        if (!category) return null;

        return (
            <BottomSheetModal
                ref={ref}
                index={0}
                snapPoints={snapPoints}
                backdropComponent={renderBackdrop}
                onDismiss={onClose}
                backgroundStyle={{ backgroundColor: theme.colors.background }}
                handleIndicatorStyle={{ backgroundColor: theme.colors.border }}
            >
                <BottomSheetScrollView contentContainerStyle={[styles.contentContainer, { paddingBottom: insets.bottom + 24 }]}>
                    <Box align="center" mb="xl">
                        <Box
                            style={[
                                styles.iconContainer,
                                { backgroundColor: (theme.colors as Record<string, string>)[category.color] + '20' },
                            ]}
                            mb="md"
                        >
                            <Text style={styles.iconText}>{category.icon}</Text>
                        </Box>
                        <Text variant="title" weight="bold">
                            {category.name} Budget
                        </Text>
                    </Box>

                    {/* Appears when there is user interaction to be done for selecting mode */}
                    <Box gap="md" px="lg">
                        <Text variant="subheading" weight="bold">Budget Type</Text>

                        {(['off', 'fixed', 'percent_of_income', 'bill_based'] as const).map(m => (
                            <Pressable
                                key={m}
                                onPress={() => setMode(m)}
                                style={[
                                    styles.modeCard,
                                    {
                                        backgroundColor: mode === m ? theme.colors.primary + '10' : theme.colors.surface,
                                        borderColor: mode === m ? theme.colors.primary : theme.colors.border,
                                        borderWidth: 1,
                                    }
                                ]}
                            >
                                <Text variant="body" weight={mode === m ? "bold" : "medium"} color={mode === m ? "primary" : "textHeading"}>
                                    {m.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                </Text>
                            </Pressable>
                        ))}

                        {mode === 'fixed' && (
                            <Box mt="md">
                                <Text variant="subheading" weight="bold" mb="sm">Amount</Text>
                                <BottomSheetTextInput
                                    style={[styles.input, {
                                        backgroundColor: theme.colors.surface,
                                        color: theme.colors.textHeading,
                                        borderColor: theme.colors.border
                                    }]}
                                    value={fixedAmount}
                                    onChangeText={setFixedAmount}
                                    keyboardType="numeric"
                                    placeholder="Enter amount constraint"
                                    placeholderTextColor={theme.colors.tertiary}
                                />
                            </Box>
                        )}

                        {mode === 'percent_of_income' && (
                            <Box mt="md">
                                <Text variant="subheading" weight="bold" mb="sm">Percentage</Text>
                                <BottomSheetTextInput
                                    style={[styles.input, {
                                        backgroundColor: theme.colors.surface,
                                        color: theme.colors.textHeading,
                                        borderColor: theme.colors.border
                                    }]}
                                    value={percent}
                                    onChangeText={setPercent}
                                    keyboardType="numeric"
                                    placeholder="e.g 10 (%)"
                                    placeholderTextColor={theme.colors.tertiary}
                                />
                            </Box>
                        )}
                    </Box>

                    <Box mt="xl" px="lg">
                        <Pressable
                            onPress={handleSave}
                            style={[
                                styles.saveButton,
                                { backgroundColor: theme.colors.primary }
                            ]}
                        >
                            <Text variant="subheading" weight="bold" style={{ color: 'white' }}>
                                Save Budget Rules
                            </Text>
                        </Pressable>
                    </Box>
                </BottomSheetScrollView>
            </BottomSheetModal>
        );
    };

export const CategoryBudgetSheet = forwardRef(CategoryBudgetSheetInner);

const styles = StyleSheet.create({
    contentContainer: {
        paddingTop: 16,
    },
    iconContainer: {
        width: 64,
        height: 64,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconText: {
        fontSize: 32,
    },
    modeCard: {
        padding: 16,
        borderRadius: 12,
    },
    input: {
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        fontSize: 16,
    },
    saveButton: {
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    }
});
