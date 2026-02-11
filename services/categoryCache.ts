/**
 * Category Cache
 * 
 * In-memory cache for categories to reduce database queries.
 * Mirrors the pattern from transactionCache.ts
 */

import { Category, CategoryFilters } from '@/types/category';
import { categoryService } from './categoryService';

class CategoryCache {
    private cache: Category[] | null = null;
    private lastFetch: number = 0;
    private readonly CACHE_TTL = 60000; // 1 minute

    /**
     * Get categories from cache or fetch from database
     */
    async getCategories(filters?: CategoryFilters): Promise<Category[]> {
        const now = Date.now();

        // Return cached data if still valid
        if (this.cache && (now - this.lastFetch) < this.CACHE_TTL) {
            return this.filterCategories(this.cache, filters);
        }

        // Fetch from database
        const categories = await categoryService.getCategories();
        this.cache = categories;
        this.lastFetch = now;

        return this.filterCategories(categories, filters);
    }

    /**
     * Filter cached categories
     */
    private filterCategories(categories: Category[], filters?: CategoryFilters): Category[] {
        if (!filters) return categories;

        return categories.filter(cat => {
            if (filters.type && cat.type !== filters.type) return false;
            if (filters.isVisible !== undefined && cat.isVisible !== filters.isVisible) return false;
            if (filters.searchQuery && !cat.name.toLowerCase().includes(filters.searchQuery.toLowerCase())) return false;
            return true;
        });
    }

    /**
     * Invalidate cache (call after mutations)
     */
    invalidate(): void {
        this.cache = null;
        this.lastFetch = 0;
    }

    /**
     * Warm up cache (pre-load on app start)
     */
    async warmUp(): Promise<void> {
        await this.getCategories();
    }

    /**
     * Get a single category by ID from cache
     */
    async getCategoryById(id: string): Promise<Category | null> {
        const categories = await this.getCategories();
        return categories.find(cat => cat.id === id) || null;
    }
}

export const categoryCache = new CategoryCache();
