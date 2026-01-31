# Transaction Feature Implementation Plan

A robust, offline-first transaction system that serves as the foundation for Moneystack. Designed for future extensibility including LLM integration, custom categories, and natural language transaction logging.

## Key Decisions

> [!IMPORTANT]
> **Storage Choice**: **SQLite via `expo-sqlite`** for local storage because:
> - Complex queries needed for future LLM tools (aggregations, date ranges, search)
> - Better performance than AsyncStorage for large datasets
> - Supports relational data (transactions ↔ categories)
> - Standard SQL interface LLMs can reason about

> [!WARNING]
> **Sync Strategy**: The sync system uses **server-wins** conflict resolution. If a user edits the same transaction on multiple devices while offline, the last-synced version wins. Local changes are preserved in a conflict log for potential recovery.

---

## Proposed Changes

### Data Layer (Local Storage)

#### [NEW] types/transaction.ts
Core TypeScript types for the transaction system:

```typescript
// Transaction type enum
type TransactionType = 'income' | 'expense';

// Sync status for offline-first
type SyncStatus = 'synced' | 'pending' | 'failed';

// Rich transaction model for LLM integration
interface Transaction {
  id: string;                    // UUID for local-first
  convexId?: string;             // Convex _id after sync
  type: TransactionType;
  amount: number;                // Always positive, type determines sign
  currency: string;              // Default: 'PKR' (configurable)
  note?: string;                 // User description
  categoryId?: string;           // Future: link to categories
  date: number;                  // Unix timestamp
  createdAt: number;
  updatedAt: number;
  
  // Sync metadata
  syncStatus: SyncStatus;
  lastSyncedAt?: number;
  
  // Future LLM fields (nullable for now)
  merchant?: string;             // Auto-detected merchant name
  location?: string;             // GPS or manual location
  tags?: string[];               // User or AI-generated tags
  confidence?: number;           // LLM confidence score (0-1)
  source?: 'manual' | 'llm' | 'import';  // How transaction was created
}
```

---

#### [NEW] services/database.ts
SQLite database service with schema and migrations:

```typescript
// Core responsibilities:
// - Initialize database with schema
// - Handle migrations for future schema changes
// - Provide type-safe CRUD operations
// - Track sync status for each transaction

// Tables:
// 1. transactions - main transaction data
// 2. sync_queue - pending changes to sync
// 3. migrations - track applied migrations
```

---

#### [NEW] services/transactionService.ts
High-level transaction operations:

```typescript
// Methods:
// - createTransaction(data): Create locally, queue for sync
// - updateTransaction(id, data): Update locally, queue for sync
// - deleteTransaction(id): Soft delete, queue for sync
// - getTransactions(filters): Query with date/type/category filters
// - getTransactionById(id): Single transaction lookup
// - getPendingSync(): Get all unsynced transactions
```

---

### Convex Backend

#### [MODIFY] convex/schema.ts
Add transactions table:

```diff
+    transactions: defineTable({
+        userId: v.id("users"),
+        localId: v.string(),          // Client-generated UUID
+        type: v.union(v.literal("income"), v.literal("expense")),
+        amount: v.number(),
+        currency: v.string(),
+        note: v.optional(v.string()),
+        categoryId: v.optional(v.string()),
+        date: v.number(),
+        createdAt: v.number(),
+        updatedAt: v.number(),
+        deletedAt: v.optional(v.number()),  // Soft delete
+        
+        // Future LLM fields
+        merchant: v.optional(v.string()),
+        location: v.optional(v.string()),
+        tags: v.optional(v.array(v.string())),
+        confidence: v.optional(v.number()),
+        source: v.optional(v.string()),
+    })
+    .index("by_user", ["userId"])
+    .index("by_user_date", ["userId", "date"])
+    .index("by_local_id", ["userId", "localId"]),
```

---

#### [NEW] convex/transactions.ts
Convex mutations and queries:

```typescript
// Mutations:
// - syncTransaction: Upsert from client (handles create/update)
// - bulkSync: Sync multiple transactions at once
// - deleteTransaction: Soft delete by localId

// Queries:
// - getTransactions: Paginated list for user
// - getTransactionsSince: For delta sync (changes since timestamp)
// - getTransactionByLocalId: Lookup by client ID
```

---

### Sync Engine

#### [NEW] services/syncManager.ts
Offline-first sync orchestration:

```typescript
// Core flow:
// 1. On app start: Check auth state
// 2. If signed in: Pull remote changes, then push local changes
// 3. On transaction create/update: Save locally, queue for sync
// 4. On network restore: Resume sync automatically

// Edge cases handled:
// - First sign-in with existing local data → bulk migrate
// - Sign-out → keep local data, pause sync
// - Sign-in to different account → prompt to merge or replace
// - Conflict → server wins, log conflict locally
```

---

#### [NEW] hooks/useTransactions.ts
React hook for transaction operations:

```typescript
// Returns:
// - transactions: Transaction[]
// - isLoading: boolean
// - addTransaction(data): Promise<void>
// - updateTransaction(id, data): Promise<void>
// - deleteTransaction(id): Promise<void>
// - refresh(): void

// Handles:
// - Local-first data access
// - Background sync trigger
// - Optimistic updates
```

---

### UI Components

#### [NEW] components/transactions/TransactionCard.tsx
Individual transaction display:

- Shows amount with + (income) or - (expense) prefix
- Date, note preview, category chip
- Sync status indicator (subtle pending icon)
- Swipe actions for edit/delete (future)

---

#### [NEW] components/transactions/TransactionList.tsx
Grouped transaction list:

- Groups by date (Today, Yesterday, This Week, etc.)
- Section headers with date and daily total
- Empty state for no transactions
- Pull-to-refresh

---

#### [NEW] components/transactions/AddTransactionSheet.tsx
Bottom sheet modal for adding transactions:

- Amount input with large numeric keypad feel
- Income/Expense toggle (pill selector)
- Note field (optional)
- Date picker (defaults to now)
- Category selector (future, hidden for now)

---

#### [NEW] components/transactions/FAB.tsx
Floating Action Button:

- Primary color (lime)
- Plus icon
- Positioned bottom-right
- Opens AddTransactionSheet

---

### Home Screen Update

#### [MODIFY] app/(tabs)/index.tsx
Replace placeholder with transaction dashboard:

- Balance summary card (total income, expenses, net)
- Transaction list (recent transactions)
- FAB for quick add
- Sign out moved to settings/profile (future)

---

## Architecture Diagram

```mermaid
flowchart TB
    subgraph UI["UI Layer"]
        Home["Home Screen"]
        AddSheet["Add Transaction Sheet"]
        List["Transaction List"]
    end
    
    subgraph Hooks["React Hooks"]
        useTx["useTransactions"]
    end
    
    subgraph Services["Service Layer"]
        TxService["transactionService"]
        SyncMgr["syncManager"]
    end
    
    subgraph Storage["Storage Layer"]
        SQLite["SQLite (expo-sqlite)"]
    end
    
    subgraph Cloud["Cloud (Convex)"]
        TxTable["transactions table"]
        TxMutations["mutations/queries"]
    end
    
    Home --> useTx
    AddSheet --> useTx
    List --> useTx
    
    useTx --> TxService
    useTx --> SyncMgr
    
    TxService --> SQLite
    SyncMgr --> TxService
    SyncMgr --> TxMutations
    TxMutations --> TxTable
```

---

## Verification Plan

### Manual Testing

**Test 1: Basic Transaction Flow**
1. Run app: `npx expo run:android`
2. Sign in with existing account
3. Tap FAB (+) button
4. Enter amount: 500
5. Select "Expense"
6. Add note: "Test transaction"
7. Tap "Add"
8. **Verify**: Transaction appears in list with correct amount and type

**Test 2: Offline Mode**
1. Enable airplane mode on emulator
2. Add a new transaction
3. **Verify**: Transaction appears locally with pending sync indicator
4. Disable airplane mode
5. **Verify**: Sync indicator disappears (transaction synced)

**Test 3: Local Data Migration on Sign-up**
1. Sign out of app
2. Add transactions while signed out (stored locally)
3. Sign up with new account
4. **Verify**: All local transactions are migrated to the new account

**Test 4: Persistence**
1. Add several transactions
2. Close app completely
3. Reopen app
4. **Verify**: All transactions are still present

---

## Dependencies to Install

```bash
npx expo install expo-sqlite
```

---

## Multi-Currency Support (Future-Ready)

The architecture supports **multiple currencies** out of the box:

- Each transaction stores its own `currency` code (ISO 4217, e.g., "PKR", "USD", "EUR")
- **Default currency**: Detected from device locale on first launch, configurable in settings
- **Amount storage**: Stored as decimals (e.g., 150.50) for precision
- **Future**: Add currency conversion rates table for cross-currency reporting

```typescript
// Future: Add to Convex schema
currencies: defineTable({
  code: v.string(),           // "USD", "PKR", "EUR"
  symbol: v.string(),         // "$", "₨", "€"
  name: v.string(),           // "US Dollar"
  decimalPlaces: v.number(),  // 2 for most, 0 for JPY
})

// Future: User preferences
userSettings: defineTable({
  userId: v.id("users"),
  defaultCurrency: v.string(),  // "PKR"
  // ... other settings
})
```

> [!NOTE]
> For now, we'll store currency per transaction and default to device locale. Multi-currency reporting and conversion will be added later.
