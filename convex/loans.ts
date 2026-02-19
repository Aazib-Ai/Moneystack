/**
 * Loan Mutations and Queries
 * 
 * Convex backend operations for syncing loans and loan payments.
 */

import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

/**
 * Sync a loan from client to server
 */
export const syncLoan = mutation({
    args: {
        localId: v.string(),
        name: v.string(),
        principal: v.number(),
        interestRate: v.number(),
        termMonths: v.number(),
        startDate: v.number(),
        emi: v.number(),
        loanType: v.optional(v.string()),
        lender: v.optional(v.string()),
        dueDay: v.optional(v.number()),
        icon: v.optional(v.string()),
        notes: v.optional(v.string()),
        createdAt: v.number(),
        updatedAt: v.number(),
        deletedAt: v.optional(v.number()),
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
            .query("loans")
            .withIndex("by_local_id", (q) =>
                q.eq("userId", user._id).eq("localId", args.localId)
            )
            .unique();

        if (existing) {
            await ctx.db.patch(existing._id, {
                name: args.name,
                principal: args.principal,
                interestRate: args.interestRate,
                termMonths: args.termMonths,
                startDate: args.startDate,
                emi: args.emi,
                loanType: args.loanType,
                lender: args.lender,
                dueDay: args.dueDay,
                icon: args.icon,
                notes: args.notes,
                updatedAt: args.updatedAt,
                deletedAt: args.deletedAt,
            });
            return existing._id;
        } else {
            const loanId = await ctx.db.insert("loans", {
                userId: user._id,
                localId: args.localId,
                name: args.name,
                principal: args.principal,
                interestRate: args.interestRate,
                termMonths: args.termMonths,
                startDate: args.startDate,
                emi: args.emi,
                loanType: args.loanType,
                lender: args.lender,
                dueDay: args.dueDay,
                icon: args.icon,
                notes: args.notes,
                createdAt: args.createdAt,
                updatedAt: args.updatedAt,
                deletedAt: args.deletedAt,
            });
            return loanId;
        }
    },
});

/**
 * Bulk sync multiple loans
 */
export const bulkSyncLoans = mutation({
    args: {
        loans: v.array(
            v.object({
                localId: v.string(),
                name: v.string(),
                principal: v.number(),
                interestRate: v.number(),
                termMonths: v.number(),
                startDate: v.number(),
                emi: v.number(),
                loanType: v.optional(v.string()),
                lender: v.optional(v.string()),
                dueDay: v.optional(v.number()),
                icon: v.optional(v.string()),
                notes: v.optional(v.string()),
                createdAt: v.number(),
                updatedAt: v.number(),
                deletedAt: v.optional(v.number()),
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

        for (const loan of args.loans) {
            const existing = await ctx.db
                .query("loans")
                .withIndex("by_local_id", (q) =>
                    q.eq("userId", user._id).eq("localId", loan.localId)
                )
                .unique();

            if (existing) {
                await ctx.db.patch(existing._id, {
                    name: loan.name,
                    principal: loan.principal,
                    interestRate: loan.interestRate,
                    termMonths: loan.termMonths,
                    startDate: loan.startDate,
                    emi: loan.emi,
                    loanType: loan.loanType,
                    lender: loan.lender,
                    dueDay: loan.dueDay,
                    icon: loan.icon,
                    notes: loan.notes,
                    updatedAt: loan.updatedAt,
                    deletedAt: loan.deletedAt,
                });
                results.push({ localId: loan.localId, convexId: existing._id });
            } else {
                const id = await ctx.db.insert("loans", {
                    userId: user._id,
                    localId: loan.localId,
                    name: loan.name,
                    principal: loan.principal,
                    interestRate: loan.interestRate,
                    termMonths: loan.termMonths,
                    startDate: loan.startDate,
                    emi: loan.emi,
                    loanType: loan.loanType,
                    lender: loan.lender,
                    dueDay: loan.dueDay,
                    icon: loan.icon,
                    notes: loan.notes,
                    createdAt: loan.createdAt,
                    updatedAt: loan.updatedAt,
                    deletedAt: loan.deletedAt,
                });
                results.push({ localId: loan.localId, convexId: id });
            }
        }

        return results;
    },
});

/**
 * Delete a loan (soft delete)
 */
export const deleteLoan = mutation({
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

        const loan = await ctx.db
            .query("loans")
            .withIndex("by_local_id", (q) =>
                q.eq("userId", user._id).eq("localId", args.localId)
            )
            .unique();

        if (loan) {
            await ctx.db.patch(loan._id, {
                deletedAt: Date.now(),
                updatedAt: Date.now(),
            });
        }
    },
});

/**
 * Get all loans for current user
 */
export const getLoans = query({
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
            .query("loans")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .filter((q) => q.eq(q.field("deletedAt"), undefined))
            .collect();
    },
});

/**
 * Get loans since a timestamp (for incremental sync)
 */
export const getLoansSince = query({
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
            .query("loans")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .filter((q) => q.gte(q.field("updatedAt"), args.since))
            .collect();
    },
});

/**
 * Sync a loan payment from client to server
 */
export const syncLoanPayment = mutation({
    args: {
        localId: v.string(),
        loanLocalId: v.string(),
        amount: v.number(),
        date: v.number(),
        principalPortion: v.optional(v.number()),
        interestPortion: v.optional(v.number()),
        feePortion: v.optional(v.number()),
        isExtra: v.optional(v.boolean()),
        note: v.optional(v.string()),
        createdAt: v.number(),
        updatedAt: v.number(),
        deletedAt: v.optional(v.number()),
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
            .query("loanPayments")
            .withIndex("by_local_id", (q) =>
                q.eq("userId", user._id).eq("localId", args.localId)
            )
            .unique();

        if (existing) {
            await ctx.db.patch(existing._id, {
                loanLocalId: args.loanLocalId,
                amount: args.amount,
                date: args.date,
                principalPortion: args.principalPortion,
                interestPortion: args.interestPortion,
                feePortion: args.feePortion,
                isExtra: args.isExtra,
                note: args.note,
                updatedAt: args.updatedAt,
                deletedAt: args.deletedAt,
            });
            return existing._id;
        } else {
            const paymentId = await ctx.db.insert("loanPayments", {
                userId: user._id,
                localId: args.localId,
                loanLocalId: args.loanLocalId,
                amount: args.amount,
                date: args.date,
                principalPortion: args.principalPortion,
                interestPortion: args.interestPortion,
                feePortion: args.feePortion,
                isExtra: args.isExtra,
                note: args.note,
                createdAt: args.createdAt,
                updatedAt: args.updatedAt,
                deletedAt: args.deletedAt,
            });
            return paymentId;
        }
    },
});

/**
 * Get all loan payments for current user
 */
export const getLoanPayments = query({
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
            .query("loanPayments")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .filter((q) => q.eq(q.field("deletedAt"), undefined))
            .collect();
    },
});

/**
 * Get loan payments since a timestamp
 */
export const getLoanPaymentsSince = query({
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
            .query("loanPayments")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .filter((q) => q.gte(q.field("updatedAt"), args.since))
            .collect();
    },
});
