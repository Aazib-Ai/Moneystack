/**
 * Budget Configuration Mutations and Queries
 */

import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const syncBudgetConfig = mutation({
    args: {
        localId: v.string(),
        defaultPeriodType: v.union(v.literal("monthly"), v.literal("weekly")),
        periodStartDay: v.optional(v.number()),
        needTargetPercent: v.number(),
        wantTargetPercent: v.number(),
        currency: v.string(),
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
            .query("budgetConfigs")
            .withIndex("by_local_id", (q) =>
                q.eq("userId", user._id).eq("localId", args.localId)
            )
            .unique();

        if (existing) {
            await ctx.db.patch(existing._id, {
                defaultPeriodType: args.defaultPeriodType,
                periodStartDay: args.periodStartDay,
                needTargetPercent: args.needTargetPercent,
                wantTargetPercent: args.wantTargetPercent,
                currency: args.currency,
                updatedAt: args.updatedAt,
            });
            return existing._id;
        } else {
            return await ctx.db.insert("budgetConfigs", {
                userId: user._id,
                localId: args.localId,
                defaultPeriodType: args.defaultPeriodType,
                periodStartDay: args.periodStartDay,
                needTargetPercent: args.needTargetPercent,
                wantTargetPercent: args.wantTargetPercent,
                currency: args.currency,
                createdAt: args.createdAt,
                updatedAt: args.updatedAt,
            });
        }
    },
});

export const getBudgetConfigs = query({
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
            .query("budgetConfigs")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .filter((q) => q.eq(q.field("deletedAt"), undefined))
            .collect();
    },
});
