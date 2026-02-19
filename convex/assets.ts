/**
 * Asset Mutations and Queries
 * 
 * Convex backend operations for syncing assets and asset valuations.
 */

import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const bulkSyncAssets = mutation({
    args: {
        assets: v.array(
            v.object({
                localId: v.string(),
                name: v.string(),
                category: v.string(),
                type: v.string(),
                currency: v.string(),
                icon: v.string(),
                liquidityLevel: v.string(),
                costBasis: v.number(),
                currentValue: v.number(),
                linkedAccountId: v.optional(v.string()),
                linkedLoanId: v.optional(v.string()),
                units: v.optional(v.number()),
                averageCostPerUnit: v.optional(v.number()),
                lastKnownPricePerUnit: v.optional(v.number()),
                purchaseDate: v.optional(v.number()),
                purchasePrice: v.optional(v.number()),
                depreciationMode: v.optional(v.string()),
                annualRate: v.optional(v.number()),
                salvageValue: v.optional(v.number()),
                salvagePercentOfCost: v.optional(v.number()),
                maxYears: v.optional(v.number()),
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

        const results: { localId: string; convexId: string }[] = [];

        for (const asset of args.assets) {
            const existing = await ctx.db
                .query("assets")
                .withIndex("by_local_id", (q) =>
                    q.eq("userId", user._id).eq("localId", asset.localId)
                )
                .unique();

            if (existing) {
                await ctx.db.patch(existing._id, {
                    name: asset.name,
                    category: asset.category,
                    type: asset.type,
                    currency: asset.currency,
                    icon: asset.icon,
                    liquidityLevel: asset.liquidityLevel,
                    costBasis: asset.costBasis,
                    currentValue: asset.currentValue,
                    linkedAccountId: asset.linkedAccountId,
                    linkedLoanId: asset.linkedLoanId,
                    units: asset.units,
                    averageCostPerUnit: asset.averageCostPerUnit,
                    lastKnownPricePerUnit: asset.lastKnownPricePerUnit,
                    purchaseDate: asset.purchaseDate,
                    purchasePrice: asset.purchasePrice,
                    depreciationMode: asset.depreciationMode,
                    annualRate: asset.annualRate,
                    salvageValue: asset.salvageValue,
                    salvagePercentOfCost: asset.salvagePercentOfCost,
                    maxYears: asset.maxYears,
                    updatedAt: asset.updatedAt,
                    deletedAt: asset.deletedAt,
                });
                results.push({ localId: asset.localId, convexId: existing._id });
            } else {
                const id = await ctx.db.insert("assets", {
                    userId: user._id,
                    localId: asset.localId,
                    name: asset.name,
                    category: asset.category,
                    type: asset.type,
                    currency: asset.currency,
                    icon: asset.icon,
                    liquidityLevel: asset.liquidityLevel,
                    costBasis: asset.costBasis,
                    currentValue: asset.currentValue,
                    linkedAccountId: asset.linkedAccountId,
                    linkedLoanId: asset.linkedLoanId,
                    units: asset.units,
                    averageCostPerUnit: asset.averageCostPerUnit,
                    lastKnownPricePerUnit: asset.lastKnownPricePerUnit,
                    purchaseDate: asset.purchaseDate,
                    purchasePrice: asset.purchasePrice,
                    depreciationMode: asset.depreciationMode,
                    annualRate: asset.annualRate,
                    salvageValue: asset.salvageValue,
                    salvagePercentOfCost: asset.salvagePercentOfCost,
                    maxYears: asset.maxYears,
                    createdAt: asset.createdAt,
                    updatedAt: asset.updatedAt,
                    deletedAt: asset.deletedAt,
                });
                results.push({ localId: asset.localId, convexId: id });
            }
        }

        return results;
    },
});

export const bulkSyncAssetValuations = mutation({
    args: {
        valuations: v.array(
            v.object({
                localId: v.string(),
                assetLocalId: v.string(),
                date: v.number(),
                value: v.number(),
                source: v.string(),
                note: v.optional(v.string()),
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

        const results: { localId: string; convexId: string }[] = [];

        for (const val of args.valuations) {
            const existing = await ctx.db
                .query("assetValuations")
                .withIndex("by_local_id", (q) =>
                    q.eq("userId", user._id).eq("localId", val.localId)
                )
                .unique();

            if (existing) {
                await ctx.db.patch(existing._id, {
                    assetLocalId: val.assetLocalId,
                    date: val.date,
                    value: val.value,
                    source: val.source,
                    note: val.note,
                    updatedAt: val.updatedAt,
                    deletedAt: val.deletedAt,
                });
                results.push({ localId: val.localId, convexId: existing._id });
            } else {
                const id = await ctx.db.insert("assetValuations", {
                    userId: user._id,
                    localId: val.localId,
                    assetLocalId: val.assetLocalId,
                    date: val.date,
                    value: val.value,
                    source: val.source,
                    note: val.note,
                    createdAt: val.createdAt,
                    updatedAt: val.updatedAt,
                    deletedAt: val.deletedAt,
                });
                results.push({ localId: val.localId, convexId: id });
            }
        }

        return results;
    },
});

export const getAssets = query({
    args: {},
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
            .query("assets")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .filter((q) => q.eq(q.field("deletedAt"), undefined))
            .collect();
    },
});

export const getAssetValuations = query({
    args: {},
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
            .query("assetValuations")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .filter((q) => q.eq(q.field("deletedAt"), undefined))
            .collect();
    },
});
