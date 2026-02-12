/**
 * CategoryModal Component
 * 
 * Modal for creating and editing categories.
 */

import { Box, Input, Text } from '@/components/ui';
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
    TouchableOpacity
} from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import { CategoryPreview } from './CategoryPreview';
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
    const [icon, setIcon] = useState('🛍️');
    const [color, setColor] = useState('categoryPink');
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
            setIcon('🛍️');
            setColor('categoryPink');
        }
    }, [category, visible]);

    const handleSubmit = async () => {
        if (!name.trim()) return;

        setIsSubmitting(true);
        try {
            await onSubmit({
                name: name.trim(),
                type,
                icon,
                color,
            });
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
                    {/* Header */}
                    <Box row justify="space-between" align="center" mb="lg">
                        <Box>
                            <Text variant="heading" weight="bold">
                                {isEditMode ? 'Edit Category' : 'New Category'}
                            </Text>
                            <Text variant="caption" color="tertiary">
                                Customize your category identity
                            </Text>
                        </Box>
                        <TouchableOpacity
                            onPress={onClose}
                            style={{
                                backgroundColor: theme.colors.border,
                                padding: 8,
                                borderRadius: 20
                            }}
                        >
                            <Ionicons name="close" size={20} color={theme.colors.textHeading} />
                        </TouchableOpacity>
                    </Box>

                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 24 }}
                    >
                        {/* Live Preview Section */}
                        <Box mb="xl">
                            <Text variant="caption" weight="bold" color="tertiary" style={styles.sectionLabel}>
                                Preview
                            </Text>
                            <CategoryPreview
                                name={name}
                                icon={icon}
                                color={color}
                                type={type}
                            />
                        </Box>

                        {/* Name Input */}
                        <Input
                            label="Category Name"
                            value={name}
                            onChangeText={setName}
                            placeholder="e.g. Groceries, Rent..."
                            autoFocus={!isEditMode}
                        />

                        {/* Type Selector (Custom Segmented Control) */}
                        <Box mb="lg">
                            <Text variant="body" weight="medium" color="tertiary" style={{ marginBottom: 12 }}>
                                Transaction Type
                            </Text>
                            <Box row style={styles.segmentContainer}>
                                <Pressable
                                    style={[
                                        styles.segmentButton,
                                        type === 'expense' && {
                                            backgroundColor: theme.colors.surface,
                                            shadowColor: theme.colors.shadow,
                                            shadowOffset: { width: 0, height: 2 },
                                            shadowOpacity: 0.1,
                                            shadowRadius: 4,
                                            elevation: 3,
                                        },
                                    ]}
                                    onPress={() => setType('expense')}
                                    disabled={isEditMode}
                                >
                                    <Box row align="center" gap="xs">
                                        <Ionicons
                                            name="trending-down"
                                            size={16}
                                            color={type === 'expense' ? theme.colors.expense : theme.colors.textBody}
                                        />
                                        <Text
                                            variant="body"
                                            weight={type === 'expense' ? 'bold' : 'medium'}
                                            color={type === 'expense' ? 'textHeading' : 'textBody'}
                                        >
                                            Expense
                                        </Text>
                                    </Box>
                                </Pressable>

                                <Pressable
                                    style={[
                                        styles.segmentButton,
                                        type === 'income' && {
                                            backgroundColor: theme.colors.surface,
                                            shadowColor: theme.colors.shadow,
                                            shadowOffset: { width: 0, height: 2 },
                                            shadowOpacity: 0.1,
                                            shadowRadius: 4,
                                            elevation: 3,
                                        },
                                    ]}
                                    onPress={() => setType('income')}
                                    disabled={isEditMode}
                                >
                                    <Box row align="center" gap="xs">
                                        <Ionicons
                                            name="trending-up"
                                            size={16}
                                            color={type === 'income' ? theme.colors.income : theme.colors.textBody}
                                        />
                                        <Text
                                            variant="body"
                                            weight={type === 'income' ? 'bold' : 'medium'}
                                            color={type === 'income' ? 'textHeading' : 'textBody'}
                                        >
                                            Income
                                        </Text>
                                    </Box>
                                </Pressable>
                            </Box>
                            {isEditMode && (
                                <Text variant="caption" color="tertiary" style={{ marginTop: 8, fontStyle: 'italic' }}>
                                    Type inherited from existing category
                                </Text>
                            )}
                        </Box>

                        {/* Color Picker */}
                        <Box mb="lg">
                            <ColorPicker selectedColor={color} onSelectColor={setColor} />
                        </Box>

                        {/* Icon Picker */}
                        <Box mb="xl">
                            <Text variant="caption" weight="bold" color="tertiary" style={styles.sectionLabel}>
                                Choose Icon
                            </Text>
                            <IconPicker selectedIcon={icon} onSelectIcon={setIcon} color={color} />
                        </Box>
                    </ScrollView>

                    {/* Fixed Footer Actions */}
                    <Box pt="md" style={styles.footer}>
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
                            <TouchableOpacity
                                style={[
                                    styles.deleteButton,
                                    {
                                        borderRadius: theme.radii.button,
                                        borderColor: theme.colors.error,
                                        marginTop: 12,
                                    },
                                ]}
                                onPress={onDelete}
                            >
                                <Box row align="center" gap="xs">
                                    <Ionicons name="trash-outline" size={18} color={theme.colors.error} />
                                    <Text variant="subheading" weight="bold" color="error">
                                        Delete Category
                                    </Text>
                                </Box>
                            </TouchableOpacity>
                        )}
                    </Box>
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
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    sheet: {
        padding: 24,
        paddingBottom: Platform.OS === 'ios' ? 20 : 16, // Reduced, footer handles safe area
        maxHeight: '92%',
    },
    footer: {
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
        paddingTop: 16,
        paddingBottom: Platform.OS === 'ios' ? 32 : 12,
        backgroundColor: 'transparent',
    },
    sectionLabel: {
        marginBottom: 12,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    segmentContainer: {
        backgroundColor: '#F3F4F6',
        borderRadius: 16,
        padding: 4,
        gap: 4,
    },
    segmentButton: {
        flex: 1,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
    },
    submitButton: {
        height: 56,
        alignItems: 'center',
        justifyContent: 'center',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    deleteButton: {
        height: 56,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1.5,
        borderStyle: 'dashed',
    },
});

