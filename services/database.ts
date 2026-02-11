/**
 * SQLite Database Service (Encrypted)
 * 
 * Uses op-sqlite with SQLCipher for AES-256 encryption.
 */

import { open } from '@op-engineering/op-sqlite';
import { encryptionKeyService } from './encryptionKeyService';

const DB_NAME = 'moneystack.db';

class DatabaseService {
    private db: any | null = null;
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
            const result = this.db.executeSync('PRAGMA cipher_version;');
            console.log('SQLCipher version:', result.rows?.[0]?.cipher_version);

            this.runMigrations();
            this.isInitialized = true;

            // Log database path for debugging
            const dbPath = this.db.getDbPath?.() || 'unknown';
            console.log('Encrypted database initialized at:', dbPath);
        } catch (error) {
            console.error('Database init failed:', error);
            this.db = null;
            throw error;
        }
    }

    private runMigrations(): void {
        if (!this.db) throw new Error('Database not initialized');

        this.db.executeSync(`
      CREATE TABLE IF NOT EXISTS migrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        version INTEGER NOT NULL UNIQUE,
        applied_at INTEGER NOT NULL
      );
    `);

        const result = this.db.executeSync('SELECT MAX(version) as version FROM migrations');
        // op-sqlite returns rows as a direct array
        let currentVersion = 0;
        if (result.rows && result.rows.length > 0) {
            currentVersion = result.rows[0]?.version ?? 0;
        }

        console.log('Current migration version:', currentVersion);

        if (currentVersion < 1) this.migrateToV1();
        if (currentVersion < 2) this.migrateToV2();
        if (currentVersion < 3) this.migrateToV3();
    }

    private migrateToV1(): void {
        this.db!.executeSync(`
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

        this.db!.executeSync('INSERT OR IGNORE INTO migrations (version, applied_at) VALUES (?, ?)', [1, Date.now()]);
        console.log('Migration V1 completed');
    }

    private migrateToV2(): void {
        this.db!.executeSync('CREATE INDEX IF NOT EXISTS idx_transactions_category_id ON transactions(category_id);');
        this.db!.executeSync('INSERT OR IGNORE INTO migrations (version, applied_at) VALUES (?, ?)', [2, Date.now()]);
        console.log('Migration V2 completed');
    }

    private migrateToV3(): void {
        this.db!.executeSync(`
      CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY,
        convex_id TEXT,
        user_id TEXT,
        name TEXT NOT NULL,
        type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
        icon TEXT NOT NULL DEFAULT '📦',
        color TEXT NOT NULL DEFAULT 'categoryGrey',
        budget_rule TEXT NOT NULL DEFAULT 'want' CHECK(budget_rule IN ('need', 'want', 'exclude')),
        is_money_dial INTEGER NOT NULL DEFAULT 0,
        is_visible INTEGER NOT NULL DEFAULT 1,
        is_default INTEGER NOT NULL DEFAULT 0,
        sort_order INTEGER NOT NULL DEFAULT 0,
        sync_status TEXT NOT NULL DEFAULT 'pending',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_categories_type ON categories(type);
      CREATE INDEX IF NOT EXISTS idx_categories_sync_status ON categories(sync_status);
      CREATE INDEX IF NOT EXISTS idx_categories_convex_id ON categories(convex_id);
      CREATE INDEX IF NOT EXISTS idx_categories_sort_order ON categories(sort_order);
    `);

        this.db!.executeSync('INSERT OR IGNORE INTO migrations (version, applied_at) VALUES (?, ?)', [3, Date.now()]);
        console.log('Migration V3 completed');
    }

    isReady(): boolean {
        return this.isInitialized && this.db !== null;
    }

    async waitForReady(): Promise<void> {
        if (this.isReady()) return;
        await this.init();
    }

    getDb(): any {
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
