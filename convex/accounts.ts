/**
 * Account Mutations and Queries
 * 
 * Convex backend operations for syncing accounts.
 */

import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

/**
 * Sync an account from client to server
 */
export const syncAccount = mutation({
    args: {
        localId: v.string(),
        name: v.string(),
        currency: v.string(),
        icon: v.string(),
        createdAt: v.number(),
        updatedAt: v.number(),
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

        const existing = await ctx.db
            .query("accounts")
            .withIndex("by_local_id", (q) =>
                q.eq("userId", user._id).eq("localId", args.localId)
            )
            .unique();

        if (existing) {
            await ctx.db.patch(existing._id, {
                name: args.name,
                currency: args.currency,
                icon: args.icon,
                updatedAt: args.updatedAt,
            });
            return existing._id;
        } else {
            const accountId = await ctx.db.insert("accounts", {
                userId: user._id,
                localId: args.localId,
                name: args.name,
                currency: args.currency,
                icon: args.icon,
                createdAt: args.createdAt,
                updatedAt: args.updatedAt,
            });
            return accountId;
        }
    },
});

/**
 * Bulk sync multiple accounts
 */
export const bulkSync = mutation({
    args: {
        accounts: v.array(
            v.object({
                localId: v.string(),
                name: v.string(),
                currency: v.string(),
                icon: v.string(),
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

        for (const acc of args.accounts) {
            const existing = await ctx.db
                .query("accounts")
                .withIndex("by_local_id", (q) =>
                    q.eq("userId", user._id).eq("localId", acc.localId)
                )
                .unique();

            if (existing) {
                await ctx.db.patch(existing._id, {
                    name: acc.name,
                    currency: acc.currency,
                    icon: acc.icon,
                    updatedAt: acc.updatedAt,
                });
                results.push({ localId: acc.localId, convexId: existing._id });
            } else {
                const id = await ctx.db.insert("accounts", {
                    userId: user._id,
                    localId: acc.localId,
                    name: acc.name,
                    currency: acc.currency,
                    icon: acc.icon,
                    createdAt: acc.createdAt,
                    updatedAt: acc.updatedAt,
                });
                results.push({ localId: acc.localId, convexId: id });
            }
        }

        return results;
    },
});

/**
 * Delete an account (soft delete)
 */
export const deleteAccount = mutation({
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

        const account = await ctx.db
            .query("accounts")
            .withIndex("by_local_id", (q) =>
                q.eq("userId", user._id).eq("localId", args.localId)
            )
            .unique();

        if (account) {
            await ctx.db.patch(account._id, {
                deletedAt: Date.now(),
                updatedAt: Date.now(),
            });
        }
    },
});

/**
 * Get all accounts for current user
 */
export const getAccounts = query({
    handler: async (ctx) => {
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

        return await ctx.db
            .query("accounts")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .filter((q) => q.eq(q.field("deletedAt"), undefined))
            .collect();
    },
});

/**
 * Get accounts since a timestamp
 */
export const getAccountsSince = query({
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

        return await ctx.db
            .query("accounts")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .filter((q) => q.gte(q.field("updatedAt"), args.since))
            .collect();
    },
});
