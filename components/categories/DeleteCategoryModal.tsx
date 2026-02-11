/**
 * DeleteCategoryModal Component
 * 
 * Safe delete flow with transaction migration.
 */

import { Box, Text } from '@/components/ui';
import { Category } from '@/types/category';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Modal,
    Pressable,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface DeleteCategoryModalProps {
    visible: boolean;
    category: Category;
    transactionCount: number;
    availableCategories: Category[]; // For migration dropdown
    onClose: () => void;
    onConfirmDelete: () => Promise<void>;
    onMigrateAndDelete: (targetCategoryId: string) => Promise<void>;
}

export const DeleteCategoryModal: React.FC<DeleteCategoryModalProps> = ({
    visible,
    category,
    transactionCount,
    availableCategories,
    onClose,
    onConfirmDelete,
    onMigrateAndDelete,
}) => {
    const { theme } = useUnistyles();
    const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Reset selection when modal opens
    useEffect(() => {
        if (visible) {
            setSelectedTargetId(null);
        }
    }, [visible]);

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            if (transactionCount === 0) {
                // Safe to delete directly
                await onConfirmDelete();
            } else {
                // Must migrate first
                if (!selectedTargetId) return;
                await onMigrateAndDelete(selectedTargetId);
            }
            onClose();
        } catch (error) {
            console.error('Failed to delete category:', error);
        } finally {
            setIsDeleting(false);
        }
    };

    const canDelete = transactionCount === 0 || selectedTargetId !== null;

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <Pressable style={styles.backdrop} onPress={onClose}>
                <Pressable
                    style={[
                        styles.dialog,
                        {
                            backgroundColor: theme.colors.surface,
                            borderRadius: theme.radii.card,
                        },
                    ]}
                    onPress={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <Box row justify="space-between" align="center" mb="md">
                        <Box row align="center" gap="sm">
                            <Ionicons name="warning" size={24} color={theme.colors.error} />
                            <Text variant="heading" weight="bold" color="error">
                                Delete Category
                            </Text>
                        </Box>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color={theme.colors.textHeading} />
                        </TouchableOpacity>
                    </Box>

                    {/* Content */}
                    {transactionCount === 0 ? (
                        // Safe delete
                        <Box mb="lg">
                            <Text variant="body" color="textBody">
                                Are you sure you want to delete "{category.name}"? This action cannot be undone.
                            </Text>
                        </Box>
                    ) : (
                        // Migration required
                        <Box mb="lg">
                            <Text variant="body" color="textBody" style={{ marginBottom: 12 }}>
                                This category contains{' '}
                                <Text weight="bold" color="textHeading">
                                    {transactionCount} transaction{transactionCount > 1 ? 's' : ''}
                                </Text>
                                . Where should they be moved?
                            </Text>

                            {/* Category Selection */}
                            <Box gap="xs">
                                {availableCategories
                                    .filter((cat) => cat.id !== category.id && cat.type === category.type)
                                    .map((cat) => (
                                        <Pressable
                                            key={cat.id}
                                            style={[
                                                styles.categoryOption,
                                                {
                                                    backgroundColor:
                                                        selectedTargetId === cat.id
                                                            ? theme.colors.primary + '20'
                                                            : theme.colors.border,
                                                    borderRadius: theme.radii.input,
                                                    borderWidth: selectedTargetId === cat.id ? 2 : 0,
                                                    borderColor: theme.colors.primary,
                                                },
                                            ]}
                                            onPress={() => setSelectedTargetId(cat.id)}
                                        >
                                            <Box row align="center" gap="sm">
                                                <Text style={{ fontSize: 20 }}>{cat.icon}</Text>
                                                <Text variant="body" weight="medium" color="textHeading">
                                                    {cat.name}
                                                </Text>
                                            </Box>
                                            {selectedTargetId === cat.id && (
                                                <Ionicons name="checkmark-circle" size={20} color={theme.colors.primary} />
                                            )}
                                        </Pressable>
                                    ))}
                            </Box>
                        </Box>
                    )}

                    {/* Actions */}
                    <Box row gap="md">
                        <Pressable
                            style={[
                                styles.button,
                                {
                                    backgroundColor: theme.colors.border,
                                    borderRadius: theme.radii.button,
                                    flex: 1,
                                },
                            ]}
                            onPress={onClose}
                            disabled={isDeleting}
                        >
                            <Text variant="subheading" weight="semibold" color="textHeading">
                                Cancel
                            </Text>
                        </Pressable>

                        <Pressable
                            style={[
                                styles.button,
                                {
                                    backgroundColor: theme.colors.error,
                                    borderRadius: theme.radii.button,
                                    flex: 1,
                                    opacity: !canDelete || isDeleting ? 0.5 : 1,
                                },
                            ]}
                            onPress={handleDelete}
                            disabled={!canDelete || isDeleting}
                        >
                            {isDeleting ? (
                                <ActivityIndicator color={theme.colors.surface} />
                            ) : (
                                <Text variant="subheading" weight="bold" color="inverseText">
                                    {transactionCount === 0 ? 'Delete' : 'Migrate & Delete'}
                                </Text>
                            )}
                        </Pressable>
                    </Box>
                </Pressable>
            </Pressable>
        </Modal>
    );
};

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    dialog: {
        width: '100%',
        maxWidth: 400,
        padding: 24,
    },
    categoryOption: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 12,
    },
    button: {
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
