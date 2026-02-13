/**
 * CategoryPickerSheet
 * 
 * Bottom sheet for picking a category. Filtered by type (income/expense).
 */

import { Box, Text } from '@/components/ui';
import { Category } from '@/types/category';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import {
    FlatList,
    Modal,
    Pressable,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface CategoryPickerSheetProps {
    visible: boolean;
    onClose: () => void;
    categories: Category[];
    selectedCategoryId?: string;
    onSelect: (category: Category) => void;
}

export const CategoryPickerSheet: React.FC<CategoryPickerSheetProps> = ({
    visible,
    onClose,
    categories,
    selectedCategoryId,
    onSelect,
}) => {
    const { theme } = useUnistyles();

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <Box flex={1} justify="flex-end">
                <Pressable style={styles.backdrop} onPress={onClose} />
                <Box
                    bg="surface"
                    style={[
                        styles.sheet,
                        {
                            borderTopLeftRadius: theme.radii.card,
                            borderTopRightRadius: theme.radii.card,
                            maxHeight: '70%',
                        },
                    ]}
                >
                    {/* Header */}
                    <Box row justify="space-between" align="center" mb="lg">
                        <Text variant="subheading" weight="bold">
                            Select Category
                        </Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color={theme.colors.textHeading} />
                        </TouchableOpacity>
                    </Box>

                    {/* Grid List */}
                    <FlatList
                        data={categories}
                        keyExtractor={(item) => item.id}
                        numColumns={3}
                        renderItem={({ item }) => {
                            const isSelected = item.id === selectedCategoryId;
                            return (
                                <TouchableOpacity
                                    onPress={() => {
                                        Haptics.selectionAsync();
                                        onSelect(item);
                                        onClose();
                                    }}
                                    style={[
                                        styles.categoryItem,
                                        {
                                            backgroundColor: isSelected ? theme.colors.background : 'transparent',
                                            borderColor: isSelected ? theme.colors.primary : 'transparent',
                                            borderWidth: 1,
                                            borderRadius: theme.radii.card,
                                        },
                                    ]}
                                >
                                    <Box center>
                                        <Box center style={[styles.iconBg, { backgroundColor: theme.colors[item.color as keyof typeof theme.colors] || theme.colors.categoryGreyLight, opacity: 0.9 }]}>
                                            <Text style={{ fontSize: 24 }}>{item.icon}</Text>
                                        </Box>
                                        <Text
                                            variant="caption"
                                            center
                                            mt="xs"
                                            weight={isSelected ? 'bold' : 'medium'}
                                            color={isSelected ? 'primary' : 'textBody'}
                                            numberOfLines={1}
                                        >
                                            {item.name}
                                        </Text>
                                    </Box>
                                </TouchableOpacity>
                            );
                        }}
                        contentContainerStyle={{ paddingBottom: 40 }}
                    />
                </Box>
            </Box>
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
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    sheet: {
        padding: 24,
    },
    categoryItem: {
        flex: 1 / 3,
        padding: 12,
        alignItems: 'center',
        justifyContent: 'center',
        aspectRatio: 1,
    },
    iconBg: {
        width: 50,
        height: 50,
        borderRadius: 25,
    }
});
