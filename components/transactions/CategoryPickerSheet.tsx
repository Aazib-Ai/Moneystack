import { Box, Text } from '@/components/ui';
import { Category } from '@/types/category';
import { isEmoji } from '@/utils/icon';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import {
    FlatList,
    Modal,
    Pressable,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

interface CategoryPickerSheetProps {
    visible: boolean;
    onClose: () => void;
    categories: Category[];
    selectedCategoryId?: string;
    onSelect: (category: Category) => void;
    onAddCategory?: () => void;
    onEditCategory?: (category: Category) => void;
    noModal?: boolean;
}

export const CategoryPickerSheet: React.FC<CategoryPickerSheetProps> = ({
    visible,
    onClose,
    categories,
    selectedCategoryId,
    onSelect,
    onAddCategory,
    onEditCategory,
    noModal = false,
}) => {
    const { theme } = useUnistyles();
    const insets = useSafeAreaInsets();

    const data = onAddCategory ? [{ id: 'ADD_NEW_CATEGORY_ITEM' } as Category, ...categories] : categories;

    const renderContent = () => (
        <Box flex={1} justify="flex-end">
            <Box
                bg="surface"
                style={[
                    styles.sheet,
                    {
                        borderTopLeftRadius: 32,
                        borderTopRightRadius: 32,
                        maxHeight: '80%',
                        paddingBottom: Math.max(insets.bottom, 24),
                        shadowColor: theme.colors.shadow,
                    },
                ]}
            >
                {/* Handle */}
                <Box center mt="xs" mb="md">
                    <View style={[styles.handle, { backgroundColor: theme.colors.border }]} />
                </Box>

                {/* Header */}
                <Box row justify="space-between" align="center" mb="xl" px="sm">
                    <Text variant="subheading" weight="bold">
                        Select Category
                    </Text>
                    <TouchableOpacity
                        onPress={onClose}
                        style={[styles.closeButton, { backgroundColor: theme.colors.background }]}
                    >
                        <Ionicons name="close" size={20} color={theme.colors.textBody} />
                    </TouchableOpacity>
                </Box>

                {/* Grid List */}
                <FlatList
                    data={data}
                    keyExtractor={(item) => item.id}
                    numColumns={4}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item }) => {
                        if (item.id === 'ADD_NEW_CATEGORY_ITEM') {
                            return (
                                <TouchableOpacity
                                    onPress={() => {
                                        Haptics.selectionAsync();
                                        onAddCategory?.();
                                    }}
                                    style={styles.categoryItem}
                                >
                                    <Box center>
                                        <Box
                                            center
                                            style={[
                                                styles.iconBg,
                                                {
                                                    backgroundColor: theme.colors.background,
                                                    borderColor: theme.colors.border,
                                                    borderStyle: 'dashed',
                                                }
                                            ]}
                                        >
                                            <Ionicons name="add" size={28} color={theme.colors.tertiary} />
                                        </Box>
                                        <Text
                                            variant="caption"
                                            center
                                            mt="xs"
                                            weight="medium"
                                            color="tertiary"
                                            numberOfLines={1}
                                            style={{ fontSize: 11 }}
                                        >
                                            Add New
                                        </Text>
                                    </Box>
                                </TouchableOpacity>
                            );
                        }

                        const isSelected = item.id === selectedCategoryId;
                        const categoryColor = theme.colors[item.color as keyof typeof theme.colors] || theme.colors.primary;

                        return (
                            <TouchableOpacity
                                onPress={() => {
                                    Haptics.selectionAsync();
                                    onSelect(item);
                                    onClose();
                                }}
                                onLongPress={() => {
                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                                    onEditCategory?.(item);
                                }}
                                delayLongPress={300}
                                style={styles.categoryItem}
                            >
                                <Box center>
                                    <Box
                                        center
                                        style={[
                                            styles.iconBg,
                                            {
                                                backgroundColor: isSelected ? categoryColor + '25' : categoryColor + '12',
                                                borderColor: isSelected ? categoryColor : 'transparent',
                                            }
                                        ]}
                                    >
                                        {isEmoji(item.icon) ? (
                                            <Text style={{
                                                fontSize: 24,
                                            }}>
                                                {item.icon}
                                            </Text>
                                        ) : (
                                            <Ionicons
                                                name={item.icon as any}
                                                size={24}
                                                color={categoryColor}
                                            />
                                        )}

                                        {isSelected && (
                                            <View style={[
                                                styles.selectedBadge,
                                                {
                                                    backgroundColor: categoryColor,
                                                    borderColor: theme.colors.surface,
                                                    shadowColor: theme.colors.shadow,
                                                }
                                            ]}>
                                                <Ionicons name="checkmark" size={12} color={theme.colors.surface} />
                                            </View>
                                        )}
                                    </Box>
                                    <Text
                                        variant="caption"
                                        center
                                        mt="xs"
                                        weight={isSelected ? 'bold' : 'medium'}
                                        color={isSelected ? 'textHeading' : 'textBody'}
                                        numberOfLines={1}
                                        style={{ fontSize: 11 }}
                                    >
                                        {item.name}
                                    </Text>
                                </Box>
                            </TouchableOpacity>
                        );
                    }}
                />
            </Box>
        </Box>
    );

    if (noModal) {
        if (!visible) return null;
        return (
            <View style={[StyleSheet.absoluteFill, { zIndex: 100 }]}>
                {renderContent()}
            </View>
        );
    }

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <Pressable style={styles.backdrop} onPress={onClose} />
            {renderContent()}
        </Modal>
    );
};

const styles = StyleSheet.create({
    backdrop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'transparent', // Allow underlying sheet dimming to show
    },
    sheet: {
        paddingTop: 12,
        paddingHorizontal: 20,
        elevation: 24,
        shadowOffset: { width: 0, height: -10 },
        shadowOpacity: 0.15,
        shadowRadius: 20,
    },
    handle: {
        width: 40,
        height: 4,
        borderRadius: 2,
    },
    closeButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    categoryItem: {
        width: '25%',
        paddingVertical: 12, // Reduced to fit more comfortably
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconBg: {
        width: 64, // Sync with AddTransactionSheet hero size
        height: 64,
        borderRadius: 26, // Sync with AddTransactionSheet hero radius
        position: 'relative',
        borderWidth: 1.5,
    },
    selectedBadge: {
        position: 'absolute',
        top: -2,
        right: -2,
        width: 20,
        height: 20,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 3,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 3,
        borderWidth: 1.5,
    }
});
