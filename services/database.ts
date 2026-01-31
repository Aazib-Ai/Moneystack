/**
 * SQLite Database Service
 * 
 * Handles local storage for offline-first transaction management.
 * Uses expo-sqlite for persistent storage.
 */

import * as SQLite from 'expo-sqlite';

const DB_NAME = 'moneystack.db';
const DB_VERSION = 2;

class DatabaseService {
    private db: SQLite.SQLiteDatabase | null = null;
    private initPromise: Promise<void> | null = null;
    private isInitialized = false;

    /**
     * Initialize database and run migrations
     * This is idempotent - safe to call multiple times
     */
    async init(): Promise<void> {
        // Already initialized - return immediately
        if (this.isInitialized && this.db) {
            return;
        }

        // Initialization in progress - wait for it
        if (this.initPromise) {
            return this.initPromise;
        }

        // Start initialization with a lock
        this.initPromise = this.doInit();

        try {
            await this.initPromise;
        } finally {
            // Keep the promise around for future callers to wait on
            // but clear it after a successful init so we can re-init if needed
            if (this.isInitialized) {
                // Don't clear the promise - let others wait on it
            } else {
                this.initPromise = null;
            }
        }
    }

    /**
     * Internal initialization logic
     */
    private async doInit(): Promise<void> {
        try {
            this.db = await SQLite.openDatabaseAsync(DB_NAME);
            await this.runMigrations();
            this.isInitialized = true;
            console.log('Database initialized successfully');
        } catch (error) {
            console.error('Failed to initialize database:', error);
            this.db = null;
            this.isInitialized = false;
            throw error;
        }
    }

    /**
     * Check if database is ready
     */
    isReady(): boolean {
        return this.isInitialized && this.db !== null;
    }

    /**
     * Wait for database to be ready
     */
    async waitForReady(): Promise<void> {
        if (this.isReady()) return;
        if (this.initPromise) {
            await this.initPromise;
        } else {
            await this.init();
        }
    }

    /**
     * Run database migrations
     */
    private async runMigrations(): Promise<void> {
        if (!this.db) throw new Error('Database not initialized');

        // Create migrations table
        await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS migrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        version INTEGER NOT NULL UNIQUE,
        applied_at INTEGER NOT NULL
      );
    `);

        // Check current version
        const result = await this.db.getFirstAsync<{ version: number }>(
            'SELECT MAX(version) as version FROM migrations'
        );
        const currentVersion = result?.version || 0;

        // Apply migrations
        if (currentVersion < 1) {
            await this.migrateToV1();
        }
        if (currentVersion < 2) {
            await this.migrateToV2();
        }
    }

    /**
     * Migration V1: Initial schema
     */
    private async migrateToV1(): Promise<void> {
        if (!this.db) throw new Error('Database not initialized');

        await this.db.execAsync(`
      -- Main transactions table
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
        
        -- Sync metadata
        sync_status TEXT NOT NULL DEFAULT 'pending' CHECK(sync_status IN ('synced', 'pending', 'failed')),
        last_synced_at INTEGER,
        
        -- Future LLM fields
        merchant TEXT,
        location TEXT,
        tags TEXT,
        confidence REAL,
        source TEXT CHECK(source IN ('manual', 'llm', 'import'))
      );

      -- Indexes for performance
      CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date DESC);
      CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type);
      CREATE INDEX IF NOT EXISTS idx_transactions_sync_status ON transactions(sync_status);
      CREATE INDEX IF NOT EXISTS idx_transactions_convex_id ON transactions(convex_id);

      -- Sync queue for tracking pending changes
      CREATE TABLE IF NOT EXISTS sync_queue (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        transaction_id TEXT NOT NULL,
        operation TEXT NOT NULL CHECK(operation IN ('create', 'update', 'delete')),
        created_at INTEGER NOT NULL,
        FOREIGN KEY (transaction_id) REFERENCES transactions(id)
      );

      CREATE INDEX IF NOT EXISTS idx_sync_queue_created_at ON sync_queue(created_at);
    `);

        // Record migration
        await this.db.runAsync(
            'INSERT INTO migrations (version, applied_at) VALUES (?, ?)',
            [1, Date.now()]
        );

        console.log('Migration V1 completed');
    }

    /**
     * Migration V2: Add index for category_id
     */
    private async migrateToV2(): Promise<void> {
        if (!this.db) throw new Error('Database not initialized');

        await this.db.execAsync(`
            CREATE INDEX IF NOT EXISTS idx_transactions_category_id ON transactions(category_id);
        `);

        // Record migration
        await this.db.runAsync(
            'INSERT INTO migrations (version, applied_at) VALUES (?, ?)',
            [2, Date.now()]
        );

        console.log('Migration V2 completed');
    }

    /**
     * Get database instance
     */
    getDb(): SQLite.SQLiteDatabase {
        if (!this.db) {
            throw new Error('Database not initialized. Call init() first.');
        }
        return this.db;
    }

    /**
     * Close database connection
     */
    async close(): Promise<void> {
        if (this.db) {
            await this.db.closeAsync();
            this.db = null;
            this.isInitialized = false;
            this.initPromise = null;
        }
    }

    /**
     * Helper: Parse tags from JSON string
     */
    parseTags(tagsJson: string | null): string[] | undefined {
        if (!tagsJson) return undefined;
        try {
            return JSON.parse(tagsJson);
        } catch {
            return undefined;
        }
    }

    /**
     * Helper: Stringify tags to JSON
     */
    stringifyTags(tags: string[] | undefined): string | null {
        if (!tags || tags.length === 0) return null;
        return JSON.stringify(tags);
    }
}

// Singleton instance
export const database = new DatabaseService();
