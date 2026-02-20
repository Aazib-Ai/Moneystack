/**
 * useCategories Hook
 * 
 * React hook for category operations with caching support.
 */

import { categoryCache } from '@/services/categoryCache';
import { categoryService } from '@/services/categoryService';
import { syncManager } from '@/services/syncManager';
import { Category, CategoryFilters, CreateCategoryInput, UpdateCategoryInput } from '@/types/category';
import { useCallback, useEffect, useState } from 'react';

export function useCategories(filters?: CategoryFilters) {
    const [categories, setCategories] = useState<Category[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    /**
     * Load categories from cache/database
     */
    const loadCategories = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);
            const data = await categoryCache.getCategories(filters);

            // Auto-seed if empty and no filters (meaning we're loading "all")
            if (data.length === 0 && !filters) {
                console.log('useCategories: No categories found, seeding defaults...');
                await categoryService.seedDefaultCategories();
                // Reload after seeding
                const seeded = await categoryCache.getCategories(filters);
                setCategories(seeded);
            } else {
                setCategories(data);
            }
        } catch (err) {
            setError(err as Error);
            console.error('Failed to load categories:', err);
        } finally {
            setIsLoading(false);
        }
    }, [filters?.type, filters?.isVisible, filters?.searchQuery]);

    /**
     * Create a new category
     */
    const createCategory = useCallback(async (input: CreateCategoryInput): Promise<Category> => {
        const category = await categoryService.createCategory(input);
        categoryCache.invalidate();
        await loadCategories();
        return category;
    }, [loadCategories]);

    /**
     * Update an existing category
     */
    const updateCategory = useCallback(async (id: string, input: UpdateCategoryInput): Promise<Category | null> => {
        const category = await categoryService.updateCategory(id, input);
        categoryCache.invalidate();
        await loadCategories();
        return category;
    }, [loadCategories]);

    /**
     * Delete a category
     */
    const deleteCategory = useCallback(async (id: string): Promise<void> => {
        await categoryService.deleteCategory(id);
        categoryCache.invalidate();
        await loadCategories();
    }, [loadCategories]);

    /**
     * Get a single category by ID
     */
    const getCategoryById = useCallback(async (id: string): Promise<Category | null> => {
        return await categoryCache.getCategoryById(id);
    }, []);

    /**
     * Migrate transactions from one category to another
     */
    const migrateTransactions = useCallback(async (fromCategoryId: string, toCategoryId: string): Promise<number> => {
        return await categoryService.migrateTransactions(fromCategoryId, toCategoryId);
    }, []);

    /**
     * Get transaction count for a category
     */
    const getTransactionCount = useCallback(async (categoryId: string): Promise<number> => {
        return await categoryService.getTransactionCountForCategory(categoryId);
    }, []);

    /**
     * Refresh categories (force reload)
     */
    const refreshCategories = useCallback(async () => {
        categoryCache.invalidate();
        await loadCategories();
    }, [loadCategories]);

    // Load categories on mount and when filters change
    useEffect(() => {
        loadCategories();
    }, [loadCategories]);

    /**
     * Auto-refresh on Sync (Login/Background Sync)
     */
    useEffect(() => {
        const unsubscribe = syncManager.addListener(() => {
            console.log('useCategories: Sync complete, reloading data...');
            loadCategories();
        });
        return unsubscribe;
    }, [loadCategories]);

    // Derived data
    const incomeCategories = categories.filter(cat => cat.type === 'income');
    const expenseCategories = categories.filter(cat => cat.type === 'expense');

    return {
        categories,
        incomeCategories,
        expenseCategories,
        isLoading,
        error,
        createCategory,
        updateCategory,
        deleteCategory,
        getCategoryById,
        migrateTransactions,
        getTransactionCount,
        refreshCategories,
    };
}
