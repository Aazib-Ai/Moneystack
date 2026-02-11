/**
 * Category Management Screen
 * 
 * Main screen for managing income and expense categories.
 */

import { CategoryCard, CategoryModal, DeleteCategoryModal } from '@/components/categories';
import { Box, Text } from '@/components/ui';
import { useCategories } from '@/hooks/useCategories';
import { BudgetRule, Category, CreateCategoryInput, UpdateCategoryInput } from '@/types/category';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    View,
} from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

export default function CategoryManagementScreen() {
    const { theme } = useUnistyles();
    const {
        categories,
        incomeCategories,
        expenseCategories,
        isLoading,
        createCategory,
        updateCategory,
        deleteCategory,
        migrateTransactions,
        getTransactionCount,
    } = useCategories();

    const [activeTab, setActiveTab] = useState<'income' | 'expense'>('expense');
    const [modalVisible, setModalVisible] = useState(false);
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
    const [transactionCount, setTransactionCount] = useState(0);

    const displayedCategories = activeTab === 'income' ? incomeCategories : expenseCategories;

    // Handle create new category
    const handleCreate = () => {
        setSelectedCategory(null);
        setModalVisible(true);
    };

    // Handle edit category
    const handleEdit = (category: Category) => {
        setSelectedCategory(category);
        setModalVisible(true);
    };

    // Handle delete initiation
    const handleDeleteInit = async (category: Category) => {
        setSelectedCategory(category);
        const count = await getTransactionCount(category.id);
        setTransactionCount(count);
        setModalVisible(false);
        setDeleteModalVisible(true);
    };

    // Handle category submission (create or update)
    const handleSubmit = async (input: CreateCategoryInput | UpdateCategoryInput) => {
        if (selectedCategory) {
            // Update existing
            await updateCategory(selectedCategory.id, input as UpdateCategoryInput);
        } else {
            // Create new
            await createCategory({ ...input, type: activeTab } as CreateCategoryInput);
        }
    };

    // Handle direct delete (no transactions)
    const handleConfirmDelete = async () => {
        if (!selectedCategory) return;
        await deleteCategory(selectedCategory.id);
    };

    // Handle migrate and delete
    const handleMigrateAndDelete = async (targetCategoryId: string) => {
        if (!selectedCategory) return;
        await migrateTransactions(selectedCategory.id, targetCategoryId);
        await deleteCategory(selectedCategory.id);
    };

    // Handle budget rule update
    const handleUpdateBudgetRule = async (category: Category, budgetRule: BudgetRule) => {
        await updateCategory(category.id, { budgetRule });
    };

    // Handle money dial toggle
    const handleToggleMoneyDial = async (category: Category, value: boolean) => {
        await updateCategory(category.id, { isMoneyDial: value });
    };

    // Handle visibility toggle
    const handleToggleVisibility = async (category: Category, value: boolean) => {
        await updateCategory(category.id, { isVisible: value });
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
            {/* Header */}
            <Box row justify="space-between" align="center" px="lg" py="md">
                <Pressable onPress={() => router.back()} hitSlop={8}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.textHeading} />
                </Pressable>
                <Text variant="heading" weight="bold">
                    Categories
                </Text>
                <Pressable onPress={handleCreate} hitSlop={8}>
                    <Ionicons name="add-circle" size={28} color={theme.colors.primary} />
                </Pressable>
            </Box>

            {/* Tab Selector */}
            <Box row gap="md" px="lg" mb="md">
                <Pressable
                    style={[
                        styles.tab,
                        {
                            backgroundColor:
                                activeTab === 'income' ? theme.colors.primary : theme.colors.border,
                            borderRadius: theme.radii.button,
                            flex: 1,
                        },
                    ]}
                    onPress={() => setActiveTab('income')}
                >
                    <Text
                        variant="subheading"
                        weight="semibold"
                        color={activeTab === 'income' ? 'secondary' : 'textBody'}
                    >
                        Income ({incomeCategories.length})
                    </Text>
                </Pressable>

                <Pressable
                    style={[
                        styles.tab,
                        {
                            backgroundColor:
                                activeTab === 'expense' ? theme.colors.primary : theme.colors.border,
                            borderRadius: theme.radii.button,
                            flex: 1,
                        },
                    ]}
                    onPress={() => setActiveTab('expense')}
                >
                    <Text
                        variant="subheading"
                        weight="semibold"
                        color={activeTab === 'expense' ? 'secondary' : 'textBody'}
                    >
                        Expenses ({expenseCategories.length})
                    </Text>
                </Pressable>
            </Box>

            {/* Category List */}
            {isLoading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                </View>
            ) : (
                <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
                    {displayedCategories.length === 0 ? (
                        <Box align="center" justify="center" style={{ paddingTop: 60 }}>
                            <Ionicons name="folder-open-outline" size={64} color={theme.colors.border} />
                            <Text variant="body" color="tertiary" style={{ marginTop: 16 }}>
                                No {activeTab} categories yet
                            </Text>
                            <Text variant="caption" color="tertiary">
                                Tap + to create one
                            </Text>
                        </Box>
                    ) : (
                        displayedCategories.map((category) => (
                            <CategoryCard
                                key={category.id}
                                category={category}
                                onEdit={handleEdit}
                                onUpdateBudgetRule={(rule) => handleUpdateBudgetRule(category, rule)}
                                onToggleMoneyDial={(value) => handleToggleMoneyDial(category, value)}
                                onToggleVisibility={(value) => handleToggleVisibility(category, value)}
                            />
                        ))
                    )}
                </ScrollView>
            )}

            {/* Category Modal */}
            <CategoryModal
                visible={modalVisible}
                category={selectedCategory || undefined}
                onClose={() => setModalVisible(false)}
                onSubmit={handleSubmit}
                onDelete={selectedCategory ? () => handleDeleteInit(selectedCategory) : undefined}
            />

            {/* Delete Modal */}
            {selectedCategory && (
                <DeleteCategoryModal
                    visible={deleteModalVisible}
                    category={selectedCategory}
                    transactionCount={transactionCount}
                    availableCategories={categories}
                    onClose={() => setDeleteModalVisible(false)}
                    onConfirmDelete={handleConfirmDelete}
                    onMigrateAndDelete={handleMigrateAndDelete}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    tab: {
        paddingVertical: 12,
        alignItems: 'center',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
