# MoneyStack SQLCipher Implementation Plan

> **Decision**: Migrate from `expo-sqlite` to `op-sqlite` with SQLCipher encryption.
> **Rationale**: Net performance gain (JSI > JS Bridge) + AES-256 encryption + Play Store compliance.

---

## Executive Summary

| Metric | Current (expo-sqlite) | After (op-sqlite + SQLCipher) |
|--------|----------------------|-------------------------------|
| Bridge | JS Bridge (slow) | JSI (direct, 3-5x faster) |
| Encryption | ❌ None | ✅ AES-256-CBC |
| Play Store | ⚠️ Risk | ✅ Compliant |
| Query Speed | Baseline | **+200-400% faster** |
| App Size | Baseline | +2-3MB |

---

## Phase 1: Foundation Setup

### 1.1 Install Dependencies

```bash
# Remove old SQLite
npm uninstall expo-sqlite

# Install op-sqlite with SQLCipher support
npm install @op-engineering/op-sqlite

# Expo config plugin (required for native build)
npx expo install expo-build-properties
```

### 1.2 Configure Native Build

#### [MODIFY] [app.json](file:///e:/Importtant%20projects/Moneystack/app.json)

Add op-sqlite plugin with SQLCipher:

```json
{
  "expo": {
    "plugins": [
      [
        "@op-engineering/op-sqlite",
        {
          "sqlcipher": true
        }
      ],
      [
        "expo-build-properties",
        {
          "android": {
            "minSdkVersion": 24
          }
        }
      ]
    ]
  }
}
```

---

## Phase 2: Key Management

### 2.1 Encryption Key Service

#### [NEW] [services/encryptionKeyService.ts](file:///e:/Importtant%20projects/Moneystack/services/encryptionKeyService.ts)

```typescript
/**
 * Encryption Key Service
 * 
 * Manages the SQLCipher encryption key using expo-secure-store.
 * Key is generated once and stored in Android Keystore.
 */

import * as SecureStore from 'expo-secure-store';

const KEY_ALIAS = 'moneystack_db_key';
const KEY_LENGTH = 32; // 256-bit key

class EncryptionKeyService {
  private cachedKey: string | null = null;

  /**
   * Get or create the database encryption key.
   */
  async getOrCreateKey(): Promise<string> {
    if (this.cachedKey) return this.cachedKey;

    let key = await SecureStore.getItemAsync(KEY_ALIAS);

    if (!key) {
      key = this.generateSecureKey();
      await SecureStore.setItemAsync(KEY_ALIAS, key, {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
      console.log('EncryptionKeyService: New key generated');
    }

    this.cachedKey = key;
    return key;
  }

  private generateSecureKey(): string {
    const array = new Uint8Array(KEY_LENGTH);
    crypto.getRandomValues(array);
    return Array.from(array, (byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  clearCache(): void {
    this.cachedKey = null;
  }
}

export const encryptionKeyService = new EncryptionKeyService();
```

---

## Phase 3: Database Service Rewrite

### 3.1 Replace Database Service

#### [MODIFY] [services/database.ts](file:///e:/Importtant%20projects/Moneystack/services/database.ts)

Complete rewrite using op-sqlite:

```typescript
/**
 * SQLite Database Service (Encrypted)
 * 
 * Uses op-sqlite with SQLCipher for AES-256 encryption.
 */

import { open, OPSQLiteConnection } from '@op-engineering/op-sqlite';
import { encryptionKeyService } from './encryptionKeyService';

const DB_NAME = 'moneystack.db';

class DatabaseService {
  private db: OPSQLiteConnection | null = null;
  private initPromise: Promise<void> | null = null;
  private isInitialized = false;

  async init(): Promise<void> {
    if (this.isInitialized && this.db) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = this.doInit();
    await this.initPromise;
  }

  private async doInit(): Promise<void> {
    try {
      const encryptionKey = await encryptionKeyService.getOrCreateKey();

      this.db = open({
        name: DB_NAME,
        encryptionKey: encryptionKey,
      });

      // Verify encryption
      const result = this.db.execute('PRAGMA cipher_version;');
      console.log('SQLCipher version:', result.rows?.[0]?.cipher_version);

      this.runMigrations();
      this.isInitialized = true;
      console.log('Encrypted database initialized');
    } catch (error) {
      console.error('Database init failed:', error);
      this.db = null;
      throw error;
    }
  }

  private runMigrations(): void {
    if (!this.db) throw new Error('Database not initialized');

    this.db.execute(`
      CREATE TABLE IF NOT EXISTS migrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        version INTEGER NOT NULL UNIQUE,
        applied_at INTEGER NOT NULL
      );
    `);

    const result = this.db.execute('SELECT MAX(version) as version FROM migrations');
    const currentVersion = result.rows?.[0]?.version || 0;

    if (currentVersion < 1) this.migrateToV1();
    if (currentVersion < 2) this.migrateToV2();
  }

  private migrateToV1(): void {
    this.db!.execute(`
      CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        convex_id TEXT,
        type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
        amount REAL NOT NULL CHECK(amount >= 0),
        currency TEXT NOT NULL DEFAULT 'PKR',
        note TEXT,
        category_id TEXT,
        date INTEGER NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        sync_status TEXT NOT NULL DEFAULT 'pending',
        last_synced_at INTEGER,
        merchant TEXT,
        location TEXT,
        tags TEXT,
        confidence REAL,
        source TEXT
      );

      CREATE TABLE IF NOT EXISTS sync_queue (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        transaction_id TEXT NOT NULL,
        operation TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date DESC);
      CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type);
      CREATE INDEX IF NOT EXISTS idx_transactions_sync_status ON transactions(sync_status);
      CREATE INDEX IF NOT EXISTS idx_transactions_convex_id ON transactions(convex_id);
      CREATE INDEX IF NOT EXISTS idx_sync_queue_created_at ON sync_queue(created_at);
    `);

    this.db!.execute('INSERT INTO migrations (version, applied_at) VALUES (?, ?)', [1, Date.now()]);
    console.log('Migration V1 completed');
  }

  private migrateToV2(): void {
    this.db!.execute('CREATE INDEX IF NOT EXISTS idx_transactions_category_id ON transactions(category_id);');
    this.db!.execute('INSERT INTO migrations (version, applied_at) VALUES (?, ?)', [2, Date.now()]);
    console.log('Migration V2 completed');
  }

  isReady(): boolean {
    return this.isInitialized && this.db !== null;
  }

  async waitForReady(): Promise<void> {
    if (this.isReady()) return;
    await this.init();
  }

  getDb(): OPSQLiteConnection {
    if (!this.db) throw new Error('Database not initialized');
    return this.db;
  }

  async close(): Promise<void> {
    if (this.db) {
      this.db.close();
      this.db = null;
      this.isInitialized = false;
      this.initPromise = null;
    }
  }

  parseTags(tagsJson: string | null): string[] | undefined {
    if (!tagsJson) return undefined;
    try { return JSON.parse(tagsJson); } catch { return undefined; }
  }

  stringifyTags(tags: string[] | undefined): string | null {
    if (!tags || tags.length === 0) return null;
    return JSON.stringify(tags);
  }
}

export const database = new DatabaseService();
```

---

## Phase 4: Service Layer Updates

### 4.1 Update Transaction Service

#### [MODIFY] [services/transactionService.ts](file:///e:/Importtant%20projects/Moneystack/services/transactionService.ts)

**API Changes** (op-sqlite uses sync API):

| Before (expo-sqlite) | After (op-sqlite) |
|---------------------|-------------------|
| `await db.runAsync(sql, params)` | `db.execute(sql, params)` |
| `await db.getAllAsync<T>(sql)` | `db.execute(sql).rows` |
| `await db.getFirstAsync<T>(sql)` | `db.execute(sql).rows?.[0]` |

All database calls become synchronous (faster via JSI).

---

## Phase 5: Performance Optimizations

### 5.1 Batch Operations for Sync

```typescript
// Wrap bulk inserts in transaction for 10x speed
const db = database.getDb();
db.execute('BEGIN TRANSACTION');
for (const tx of transactions) {
  db.execute('INSERT INTO transactions ...', [values]);
}
db.execute('COMMIT');
```

---

## Verification Plan

### Test 1: Fresh Install
```
1. Build and install: `npx expo run:android`
2. Sign up and add 3 transactions
3. Force close app, reopen
4. ✅ Verify transactions persist
5. ✅ Check logs for "SQLCipher version: x.x.x"
```

### Test 2: Encryption Verification
```
1. Connect device via ADB: `adb shell`
2. Navigate: `run-as com.yourapp.moneystack`
3. Try: `sqlite3 databases/moneystack.db .tables`
4. ✅ Should show "Error: file is not a database"
```

### Test 3: Sync Works
```
1. Airplane mode ON → Add 2 transactions
2. Airplane mode OFF
3. ✅ Verify "Synced X transactions" in logs
```

---

## Files Changed Summary

| File | Action | Description |
|------|--------|-------------|
| `package.json` | MODIFY | Replace expo-sqlite with op-sqlite |
| `app.json` | MODIFY | Add SQLCipher plugin config |
| `services/encryptionKeyService.ts` | NEW | Key generation and secure storage |
| `services/database.ts` | MODIFY | Rewrite for op-sqlite encrypted API |
| `services/transactionService.ts` | MODIFY | Adapt to sync API |

---

## Timeline Estimate

| Phase | Duration |
|-------|----------|
| Phase 1: Foundation Setup | 1 hour |
| Phase 2: Key Management | 1 hour |
| Phase 3: Database Rewrite | 2-3 hours |
| Phase 4: Service Updates | 2 hours |
| Phase 5: Optimization | 1 hour |
| Testing | 2 hours |
| **Total** | **~1 day** |

---

## Ready to Implement?

Let me know when to start — I'll begin with Phase 1 (dependencies and config).
