/**
 * Transaction Mutations and Queries
 * 
 * Convex backend operations for syncing transactions.
 */

import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

/**
 * Sync a transaction from client to server
 * Handles both create and update operations
 */
export const syncTransaction = mutation({
    args: {
        localId: v.string(),
        type: v.union(v.literal("income"), v.literal("expense")),
        amount: v.number(),
        currency: v.string(),
        note: v.optional(v.string()),
        categoryId: v.optional(v.string()),
        accountId: v.optional(v.string()),
        date: v.number(),
        createdAt: v.number(),
        updatedAt: v.number(),

        // Future LLM fields
        merchant: v.optional(v.string()),
        location: v.optional(v.string()),
        tags: v.optional(v.array(v.string())),
        confidence: v.optional(v.number()),
        source: v.optional(v.string()),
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

        // Check if transaction already exists
        const existing = await ctx.db
            .query("transactions")
            .withIndex("by_local_id", (q) =>
                q.eq("userId", user._id).eq("localId", args.localId)
            )
            .unique();

        if (existing) {
            // Update existing transaction
            await ctx.db.patch(existing._id, {
                type: args.type,
                amount: args.amount,
                currency: args.currency,
                note: args.note,
                categoryId: args.categoryId,
                accountId: args.accountId,
                date: args.date,
                updatedAt: args.updatedAt,
                merchant: args.merchant,
                location: args.location,
                tags: args.tags,
                confidence: args.confidence,
                source: args.source,
            });
            return existing._id;
        } else {
            // Create new transaction
            const transactionId = await ctx.db.insert("transactions", {
                userId: user._id,
                localId: args.localId,
                type: args.type,
                amount: args.amount,
                currency: args.currency,
                note: args.note,
                categoryId: args.categoryId,
                date: args.date,
                createdAt: args.createdAt,
                updatedAt: args.updatedAt,
                merchant: args.merchant,
                location: args.location,
                tags: args.tags,
                confidence: args.confidence,
                source: args.source,
            });
            return transactionId;
        }
    },
});

/**
 * Bulk sync multiple transactions
 */
export const bulkSync = mutation({
    args: {
        transactions: v.array(
            v.object({
                localId: v.string(),
                type: v.union(v.literal("income"), v.literal("expense")),
                amount: v.number(),
                currency: v.string(),
                note: v.optional(v.string()),
                categoryId: v.optional(v.string()),
                accountId: v.optional(v.string()),
                date: v.number(),
                createdAt: v.number(),
                updatedAt: v.number(),
                merchant: v.optional(v.string()),
                location: v.optional(v.string()),
                tags: v.optional(v.array(v.string())),
                confidence: v.optional(v.number()),
                source: v.optional(v.string()),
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

        for (const tx of args.transactions) {
            // Check if exists
            const existing = await ctx.db
                .query("transactions")
                .withIndex("by_local_id", (q) =>
                    q.eq("userId", user._id).eq("localId", tx.localId)
                )
                .unique();

            if (existing) {
                await ctx.db.patch(existing._id, {
                    type: tx.type,
                    amount: tx.amount,
                    currency: tx.currency,
                    note: tx.note,
                    categoryId: tx.categoryId,
                    accountId: tx.accountId,
                    date: tx.date,
                    updatedAt: tx.updatedAt,
                    merchant: tx.merchant,
                    location: tx.location,
                    tags: tx.tags,
                    confidence: tx.confidence,
                    source: tx.source,
                });
                results.push({ localId: tx.localId, convexId: existing._id });
            } else {
                const id = await ctx.db.insert("transactions", {
                    userId: user._id,
                    localId: tx.localId,
                    type: tx.type,
                    amount: tx.amount,
                    currency: tx.currency,
                    note: tx.note,
                    categoryId: tx.categoryId,
                    accountId: tx.accountId,
                    date: tx.date,
                    createdAt: tx.createdAt,
                    updatedAt: tx.updatedAt,
                    merchant: tx.merchant,
                    location: tx.location,
                    tags: tx.tags,
                    confidence: tx.confidence,
                    source: tx.source,
                });
                results.push({ localId: tx.localId, convexId: id });
            }
        }

        return results;
    },
});

/**
 * Delete a transaction (soft delete)
 */
export const deleteTransaction = mutation({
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

        const transaction = await ctx.db
            .query("transactions")
            .withIndex("by_local_id", (q) =>
                q.eq("userId", user._id).eq("localId", args.localId)
            )
            .unique();

        if (transaction) {
            await ctx.db.patch(transaction._id, {
                deletedAt: Date.now(),
                updatedAt: Date.now(),
            });
        }
    },
});

/**
 * Get all transactions for current user
 */
export const getTransactions = query({
    args: {
        limit: v.optional(v.number()),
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
            .query("transactions")
            .withIndex("by_user_date", (q) => q.eq("userId", user._id))
            .filter((q) => q.eq(q.field("deletedAt"), undefined));

        if (args.limit) {
            return await query.take(args.limit);
        }

        return await query.collect();
    },
});

/**
 * Get transactions since a timestamp (for delta sync)
 */
export const getTransactionsSince = query({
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

        const transactions = await ctx.db
            .query("transactions")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .filter((q) => q.gte(q.field("updatedAt"), args.since))
            .collect();

        return transactions;
    },
});

/**
 * Get transaction by local ID
 */
export const getTransactionByLocalId = query({
    args: {
        localId: v.string(),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            return null;
        }

        const user = await ctx.db
            .query("users")
            .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!user) {
            return null;
        }

        const transaction = await ctx.db
            .query("transactions")
            .withIndex("by_local_id", (q) =>
                q.eq("userId", user._id).eq("localId", args.localId)
            )
            .unique();

        return transaction;
    },
});
