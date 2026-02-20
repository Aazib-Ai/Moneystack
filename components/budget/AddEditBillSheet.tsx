import { Box, Text } from '@/components/ui';
import { Bill } from '@/types/budget';
import { BottomSheetBackdrop, BottomSheetModal, BottomSheetScrollView, BottomSheetTextInput } from '@gorhom/bottom-sheet';
import React, { ForwardRefRenderFunction, forwardRef, useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

interface AddEditBillSheetProps {
    categoryId: string;
    existingBill?: Bill | null;
    onSave: (params: Omit<Bill, 'id' | 'createdAt' | 'updatedAt' | 'syncStatus'> | Partial<Bill>) => void;
    onDelete?: (id: string) => void;
    onClose: () => void;
}

const AddEditBillSheetInner: ForwardRefRenderFunction<BottomSheetModal, AddEditBillSheetProps> = (
    { categoryId, existingBill, onSave, onDelete, onClose },
    ref,
) => {
        const { theme } = useUnistyles();
        const insets = useSafeAreaInsets();
        const snapPoints = useMemo(() => ['80%', '95%'], []);

        const [name, setName] = useState('');
        const [amount, setAmount] = useState('');
        const [recurrence, setRecurrence] = useState<'monthly' | 'weekly' | 'yearly'>('monthly');
        const [isActive, setIsActive] = useState(true);

        useEffect(() => {
            if (existingBill) {
                setName(existingBill.name);
                setAmount(existingBill.amount.toString());
                setRecurrence(existingBill.recurrence as any || 'monthly');
                setIsActive(existingBill.isActive);
            } else {
                setName('');
                setAmount('');
                setRecurrence('monthly');
                setIsActive(true);
            }
        }, [existingBill]);

        const handleSave = useCallback(() => {
            const numAmount = parseFloat(amount);
            if (!name.trim() || isNaN(numAmount) || numAmount <= 0) {
                Alert.alert('Invalid Input', 'Please enter a valid name and amount.');
                return;
            }

            if (existingBill) {
                onSave({
                    name: name.trim(),
                    amount: numAmount,
                    recurrence: recurrence as any,
                    isActive,
                });
            } else {
                onSave({
                    categoryId,
                    name: name.trim(),
                    amount: numAmount,
                    recurrence: recurrence as any,
                    periodAnchorDate: Date.now(),
                    isSystemLocked: false,
                    isActive,
                });
            }
            onClose();
        }, [name, amount, recurrence, isActive, categoryId, existingBill, onSave, onClose]);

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
                        <Text variant="title" weight="bold">
                            {existingBill ? 'Edit Bill' : 'New Bill'}
                        </Text>
                        {existingBill?.isSystemLocked && (
                            <Text variant="caption" color="tertiary" mt="xs">
                                This is a system-generated bill. Changes are limited.
                            </Text>
                        )}
                    </Box>

                    <Box gap="lg" px="lg">
                        <Box>
                            <Text variant="subheading" weight="bold" mb="sm">Bill Name</Text>
                            <BottomSheetTextInput
                                style={[styles.input, {
                                    backgroundColor: theme.colors.surface,
                                    color: theme.colors.textHeading,
                                    borderColor: theme.colors.border
                                }]}
                                value={name}
                                onChangeText={setName}
                                placeholder="e.g Netflix"
                                placeholderTextColor={theme.colors.tertiary}
                                editable={!existingBill?.isSystemLocked}
                            />
                        </Box>

                        <Box>
                            <Text variant="subheading" weight="bold" mb="sm">Amount</Text>
                            <BottomSheetTextInput
                                style={[styles.input, {
                                    backgroundColor: theme.colors.surface,
                                    color: theme.colors.textHeading,
                                    borderColor: theme.colors.border
                                }]}
                                value={amount}
                                onChangeText={setAmount}
                                keyboardType="numeric"
                                placeholder="0.00"
                                placeholderTextColor={theme.colors.tertiary}
                                editable={!existingBill?.isSystemLocked}
                            />
                        </Box>

                        <Box>
                            <Text variant="subheading" weight="bold" mb="sm">Recurrence</Text>
                            <Box row gap="sm">
                                {(['weekly', 'monthly', 'yearly'] as const).map(r => (
                                    <Pressable
                                        key={r}
                                        onPress={() => !existingBill?.isSystemLocked && setRecurrence(r)}
                                        style={[
                                            styles.recurrencePill,
                                            {
                                                backgroundColor: recurrence === r ? theme.colors.primary : theme.colors.surface,
                                                borderColor: recurrence === r ? theme.colors.primary : theme.colors.border,
                                            }
                                        ]}
                                    >
                                        <Text variant="body" weight="medium" style={{ color: recurrence === r ? 'white' : theme.colors.textBody }}>
                                            {r.charAt(0).toUpperCase() + r.slice(1)}
                                        </Text>
                                    </Pressable>
                                ))}
                            </Box>
                        </Box>

                        <Box row justify="space-between" align="center" mt="md">
                            <Box>
                                <Text variant="subheading" weight="bold">Active</Text>
                                <Text variant="caption" color="tertiary">Include this bill in the budget</Text>
                            </Box>
                            <Switch
                                value={isActive}
                                onValueChange={setIsActive}
                                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                            />
                        </Box>
                    </Box>

                    <Box mt="xl" px="lg" gap="md">
                        <Pressable
                            onPress={handleSave}
                            style={[
                                styles.saveButton,
                                { backgroundColor: theme.colors.primary }
                            ]}
                        >
                            <Text variant="subheading" weight="bold" style={{ color: 'white' }}>
                                Save Bill
                            </Text>
                        </Pressable>

                        {existingBill && !existingBill.isSystemLocked && onDelete && (
                            <Pressable
                                onPress={() => {
                                    onDelete(existingBill.id);
                                    onClose();
                                }}
                                style={[
                                    styles.saveButton,
                                    { backgroundColor: theme.colors.error + '20' }
                                ]}
                            >
                                <Text variant="subheading" weight="bold" color="error">
                                    Delete Bill
                                </Text>
                            </Pressable>
                        )}
                    </Box>
                </BottomSheetScrollView>
            </BottomSheetModal>
        );
    };

export const AddEditBillSheet = forwardRef(AddEditBillSheetInner);

const styles = StyleSheet.create({
    contentContainer: {
        paddingTop: 16,
    },
    input: {
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        fontSize: 16,
    },
    recurrencePill: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: 8,
        borderWidth: 1,
    },
    saveButton: {
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    }
});
