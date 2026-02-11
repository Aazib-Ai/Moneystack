/**
 * CategoryModal Component
 * 
 * Modal for creating and editing categories.
 */

import { Box, Text } from '@/components/ui';
import { Category, CategoryType, CreateCategoryInput, UpdateCategoryInput } from '@/types/category';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
} from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import { ColorPicker } from './ColorPicker';
import { IconPicker } from './IconPicker';

interface CategoryModalProps {
    visible: boolean;
    category?: Category; // If provided, edit mode
    onClose: () => void;
    onSubmit: (input: CreateCategoryInput | UpdateCategoryInput) => Promise<void>;
    onDelete?: () => void;
}

export const CategoryModal: React.FC<CategoryModalProps> = ({
    visible,
    category,
    onClose,
    onSubmit,
    onDelete,
}) => {
    const { theme } = useUnistyles();
    const isEditMode = !!category;

    const [name, setName] = useState('');
    const [type, setType] = useState<CategoryType>('expense');
    const [icon, setIcon] = useState('📦');
    const [color, setColor] = useState('categoryGrey');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Initialize form when category changes
    useEffect(() => {
        if (category) {
            setName(category.name);
            setType(category.type);
            setIcon(category.icon);
            setColor(category.color);
        } else {
            // Reset for create mode
            setName('');
            setType('expense');
            setIcon('📦');
            setColor('categoryGrey');
        }
    }, [category, visible]);

    const handleSubmit = async () => {
        if (!name.trim()) return;

        setIsSubmitting(true);
        try {
            if (isEditMode) {
                await onSubmit({
                    name: name.trim(),
                    type,
                    icon,
                    color,
                });
            } else {
                await onSubmit({
                    name: name.trim(),
                    type,
                    icon,
                    color,
                });
            }
            onClose();
        } catch (error) {
            console.error('Failed to save category:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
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
                    <ScrollView showsVerticalScrollIndicator={false}>
                        {/* Header */}
                        <Box row justify="space-between" align="center" mb="lg">
                            <Text variant="title" weight="bold">
                                {isEditMode ? 'Edit Category' : 'New Category'}
                            </Text>
                            <TouchableOpacity onPress={onClose}>
                                <Ionicons name="close" size={28} color={theme.colors.textHeading} />
                            </TouchableOpacity>
                        </Box>

                        {/* Name Input */}
                        <Box mb="lg">
                            <Text variant="body" weight="medium" color="tertiary" style={{ marginBottom: 8 }}>
                                Name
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
                                value={name}
                                onChangeText={setName}
                                placeholder="Category name"
                                placeholderTextColor={theme.colors.textBody}
                                autoFocus
                            />
                        </Box>

                        {/* Type Selector */}
                        <Box mb="lg">
                            <Text variant="body" weight="medium" color="tertiary" style={{ marginBottom: 8 }}>
                                Type
                            </Text>
                            <Box row gap="md">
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
                                    disabled={isEditMode} // Can't change type in edit mode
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
                                    disabled={isEditMode}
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
                            {isEditMode && (
                                <Text variant="caption" color="tertiary" style={{ marginTop: 4 }}>
                                    Type cannot be changed after creation
                                </Text>
                            )}
                        </Box>

                        {/* Icon Picker */}
                        <Box mb="lg">
                            <Text variant="body" weight="medium" color="tertiary" style={{ marginBottom: 8 }}>
                                Icon
                            </Text>
                            <IconPicker selectedIcon={icon} onSelectIcon={setIcon} />
                        </Box>

                        {/* Color Picker */}
                        <Box mb="xl">
                            <ColorPicker selectedColor={color} onSelectColor={setColor} />
                        </Box>

                        {/* Action Buttons */}
                        <Box gap="md">
                            <Pressable
                                style={[
                                    styles.submitButton,
                                    {
                                        backgroundColor: theme.colors.primary,
                                        borderRadius: theme.radii.button,
                                        opacity: isSubmitting || !name.trim() ? 0.5 : 1,
                                    },
                                ]}
                                onPress={handleSubmit}
                                disabled={isSubmitting || !name.trim()}
                            >
                                <Text variant="subheading" weight="bold" color="secondary">
                                    {isSubmitting ? 'Saving...' : isEditMode ? 'Save Changes' : 'Create Category'}
                                </Text>
                            </Pressable>

                            {isEditMode && onDelete && (
                                <Pressable
                                    style={[
                                        styles.deleteButton,
                                        {
                                            borderRadius: theme.radii.button,
                                            borderColor: theme.colors.error,
                                        },
                                    ]}
                                    onPress={onDelete}
                                >
                                    <Text variant="subheading" weight="bold" color="error">
                                        Delete Category
                                    </Text>
                                </Pressable>
                            )}
                        </Box>
                    </ScrollView>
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
        maxHeight: '90%',
    },
    input: {
        height: 56,
        borderWidth: 1,
        paddingHorizontal: 16,
        fontSize: 16,
    },
    typeButton: {
        flex: 1,
        paddingVertical: 16,
        alignItems: 'center',
    },
    submitButton: {
        height: 56,
        alignItems: 'center',
        justifyContent: 'center',
    },
    deleteButton: {
        height: 56,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
    },
});
