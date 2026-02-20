/**
 * Budget Periods Mutations and Queries
 */

import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const syncBudgetPeriod = mutation({
    args: {
        localId: v.string(),
        startDate: v.number(),
        endDate: v.number(),
        type: v.union(v.literal("monthly"), v.literal("weekly"), v.literal("custom")),
        displayLabel: v.string(),
        manualIncomeOverride: v.optional(v.number()),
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
            .query("budgetPeriods")
            .withIndex("by_local_id", (q) =>
                q.eq("userId", user._id).eq("localId", args.localId)
            )
            .unique();

        if (existing) {
            await ctx.db.patch(existing._id, {
                startDate: args.startDate,
                endDate: args.endDate,
                type: args.type,
                displayLabel: args.displayLabel,
                manualIncomeOverride: args.manualIncomeOverride,
                updatedAt: args.updatedAt,
            });
            return existing._id;
        } else {
            return await ctx.db.insert("budgetPeriods", {
                userId: user._id,
                localId: args.localId,
                startDate: args.startDate,
                endDate: args.endDate,
                type: args.type,
                displayLabel: args.displayLabel,
                manualIncomeOverride: args.manualIncomeOverride,
                createdAt: args.createdAt,
                updatedAt: args.updatedAt,
            });
        }
    },
});

export const getBudgetPeriods = query({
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
            .query("budgetPeriods")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .filter((q) => q.eq(q.field("deletedAt"), undefined))
            .collect();
    },
});
