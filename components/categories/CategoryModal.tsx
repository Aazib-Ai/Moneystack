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

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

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

    // Internal visibility state for exit animations
    const [isSheetVisible, setIsSheetVisible] = useState(false);

    // Animation Shared Values
    const segmentIndicatorX = useSharedValue(0);
    const containerWidth = useSharedValue(0);

    const SPRING_CONFIG = {
        damping: 20,
        stiffness: 150,
        mass: 0.8,
    };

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

    // specific effect for visibility sync
    useEffect(() => {
        if (visible) {
            setIsSheetVisible(true);
        }
    }, [visible]);

    // Animate segmented control on type change
    useEffect(() => {
        const idx = type === 'expense' ? 0 : 1;
        segmentIndicatorX.value = withSpring(idx, SPRING_CONFIG);
    }, [type]);

    const handleClose = () => {
        setIsSheetVisible(false);
        // Delay parent onClose to allow exit animation
        setTimeout(onClose, 250);
    };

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
            handleClose();
        } catch (error) {
            console.error('Failed to save category:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = () => {
        if (onDelete) {
            onDelete();
        }
    };

    const segmentIndicatorStyle = useAnimatedStyle(() => {
        return {
            transform: [{ translateX: segmentIndicatorX.value * (containerWidth.value / 2) }],
            width: (containerWidth.value / 2) - 8, // minus outer padding
        };
    });

    const containerOpacityStyle = useAnimatedStyle(() => ({
        opacity: containerWidth.value > 0 ? 1 : 0
    }));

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
                style={styles.container}
                pointerEvents="box-none"
            >
                {isSheetVisible && (
                    <Animated.View
                        entering={SlideInDown.springify().damping(20).stiffness(150).mass(0.8)}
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
                        <Box align="center" pt="md" pb="sm">
                            <Box
                                style={{
                                    width: 40,
                                    height: 4,
                                    borderRadius: 2,
                                    backgroundColor: theme.colors.border,
                                }}
                            />
                        </Box>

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
                                onPress={handleClose}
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
                            keyboardShouldPersistTaps="handled"
                            bounces={false}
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
                                autoFocus={false}
                                style={{
                                    borderRadius: theme.radii.input,
                                    backgroundColor: theme.colors.background,
                                    borderWidth: 1,
                                    borderColor: theme.colors.border,
                                }}
                            />

                            {/* Type Selector (Custom Segmented Control) */}
                            <Box mb="lg">
                                <Text variant="body" weight="medium" color="tertiary" style={{ marginBottom: 12 }}>
                                    Transaction Type
                                </Text>
                                <Animated.View
                                    style={[
                                        styles.segmentContainer,
                                        { backgroundColor: theme.colors.border },
                                        containerOpacityStyle
                                    ]}
                                    onLayout={(e) => {
                                        containerWidth.value = e.nativeEvent.layout.width;
                                    }}
                                >
                                    {/* Active Pill Background */}
                                    <Animated.View
                                        style={[
                                            styles.segmentPill,
                                            segmentIndicatorStyle,
                                            {
                                                backgroundColor: type === 'expense' ? theme.colors.error : theme.colors.income,
                                            }
                                        ]}
                                    />

                                    <Pressable
                                        style={styles.segmentButton}
                                        onPress={() => setType('expense')}
                                        disabled={isEditMode}
                                    >
                                        <Box row align="center" gap="xs">
                                            <Ionicons
                                                name="trending-down"
                                                size={16}
                                                color={type === 'expense' ? theme.colors.inverseText : theme.colors.textBody}
                                            />
                                            <Text
                                                variant="body"
                                                weight={type === 'expense' ? 'bold' : 'medium'}
                                                color={type === 'expense' ? 'inverseText' : 'textBody'}
                                            >
                                                Expense
                                            </Text>
                                        </Box>
                                    </Pressable>

                                    <Pressable
                                        style={styles.segmentButton}
                                        onPress={() => setType('income')}
                                        disabled={isEditMode}
                                    >
                                        <Box row align="center" gap="xs">
                                            <Ionicons
                                                name="trending-up"
                                                size={16}
                                                color={type === 'income' ? theme.colors.inverseText : theme.colors.textBody}
                                            />
                                            <Text
                                                variant="body"
                                                weight={type === 'income' ? 'bold' : 'medium'}
                                                color={type === 'income' ? 'inverseText' : 'textBody'}
                                            >
                                                Income
                                            </Text>
                                        </Box>
                                    </Pressable>
                                </Animated.View>
                            </Box>
                            {isEditMode && (
                                <Text variant="caption" color="tertiary" style={{ marginTop: 8, fontStyle: 'italic' }}>
                                    Type inherited from existing category
                                </Text>
                            )}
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
                        <Box row gap="md" align="center" pt="md" style={styles.footer}>
                            {isEditMode && onDelete && (
                                <TouchableOpacity
                                    style={[
                                        styles.deleteButtonCompact,
                                        {
                                            borderRadius: theme.radii.input,
                                            backgroundColor: theme.colors.errorSurface,
                                        },
                                    ]}
                                    onPress={handleDelete}
                                >
                                    <Ionicons name="trash-outline" size={20} color={theme.colors.error} />
                                </TouchableOpacity>
                            )}

                            <Pressable
                                style={[
                                    styles.submitButton,
                                    {
                                        flex: 1,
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
                        </Box>
                    </Animated.View>
                )}
            </KeyboardAvoidingView>
        </View >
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
        width: '100%',
        paddingHorizontal: 24, // Keep internal padding for existing children
        paddingTop: 12,
        paddingBottom: Platform.OS === 'ios' ? 36 : 24,
        maxHeight: SCREEN_HEIGHT * 0.88,
        borderTopLeftRadius: 28, // Match token usually, but explicitly ensuring
        borderTopRightRadius: 28,
        elevation: 24,
        shadowOffset: { width: 0, height: -8 },
        shadowOpacity: 0.15,
        shadowRadius: 24,
    },
    footer: {
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
        paddingTop: 16,
        paddingBottom: Platform.OS === 'ios' ? 36 : 24,
        backgroundColor: 'transparent',
    },
    sectionLabel: {
        marginBottom: 12,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    segmentContainer: {
        flexDirection: 'row',
        height: 48,
        padding: 4,
        position: 'relative',
        borderRadius: 999,
    },
    segmentPill: {
        position: 'absolute',
        top: 4,
        bottom: 4,
        borderRadius: 999,
    },
    segmentButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
    },
    submitButton: {
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    deleteButtonCompact: {
        width: 48,
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
    },
});

