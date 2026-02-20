/**
 * Bills Mutations and Queries
 */

import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const syncBill = mutation({
    args: {
        localId: v.string(),
        categoryLocalId: v.string(),
        name: v.string(),
        amount: v.number(),
        recurrence: v.union(v.literal("monthly"), v.literal("weekly"), v.literal("yearly"), v.literal("custom")),
        periodAnchorDate: v.number(),
        isSystemLocked: v.boolean(),
        linkedLoanId: v.optional(v.string()),
        linkedGoalId: v.optional(v.string()),
        isActive: v.boolean(),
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
            .query("bills")
            .withIndex("by_local_id", (q) =>
                q.eq("userId", user._id).eq("localId", args.localId)
            )
            .unique();

        if (existing) {
            await ctx.db.patch(existing._id, {
                categoryLocalId: args.categoryLocalId,
                name: args.name,
                amount: args.amount,
                recurrence: args.recurrence,
                periodAnchorDate: args.periodAnchorDate,
                isSystemLocked: args.isSystemLocked,
                linkedLoanId: args.linkedLoanId,
                linkedGoalId: args.linkedGoalId,
                isActive: args.isActive,
                updatedAt: args.updatedAt,
            });
            return existing._id;
        } else {
            return await ctx.db.insert("bills", {
                userId: user._id,
                localId: args.localId,
                categoryLocalId: args.categoryLocalId,
                name: args.name,
                amount: args.amount,
                recurrence: args.recurrence,
                periodAnchorDate: args.periodAnchorDate,
                isSystemLocked: args.isSystemLocked,
                linkedLoanId: args.linkedLoanId,
                linkedGoalId: args.linkedGoalId,
                isActive: args.isActive,
                createdAt: args.createdAt,
                updatedAt: args.updatedAt,
            });
        }
    },
});

export const getBills = query({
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
            .query("bills")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .filter((q) => q.eq(q.field("deletedAt"), undefined))
            .collect();
    },
});
