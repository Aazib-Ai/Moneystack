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

    categories: defineTable({
        // User reference
        userId: v.id("users"),
        localId: v.string(),          // Client-generated UUID

        // Category data
        name: v.string(),
        type: v.union(v.literal("income"), v.literal("expense")),
        icon: v.string(),             // Emoji string
        color: v.string(),            // Palette key

        // Budgeting & Analytics
        budgetRule: v.union(v.literal("need"), v.literal("want"), v.literal("exclude")),
        isMoneyDial: v.boolean(),     // Default "Heart" for new transactions

        // UI & Organization
        isVisible: v.boolean(),
        isDefault: v.boolean(),       // System-seeded category
        sortOrder: v.number(),

        // Timestamps
        createdAt: v.number(),
        updatedAt: v.number(),
        deletedAt: v.optional(v.number()),  // Soft delete
    })
        .index("by_user", ["userId"])
        .index("by_user_type", ["userId", "type"])
        .index("by_local_id", ["userId", "localId"]),

    accounts: defineTable({
        // User reference
        userId: v.id("users"),
        localId: v.string(),          // Client-generated UUID

        // Account data
        name: v.string(),
        currency: v.string(),
        icon: v.string(),             // Emoji string

        // Timestamps
        createdAt: v.number(),
        updatedAt: v.number(),
        deletedAt: v.optional(v.number()),
    })
        .index("by_user", ["userId"])
        .index("by_local_id", ["userId", "localId"]),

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
        accountId: v.optional(v.string()),  // Link to account local_id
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

    loans: defineTable({
        // User reference
        userId: v.id("users"),
        localId: v.string(),

        // Loan data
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

        // Timestamps
        createdAt: v.number(),
        updatedAt: v.number(),
        deletedAt: v.optional(v.number()),
    })
        .index("by_user", ["userId"])
        .index("by_local_id", ["userId", "localId"]),

    loanPayments: defineTable({
        // User reference
        userId: v.id("users"),
        localId: v.string(),

        // Payment data
        loanLocalId: v.string(),
        amount: v.number(),
        date: v.number(),
        principalPortion: v.optional(v.number()),
        interestPortion: v.optional(v.number()),
        feePortion: v.optional(v.number()),
        isExtra: v.optional(v.boolean()),
        note: v.optional(v.string()),

        // Timestamps
        createdAt: v.number(),
        updatedAt: v.number(),
        deletedAt: v.optional(v.number()),
    })
        .index("by_user", ["userId"])
        .index("by_loan", ["userId", "loanLocalId"])
        .index("by_local_id", ["userId", "localId"]),

    assets: defineTable({
        userId: v.id("users"),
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
        .index("by_user", ["userId"])
        .index("by_local_id", ["userId", "localId"]),

    assetValuations: defineTable({
        userId: v.id("users"),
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
        .index("by_user", ["userId"])
        .index("by_asset", ["userId", "assetLocalId"])
        .index("by_local_id", ["userId", "localId"]),

    // --- Budgeting System --- //

    budgetConfigs: defineTable({
        userId: v.id("users"),
        localId: v.string(),

        defaultPeriodType: v.union(v.literal("monthly"), v.literal("weekly")),
        periodStartDay: v.optional(v.number()), // 1-31

        needTargetPercent: v.number(),
        wantTargetPercent: v.number(),
        // exclude is dynamically computed 100 - need - want

        currency: v.string(),

        createdAt: v.number(),
        updatedAt: v.number(),
        deletedAt: v.optional(v.number()),
    })
        .index("by_user", ["userId"])
        .index("by_local_id", ["userId", "localId"]),

    budgetPeriods: defineTable({
        userId: v.id("users"),
        localId: v.string(),

        startDate: v.number(),
        endDate: v.number(),
        type: v.union(v.literal("monthly"), v.literal("weekly"), v.literal("custom")),
        displayLabel: v.string(),

        manualIncomeOverride: v.optional(v.number()),

        createdAt: v.number(),
        updatedAt: v.number(),
        deletedAt: v.optional(v.number()),
    })
        .index("by_user", ["userId"])
        .index("by_user_dates", ["userId", "startDate", "endDate"])
        .index("by_local_id", ["userId", "localId"]),

    categoryBudgetSettings: defineTable({
        userId: v.id("users"),
        localId: v.string(),
        categoryLocalId: v.string(), // Links to categories localId

        mode: v.union(v.literal("off"), v.literal("fixed"), v.literal("percent_of_income"), v.literal("bill_based")),
        fixedAmount: v.optional(v.number()),
        percentOfIncome: v.optional(v.number()),
        includeBillsInBudget: v.boolean(),
        rolloverEnabled: v.boolean(),
        priority: v.union(v.literal("normal"), v.literal("problem_category")),

        createdAt: v.number(),
        updatedAt: v.number(),
        deletedAt: v.optional(v.number()),
    })
        .index("by_user", ["userId"])
        .index("by_category", ["userId", "categoryLocalId"])
        .index("by_local_id", ["userId", "localId"]),

    bills: defineTable({
        userId: v.id("users"),
        localId: v.string(),
        categoryLocalId: v.string(), // Links to categories localId

        name: v.string(),
        amount: v.number(),
        recurrence: v.union(v.literal("monthly"), v.literal("weekly"), v.literal("yearly"), v.literal("custom")),
        periodAnchorDate: v.number(),

        isSystemLocked: v.boolean(), // true for AI/system generated EMI & Goal bills
        linkedLoanId: v.optional(v.string()), // Optional localId of the linked loan
        linkedGoalId: v.optional(v.string()), // Optional localId of the linked goal

        isActive: v.boolean(),

        createdAt: v.number(),
        updatedAt: v.number(),
        deletedAt: v.optional(v.number()),
    })
        .index("by_user", ["userId"])
        .index("by_category", ["userId", "categoryLocalId"])
        .index("by_local_id", ["userId", "localId"]),
});
