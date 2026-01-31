import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    users: defineTable({
        // Clerk user ID
        clerkId: v.string(),
        email: v.string(),
        name: v.optional(v.string()),
        imageUrl: v.optional(v.string()),
        createdAt: v.number(),
    }).index("by_clerk_id", ["clerkId"]),

    transactions: defineTable({
        // User reference
        userId: v.id("users"),
        localId: v.string(),          // Client-generated UUID

        // Transaction data
        type: v.union(v.literal("income"), v.literal("expense")),
        amount: v.number(),
        currency: v.string(),
        note: v.optional(v.string()),
        categoryId: v.optional(v.string()),
        date: v.number(),

        // Timestamps
        createdAt: v.number(),
        updatedAt: v.number(),
        deletedAt: v.optional(v.number()),  // Soft delete

        // Future LLM fields
        merchant: v.optional(v.string()),
        location: v.optional(v.string()),
        tags: v.optional(v.array(v.string())),
        confidence: v.optional(v.number()),
        source: v.optional(v.string()),
    })
        .index("by_user", ["userId"])
        .index("by_user_date", ["userId", "date"])
        .index("by_local_id", ["userId", "localId"]),
});
