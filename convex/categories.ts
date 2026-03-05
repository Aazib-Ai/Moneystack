/**
 * Category Mutations and Queries
 * 
 * Convex backend operations for syncing categories.
 */

import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

/**
 * Sync a category from client to server
 * Handles both create and update operations
 */
export const syncCategory = mutation({
    args: {
        localId: v.string(),
        name: v.string(),
        type: v.union(v.literal("income"), v.literal("expense")),
        icon: v.string(),
        color: v.string(),
        budgetRule: v.union(v.literal("need"), v.literal("want"), v.literal("exclude")),
        isMoneyDial: v.boolean(),
        isVisible: v.boolean(),
        isDefault: v.boolean(),
        sortOrder: v.number(),
        createdAt: v.number(),
        updatedAt: v.number(),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            throw new Error("Not authenticated");
        }

        // Get user from database
        const user = await ctx.db
            .query("users")
            .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!user) {
            throw new Error("User not found");
        }

        // Check if category already exists
        const existing = await ctx.db
            .query("categories")
            .withIndex("by_local_id", (q) =>
                q.eq("userId", user._id).eq("localId", args.localId)
            )
            .unique();

        if (existing) {
            // Update existing category
            await ctx.db.patch(existing._id, {
                name: args.name,
                type: args.type,
                icon: args.icon,
                color: args.color,
                budgetRule: args.budgetRule,
                isMoneyDial: args.isMoneyDial,
                isVisible: args.isVisible,
                isDefault: args.isDefault,
                sortOrder: args.sortOrder,
                updatedAt: args.updatedAt,
            });
            return existing._id;
        } else {
            // Create new category
            const categoryId = await ctx.db.insert("categories", {
                userId: user._id,
                localId: args.localId,
                name: args.name,
                type: args.type,
                icon: args.icon,
                color: args.color,
                budgetRule: args.budgetRule,
                isMoneyDial: args.isMoneyDial,
                isVisible: args.isVisible,
                isDefault: args.isDefault,
                sortOrder: args.sortOrder,
                createdAt: args.createdAt,
                updatedAt: args.updatedAt,
            });
            return categoryId;
        }
    },
});

/**
 * Bulk sync multiple categories
 */
export const bulkSyncCategories = mutation({
    args: {
        categories: v.array(
            v.object({
                localId: v.string(),
                name: v.string(),
                type: v.union(v.literal("income"), v.literal("expense")),
                icon: v.string(),
                color: v.string(),
                budgetRule: v.union(v.literal("need"), v.literal("want"), v.literal("exclude")),
                isMoneyDial: v.boolean(),
                isVisible: v.boolean(),
                isDefault: v.boolean(),
                sortOrder: v.number(),
                createdAt: v.number(),
                updatedAt: v.number(),
            })
        ),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            throw new Error("Not authenticated");
        }

        const user = await ctx.db
            .query("users")
            .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!user) {
            throw new Error("User not found");
        }

        const results = [];

        for (const cat of args.categories) {
            // Check if exists
            const existing = await ctx.db
                .query("categories")
                .withIndex("by_local_id", (q) =>
                    q.eq("userId", user._id).eq("localId", cat.localId)
                )
                .unique();

            if (existing) {
                await ctx.db.patch(existing._id, {
                    name: cat.name,
                    type: cat.type,
                    icon: cat.icon,
                    color: cat.color,
                    budgetRule: cat.budgetRule,
                    isMoneyDial: cat.isMoneyDial,
                    isVisible: cat.isVisible,
                    isDefault: cat.isDefault,
                    sortOrder: cat.sortOrder,
                    updatedAt: cat.updatedAt,
                });
                results.push({ localId: cat.localId, convexId: existing._id });
            } else {
                const id = await ctx.db.insert("categories", {
                    userId: user._id,
                    localId: cat.localId,
                    name: cat.name,
                    type: cat.type,
                    icon: cat.icon,
                    color: cat.color,
                    budgetRule: cat.budgetRule,
                    isMoneyDial: cat.isMoneyDial,
                    isVisible: cat.isVisible,
                    isDefault: cat.isDefault,
                    sortOrder: cat.sortOrder,
                    createdAt: cat.createdAt,
                    updatedAt: cat.updatedAt,
                });
                results.push({ localId: cat.localId, convexId: id });
            }
        }

        return results;
    },
});

/**
 * Delete a category (soft delete)
 */
export const deleteCategory = mutation({
    args: {
        localId: v.string(),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            throw new Error("Not authenticated");
        }

        const user = await ctx.db
            .query("users")
            .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!user) {
            throw new Error("User not found");
        }

        const category = await ctx.db
            .query("categories")
            .withIndex("by_local_id", (q) =>
                q.eq("userId", user._id).eq("localId", args.localId)
            )
            .unique();

        if (category) {
            await ctx.db.patch(category._id, {
                deletedAt: Date.now(),
                updatedAt: Date.now(),
            });
        }
    },
});

/**
 * Get all categories for current user
 */
export const getCategories = query({
    args: {
        type: v.optional(v.union(v.literal("income"), v.literal("expense"))),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            return [];
        }

        const user = await ctx.db
            .query("users")
            .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!user) {
            return [];
        }

        let query = ctx.db
            .query("categories")
            .withIndex(args.type ? "by_user_type" : "by_user", (q) =>
                args.type
                    ? q.eq("userId", user._id).eq("type", args.type)
                    : q.eq("userId", user._id)
            )
            .filter((q) => q.eq(q.field("deletedAt"), undefined));

        return await query.collect();
    },
});

/**
 * Get categories since a timestamp (for delta sync)
 */
export const getCategoriesSince = query({
    args: {
        since: v.number(),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            return [];
        }

        const user = await ctx.db
            .query("users")
            .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!user) {
            return [];
        }

        const categories = await ctx.db
            .query("categories")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .filter((q) => q.gte(q.field("updatedAt"), args.since))
            .collect();

        return categories;
    },
});

/**
 * Migrate transactions from one category to another
 * Used during safe-delete flow
 */
export const migrateTransactions = mutation({
    args: {
        fromCategoryId: v.string(),  // localId
        toCategoryId: v.string(),    // localId
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            throw new Error("Not authenticated");
        }

        const user = await ctx.db
            .query("users")
            .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!user) {
            throw new Error("User not found");
        }

        // Get all transactions with the old category
        const transactions = await ctx.db
            .query("transactions")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .filter((q) => q.eq(q.field("categoryId"), args.fromCategoryId))
            .collect();

        // Update each transaction
        for (const tx of transactions) {
            await ctx.db.patch(tx._id, {
                categoryId: args.toCategoryId,
                updatedAt: Date.now(),
            });
        }

        return { migratedCount: transactions.length };
    },
});

/**
 * Seed default categories for a new user
 */
export const seedCategories = mutation({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            throw new Error("Not authenticated");
        }

        const user = await ctx.db
            .query("users")
            .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!user) {
            throw new Error("User not found");
        }

        // Check if user already has categories
        const existing = await ctx.db
            .query("categories")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .first();

        if (existing) {
            return { message: "Categories already seeded" };
        }

        const now = Date.now();
        const defaults = [
            // ── Income ──
            { name: "Salary", type: "income" as const, icon: "💰", color: "categoryGreen", budgetRule: "exclude" as const, sortOrder: 0 },
            { name: "Freelance", type: "income" as const, icon: "💻", color: "categoryBlue", budgetRule: "exclude" as const, sortOrder: 1 },
            { name: "Investments", type: "income" as const, icon: "📈", color: "categoryPurple", budgetRule: "exclude" as const, sortOrder: 2 },
            { name: "Gift", type: "income" as const, icon: "🎁", color: "categoryPink", budgetRule: "exclude" as const, sortOrder: 3 },

            // ── Needs ──
            { name: "Rent", type: "expense" as const, icon: "🏠", color: "categoryDeepGreen", budgetRule: "need" as const, sortOrder: 10 },
            { name: "Groceries", type: "expense" as const, icon: "🛒", color: "categoryGreen", budgetRule: "need" as const, sortOrder: 11 },
            { name: "Utilities", type: "expense" as const, icon: "💡", color: "categoryOrange", budgetRule: "need" as const, sortOrder: 12 },
            { name: "Transport", type: "expense" as const, icon: "🚗", color: "categoryBlue", budgetRule: "need" as const, sortOrder: 13 },
            { name: "Healthcare", type: "expense" as const, icon: "🏥", color: "categoryPink", budgetRule: "need" as const, sortOrder: 14 },

            // ── Wants ──
            { name: "Dining Out", type: "expense" as const, icon: "🍔", color: "categoryOrange", budgetRule: "want" as const, sortOrder: 20 },
            { name: "Entertainment", type: "expense" as const, icon: "🎬", color: "categoryPurple", budgetRule: "want" as const, sortOrder: 21 },
            { name: "Shopping", type: "expense" as const, icon: "🛍️", color: "categoryPink", budgetRule: "want" as const, sortOrder: 22 },
            { name: "Travel", type: "expense" as const, icon: "✈️", color: "categoryBlue", budgetRule: "want" as const, sortOrder: 23 },
            { name: "Coffee", type: "expense" as const, icon: "☕", color: "categoryOrange", budgetRule: "want" as const, sortOrder: 24 },
            { name: "Fitness", type: "expense" as const, icon: "💪", color: "categoryGreen", budgetRule: "want" as const, sortOrder: 25 },

            // ── Savings / Exclude ──
            { name: "Savings", type: "expense" as const, icon: "🏦", color: "categoryDeepPurple", budgetRule: "exclude" as const, sortOrder: 30 },
            { name: "Taxes", type: "expense" as const, icon: "📋", color: "categoryGrey", budgetRule: "exclude" as const, sortOrder: 31 },
        ];

        for (const def of defaults) {
            await ctx.db.insert("categories", {
                userId: user._id,
                localId: `default-${def.name.toLowerCase().replace(/\s+/g, '-')}`,
                name: def.name,
                type: def.type,
                icon: def.icon,
                color: def.color,
                budgetRule: def.budgetRule,
                isMoneyDial: false,
                isVisible: true,
                isDefault: true,
                sortOrder: def.sortOrder,
                createdAt: now,
                updatedAt: now,
            });
        }

        return { message: "Default categories seeded", count: defaults.length };
    },
});

/**
 * Deduplicate categories for a user.
 * Keeps the category with a "default-" prefixed localId (canonical) or the oldest.
 * Deletes duplicates that share the same name + type.
 */
export const deduplicateCategories = mutation({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            throw new Error("Not authenticated");
        }

        const user = await ctx.db
            .query("users")
            .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!user) {
            throw new Error("User not found");
        }

        const allCategories = await ctx.db
            .query("categories")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .filter((q) => q.eq(q.field("deletedAt"), undefined))
            .collect();

        // Group by name + type
        const groups = new Map<string, typeof allCategories>();
        for (const cat of allCategories) {
            const key = `${cat.name.toLowerCase()}|${cat.type}`;
            if (!groups.has(key)) {
                groups.set(key, []);
            }
            groups.get(key)!.push(cat);
        }

        let deletedCount = 0;

        for (const [, cats] of groups) {
            if (cats.length <= 1) continue;

            // Prefer the one with "default-" localId, otherwise keep the oldest
            cats.sort((a, b) => {
                const aIsDefault = a.localId.startsWith("default-") ? 0 : 1;
                const bIsDefault = b.localId.startsWith("default-") ? 0 : 1;
                if (aIsDefault !== bIsDefault) return aIsDefault - bIsDefault;
                return a.createdAt - b.createdAt;
            });

            // Keep first, delete rest
            for (let i = 1; i < cats.length; i++) {
                await ctx.db.delete(cats[i]._id);
                deletedCount++;
            }
        }

        return { message: `Deduplicated categories`, deletedCount };
    },
});
