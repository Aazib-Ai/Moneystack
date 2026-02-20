/**
 * Category Budget Settings Mutations and Queries
 */

import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const syncCategoryBudgetSetting = mutation({
    args: {
        localId: v.string(),
        categoryLocalId: v.string(),
        mode: v.union(v.literal("off"), v.literal("fixed"), v.literal("percent_of_income"), v.literal("bill_based")),
        fixedAmount: v.optional(v.number()),
        percentOfIncome: v.optional(v.number()),
        includeBillsInBudget: v.boolean(),
        rolloverEnabled: v.boolean(),
        priority: v.union(v.literal("normal"), v.literal("problem_category")),
        createdAt: v.number(),
        updatedAt: v.number(),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Not authenticated");

        const user = await ctx.db
            .query("users")
            .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!user) throw new Error("User not found");

        const existing = await ctx.db
            .query("categoryBudgetSettings")
            .withIndex("by_local_id", (q) =>
                q.eq("userId", user._id).eq("localId", args.localId)
            )
            .unique();

        if (existing) {
            await ctx.db.patch(existing._id, {
                categoryLocalId: args.categoryLocalId,
                mode: args.mode,
                fixedAmount: args.fixedAmount,
                percentOfIncome: args.percentOfIncome,
                includeBillsInBudget: args.includeBillsInBudget,
                rolloverEnabled: args.rolloverEnabled,
                priority: args.priority,
                updatedAt: args.updatedAt,
            });
            return existing._id;
        } else {
            return await ctx.db.insert("categoryBudgetSettings", {
                userId: user._id,
                localId: args.localId,
                categoryLocalId: args.categoryLocalId,
                mode: args.mode,
                fixedAmount: args.fixedAmount,
                percentOfIncome: args.percentOfIncome,
                includeBillsInBudget: args.includeBillsInBudget,
                rolloverEnabled: args.rolloverEnabled,
                priority: args.priority,
                createdAt: args.createdAt,
                updatedAt: args.updatedAt,
            });
        }
    },
});

export const getCategoryBudgetSettings = query({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return [];

        const user = await ctx.db
            .query("users")
            .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!user) return [];

        return await ctx.db
            .query("categoryBudgetSettings")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .filter((q) => q.eq(q.field("deletedAt"), undefined))
            .collect();
    },
});
