/**
 * AddTransactionSheet
 * 
 * Bottom sheet modal for adding new transactions.
 */

import { Box, Text } from '@/components/ui';
import { CreateTransactionInput, TransactionType } from '@/types/transaction';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    StyleSheet,
    TextInput,
    TouchableOpacity,
} from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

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
    const [type, setType] = useState<TransactionType>('expense');
    const [amount, setAmount] = useState('');
    const [note, setNote] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
        const amountNum = parseFloat(amount);
        if (!amountNum || amountNum <= 0) {
            return;
        }

        setIsSubmitting(true);
        try {
            await onSubmit({
                type,
                amount: amountNum,
                note: note.trim() || undefined,
            });

            // Reset form
            setAmount('');
            setNote('');
            setType('expense');
            onClose();
        } catch (error) {
            console.error('Failed to add transaction:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.container}
            >
                <Pressable style={styles.backdrop} onPress={onClose} />

                <Box
                    bg="surface"
                    style={[
                        styles.sheet,
                        {
                            borderTopLeftRadius: theme.radii.card,
                            borderTopRightRadius: theme.radii.card,
                        },
                    ]}
                >
                    {/* Header */}
                    <Box row justify="space-between" align="center" mb="lg">
                        <Text variant="title" weight="bold">
                            Add Transaction
                        </Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons
                                name="close"
                                size={28}
                                color={theme.colors.textHeading}
                            />
                        </TouchableOpacity>
                    </Box>

                    {/* Type Selector */}
                    <Box row gap="md" mb="lg">
                        <Pressable
                            style={[
                                styles.typeButton,
                                {
                                    backgroundColor:
                                        type === 'income'
                                            ? theme.colors.primary
                                            : theme.colors.border,
                                    borderRadius: theme.radii.button,
                                },
                            ]}
                            onPress={() => setType('income')}
                        >
                            <Text
                                variant="subheading"
                                weight="semibold"
                                color={type === 'income' ? 'secondary' : 'textBody'}
                            >
                                Income
                            </Text>
                        </Pressable>

                        <Pressable
                            style={[
                                styles.typeButton,
                                {
                                    backgroundColor:
                                        type === 'expense'
                                            ? theme.colors.primary
                                            : theme.colors.border,
                                    borderRadius: theme.radii.button,
                                },
                            ]}
                            onPress={() => setType('expense')}
                        >
                            <Text
                                variant="subheading"
                                weight="semibold"
                                color={type === 'expense' ? 'secondary' : 'textBody'}
                            >
                                Expense
                            </Text>
                        </Pressable>
                    </Box>

                    {/* Amount Input */}
                    <Box mb="lg">
                        <Text variant="body" weight="medium" color="tertiary" style={{ marginBottom: 8 }}>
                            Amount
                        </Text>
                        <TextInput
                            style={[
                                styles.input,
                                {
                                    borderColor: theme.colors.border,
                                    color: theme.colors.textHeading,
                                    fontFamily: theme.typography.fontFamily.semibold,
                                    borderRadius: theme.radii.input,
                                },
                            ]}
                            value={amount}
                            onChangeText={setAmount}
                            placeholder="0.00"
                            placeholderTextColor={theme.colors.textBody}
                            keyboardType="decimal-pad"
                            autoFocus
                        />
                    </Box>

                    {/* Note Input */}
                    <Box mb="xl">
                        <Text variant="body" weight="medium" color="tertiary" style={{ marginBottom: 8 }}>
                            Note (Optional)
                        </Text>
                        <TextInput
                            style={[
                                styles.input,
                                {
                                    borderColor: theme.colors.border,
                                    color: theme.colors.textHeading,
                                    fontFamily: theme.typography.fontFamily.regular,
                                    borderRadius: theme.radii.input,
                                },
                            ]}
                            value={note}
                            onChangeText={setNote}
                            placeholder="What was this for?"
                            placeholderTextColor={theme.colors.textBody}
                            multiline
                        />
                    </Box>

                    {/* Submit Button */}
                    <Pressable
                        style={[
                            styles.submitButton,
                            {
                                backgroundColor: theme.colors.primary,
                                borderRadius: theme.radii.button,
                                opacity: isSubmitting || !amount ? 0.5 : 1,
                            },
                        ]}
                        onPress={handleSubmit}
                        disabled={isSubmitting || !amount}
                    >
                        <Text variant="subheading" weight="bold" color="secondary">
                            {isSubmitting ? 'Adding...' : 'Add Transaction'}
                        </Text>
                    </Pressable>
                </Box>
            </KeyboardAvoidingView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    sheet: {
        padding: 24,
        paddingBottom: 40,
    },
    typeButton: {
        flex: 1,
        paddingVertical: 16,
        alignItems: 'center',
    },
    input: {
        height: 56,
        borderWidth: 1,
        paddingHorizontal: 16,
        fontSize: 16,
    },
    submitButton: {
        height: 56,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
