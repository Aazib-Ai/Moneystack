/**
 * SQLite Database Service (Encrypted)
 * 
 * Uses op-sqlite with SQLCipher for AES-256 encryption.
 */

import { open } from '@op-engineering/op-sqlite';
import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';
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

  private async doInit(attempt = 1): Promise<void> {
    try {
      const encryptionKey = await encryptionKeyService.getOrCreateKey();

      this.db = open({
        name: DB_NAME,
        encryptionKey: encryptionKey,
      });

      // Verify encryption
      const result = this.db.executeSync('PRAGMA cipher_version;');
      const cipherRow = result.rows?.[0];

      if (__DEV__) {
        console.log('SQLCipher PRAGMA result (raw):', JSON.stringify(cipherRow));
      }

      // The key might be 'cipher_version' or another property
      const cipherVersion = cipherRow?.cipher_version || cipherRow?.['cipher_version'];

      if (!cipherVersion) {
        console.error('❌ CRITICAL: SQLCipher encryption NOT active! Raw result:', cipherRow);
        throw new Error('Database encryption verification failed - SQLCipher not properly linked');
      }

      console.log('✅ SQLCipher version:', cipherVersion);

      this.runMigrations();
      this.isInitialized = true;

      // Log database path for debugging
      const dbPath = this.db.getDbPath?.() || 'unknown';
      console.log('Encrypted database initialized at:', dbPath);
    } catch (error: any) {
      console.error(`Database init failed (attempt ${attempt}):`, error);

      // Check for specific encryption/memory errors that indicate a mismatch
      const errorMessage = error instanceof Error ? error.message : String(error);
      const isEncryptionError = errorMessage.includes('out of memory') ||
        errorMessage.includes('file is not a database') ||
        errorMessage.includes('encryption verification failed');

      if (isEncryptionError && attempt === 1) {
        console.warn('⚠️ Encryption mismatch detected. Providing fresh start by deleting incompatible database...');

        try {
          // Try to use the db instance to delete itself if available
          if (this.db && typeof this.db.delete === 'function') {
            console.log('Attempting to delete database via db.delete()...');
            try {
              this.db.delete();
              this.db = null;
              console.log('✅ Incompatible database deleted via db.delete(). Retrying initialization...');
              return this.doInit(2);
            } catch (e) {
              console.warn('db.delete() failed, falling back to FileSystem:', e);
            }
          }

          // Close existing connection if any
          if (this.db) {
            try { this.db.close(); } catch (e) { /* ignore */ }
            this.db = null;
          }

          // Construct database path based on platform
          // op-sqlite uses specific locations
          let dbPath = '';
          if (Platform.OS === 'ios') {
            dbPath = `${FileSystem.documentDirectory}${DB_NAME}`;
          } else {
            // Android default location for op-sqlite
            // verify if we can get it from a constant, otherwise use standard Android implementation detail
            // /data/user/0/com.package/databases/moneystack.db
            // For now, let's try to trust the clean wiping from the file system
            dbPath = `${FileSystem.documentDirectory}../databases/${DB_NAME}`;
          }

          // Also try the getDbPath if available from a temp instance
          // But we closed it. 

          // Best effort deletion of likely paths
          const pathsToDelete = [
            `${FileSystem.documentDirectory}SQLite/${DB_NAME}`, // iOS alternate
            `${FileSystem.documentDirectory}${DB_NAME}`,
            // Android standard
            `${FileSystem.documentDirectory}../databases/${DB_NAME}`,
            `${FileSystem.documentDirectory}../databases/${DB_NAME}-shm`,
            `${FileSystem.documentDirectory}../databases/${DB_NAME}-wal`
          ];

          for (const path of pathsToDelete) {
            const info = await FileSystem.getInfoAsync(path);
            if (info.exists) {
              console.log(`Deleting incompatible DB file at: ${path}`);
              await FileSystem.deleteAsync(path, { idempotent: true });
            }
          }

          console.log('✅ Incompatible database deleted. Retrying initialization...');
          return this.doInit(2); // Retry initialization
        } catch (cleanupError) {
          console.error('Failed to cleanup database:', cleanupError);
          throw error; // Throw original error if cleanup fails
        }
      }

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
    if (currentVersion < 4) this.migrateToV4();
    if (currentVersion < 5) this.migrateToV5();
    if (currentVersion < 6) this.migrateToV6();
    if (currentVersion < 7) this.migrateToV7();
    if (currentVersion < 8) this.migrateToV8();
    if (currentVersion < 9) this.migrateToV9();
    if (currentVersion < 10) this.migrateToV10();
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

  private migrateToV4(): void {
    // Create accounts table
    this.db!.executeSync(`
      CREATE TABLE IF NOT EXISTS accounts (
        id TEXT PRIMARY KEY,
        convex_id TEXT,
        name TEXT NOT NULL,
        currency TEXT NOT NULL DEFAULT 'PKR',
        icon TEXT NOT NULL DEFAULT '🏦',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        sync_status TEXT NOT NULL DEFAULT 'pending',
        last_synced_at INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_accounts_sync_status ON accounts(sync_status);
      CREATE INDEX IF NOT EXISTS idx_accounts_convex_id ON accounts(convex_id);
    `);

    // Add account_id column to transactions
    this.db!.executeSync('ALTER TABLE transactions ADD COLUMN account_id TEXT REFERENCES accounts(id);');
    this.db!.executeSync('CREATE INDEX IF NOT EXISTS idx_transactions_account_id ON transactions(account_id);');

    this.db!.executeSync('INSERT OR IGNORE INTO migrations (version, applied_at) VALUES (?, ?)', [4, Date.now()]);
    console.log('Migration V4 completed');
  }

  private migrateToV5(): void {
    // Add deleted_at to transactions for soft delete support
    this.db!.executeSync('ALTER TABLE transactions ADD COLUMN deleted_at INTEGER;');
    this.db!.executeSync('CREATE INDEX IF NOT EXISTS idx_transactions_deleted_at ON transactions(deleted_at);');

    // Add deleted_at to accounts
    this.db!.executeSync('ALTER TABLE accounts ADD COLUMN deleted_at INTEGER;');
    this.db!.executeSync('CREATE INDEX IF NOT EXISTS idx_accounts_deleted_at ON accounts(deleted_at);');

    // Add deleted_at to categories
    this.db!.executeSync('ALTER TABLE categories ADD COLUMN deleted_at INTEGER;');
    this.db!.executeSync('CREATE INDEX IF NOT EXISTS idx_categories_deleted_at ON categories(deleted_at);');

    this.db!.executeSync('INSERT OR IGNORE INTO migrations (version, applied_at) VALUES (?, ?)', [5, Date.now()]);
    console.log('Migration V5 completed');
  }

  private migrateToV6(): void {
    // Create loans table
    this.db!.executeSync(`
      CREATE TABLE IF NOT EXISTS loans (
        id TEXT PRIMARY KEY,
        convex_id TEXT,
        name TEXT NOT NULL DEFAULT 'Loan',
        principal REAL NOT NULL CHECK(principal > 0),
        interest_rate REAL NOT NULL CHECK(interest_rate >= 0),
        term_months INTEGER NOT NULL CHECK(term_months > 0),
        start_date INTEGER NOT NULL,
        emi REAL NOT NULL,
        loan_type TEXT NOT NULL DEFAULT 'personal',
        lender TEXT,
        due_day INTEGER DEFAULT 1,
        payment_frequency TEXT NOT NULL DEFAULT 'monthly',
        interest_method TEXT NOT NULL DEFAULT 'amortizing',
        notes TEXT,
        icon TEXT NOT NULL DEFAULT '💰',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        deleted_at INTEGER,
        sync_status TEXT NOT NULL DEFAULT 'pending',
        last_synced_at INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_loans_sync_status ON loans(sync_status);
      CREATE INDEX IF NOT EXISTS idx_loans_convex_id ON loans(convex_id);
      CREATE INDEX IF NOT EXISTS idx_loans_deleted_at ON loans(deleted_at);
    `);

    // Create loan_payments table
    this.db!.executeSync(`
      CREATE TABLE IF NOT EXISTS loan_payments (
        id TEXT PRIMARY KEY,
        convex_id TEXT,
        loan_id TEXT NOT NULL REFERENCES loans(id),
        amount REAL NOT NULL CHECK(amount > 0),
        date INTEGER NOT NULL,
        principal_portion REAL,
        interest_portion REAL,
        fee_portion REAL,
        is_extra INTEGER NOT NULL DEFAULT 0,
        note TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        deleted_at INTEGER,
        sync_status TEXT NOT NULL DEFAULT 'pending',
        last_synced_at INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_loan_payments_loan_id ON loan_payments(loan_id);
      CREATE INDEX IF NOT EXISTS idx_loan_payments_date ON loan_payments(date DESC);
      CREATE INDEX IF NOT EXISTS idx_loan_payments_sync_status ON loan_payments(sync_status);
      CREATE INDEX IF NOT EXISTS idx_loan_payments_convex_id ON loan_payments(convex_id);
      CREATE INDEX IF NOT EXISTS idx_loan_payments_deleted_at ON loan_payments(deleted_at);
    `);

    // Create strategy_plans table (single record per user)
    this.db!.executeSync(`
      CREATE TABLE IF NOT EXISTS strategy_plans (
        id TEXT PRIMARY KEY,
        strategy_mode TEXT NOT NULL DEFAULT 'avalanche' CHECK(strategy_mode IN ('snowball', 'avalanche')),
        extra_monthly REAL NOT NULL DEFAULT 0,
        extra_yearly REAL NOT NULL DEFAULT 0,
        updated_at INTEGER NOT NULL
      );
    `);

    this.db!.executeSync('INSERT OR IGNORE INTO migrations (version, applied_at) VALUES (?, ?)', [6, Date.now()]);
    console.log('Migration V6 completed (loans, loan_payments, strategy_plans)');
  }

  private migrateToV7(): void {
    // Create assets table
    this.db!.executeSync(`
      CREATE TABLE IF NOT EXISTS assets (
        id TEXT PRIMARY KEY,
        convex_id TEXT,
        name TEXT NOT NULL,
        category TEXT NOT NULL CHECK(category IN ('liquid', 'investment', 'physical')),
        type TEXT NOT NULL,
        currency TEXT NOT NULL DEFAULT 'PKR',
        icon TEXT NOT NULL DEFAULT '📦',
        liquidity_level TEXT NOT NULL DEFAULT 'liquid' CHECK(liquidity_level IN ('liquid', 'semi_liquid', 'illiquid')),
        cost_basis REAL NOT NULL DEFAULT 0,
        current_value REAL NOT NULL DEFAULT 0,
        linked_account_id TEXT,
        linked_loan_id TEXT,
        units REAL,
        average_cost_per_unit REAL,
        last_known_price_per_unit REAL,
        purchase_date INTEGER,
        purchase_price REAL,
        depreciation_mode TEXT DEFAULT 'none' CHECK(depreciation_mode IN ('none', 'rule_based')),
        annual_rate REAL,
        salvage_value REAL,
        salvage_percent_of_cost REAL,
        max_years INTEGER,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        deleted_at INTEGER,
        sync_status TEXT NOT NULL DEFAULT 'pending',
        last_synced_at INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_assets_sync_status ON assets(sync_status);
      CREATE INDEX IF NOT EXISTS idx_assets_convex_id ON assets(convex_id);
      CREATE INDEX IF NOT EXISTS idx_assets_deleted_at ON assets(deleted_at);
      CREATE INDEX IF NOT EXISTS idx_assets_category ON assets(category);
      CREATE INDEX IF NOT EXISTS idx_assets_liquidity_level ON assets(liquidity_level);
    `);

    // Create asset_valuations table
    this.db!.executeSync(`
      CREATE TABLE IF NOT EXISTS asset_valuations (
        id TEXT PRIMARY KEY,
        convex_id TEXT,
        asset_id TEXT NOT NULL REFERENCES assets(id),
        date INTEGER NOT NULL,
        value REAL NOT NULL,
        source TEXT NOT NULL DEFAULT 'manual' CHECK(source IN ('manual', 'derived', 'import')),
        note TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        deleted_at INTEGER,
        sync_status TEXT NOT NULL DEFAULT 'pending',
        last_synced_at INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_asset_valuations_asset_id ON asset_valuations(asset_id);
      CREATE INDEX IF NOT EXISTS idx_asset_valuations_date ON asset_valuations(date DESC);
      CREATE INDEX IF NOT EXISTS idx_asset_valuations_sync_status ON asset_valuations(sync_status);
      CREATE INDEX IF NOT EXISTS idx_asset_valuations_convex_id ON asset_valuations(convex_id);
      CREATE INDEX IF NOT EXISTS idx_asset_valuations_deleted_at ON asset_valuations(deleted_at);
    `);

    this.db!.executeSync('INSERT OR IGNORE INTO migrations (version, applied_at) VALUES (?, ?)', [7, Date.now()]);
    console.log('Migration V7 completed (assets, asset_valuations)');
  }

  private migrateToV8(): void {
    // Create goals table
    this.db!.executeSync(`
      CREATE TABLE IF NOT EXISTS goals (
        id TEXT PRIMARY KEY,
        convex_id TEXT,
        type TEXT NOT NULL CHECK(type IN ('savings', 'debt')),
        name TEXT NOT NULL,
        target_amount REAL NOT NULL CHECK(target_amount > 0),
        target_date INTEGER,
        currency TEXT NOT NULL DEFAULT 'PKR',
        funding_source_type TEXT NOT NULL CHECK(funding_source_type IN ('account', 'loan')),
        funding_source_id TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'completed', 'archived', 'cancelled')),
        icon TEXT NOT NULL DEFAULT '🎯',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        deleted_at INTEGER,
        sync_status TEXT NOT NULL DEFAULT 'pending',
        last_synced_at INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_goals_sync_status ON goals(sync_status);
      CREATE INDEX IF NOT EXISTS idx_goals_convex_id ON goals(convex_id);
      CREATE INDEX IF NOT EXISTS idx_goals_deleted_at ON goals(deleted_at);
      CREATE INDEX IF NOT EXISTS idx_goals_type ON goals(type);
      CREATE INDEX IF NOT EXISTS idx_goals_status ON goals(status);
      CREATE INDEX IF NOT EXISTS idx_goals_funding_source ON goals(funding_source_id);
    `);

    // Create goal_allocations table (virtual envelopes)
    this.db!.executeSync(`
      CREATE TABLE IF NOT EXISTS goal_allocations (
        id TEXT PRIMARY KEY,
        convex_id TEXT,
        goal_id TEXT NOT NULL REFERENCES goals(id),
        account_id TEXT NOT NULL REFERENCES accounts(id),
        allocated_amount REAL NOT NULL DEFAULT 0 CHECK(allocated_amount >= 0),
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        deleted_at INTEGER,
        sync_status TEXT NOT NULL DEFAULT 'pending',
        last_synced_at INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_goal_allocations_goal_id ON goal_allocations(goal_id);
      CREATE INDEX IF NOT EXISTS idx_goal_allocations_account_id ON goal_allocations(account_id);
      CREATE INDEX IF NOT EXISTS idx_goal_allocations_sync_status ON goal_allocations(sync_status);
      CREATE INDEX IF NOT EXISTS idx_goal_allocations_convex_id ON goal_allocations(convex_id);
      CREATE INDEX IF NOT EXISTS idx_goal_allocations_deleted_at ON goal_allocations(deleted_at);
    `);

    this.db!.executeSync('INSERT OR IGNORE INTO migrations (version, applied_at) VALUES (?, ?)', [8, Date.now()]);
    console.log('Migration V8 completed (goals, goal_allocations)');
  }

  private migrateToV9(): void {
    this.db!.executeSync(`
      CREATE TABLE IF NOT EXISTS budget_configs (
        id TEXT PRIMARY KEY,
        convex_id TEXT,
        default_period_type TEXT NOT NULL CHECK(default_period_type IN ('monthly', 'weekly')),
        period_start_day INTEGER,
        need_target_percent REAL NOT NULL DEFAULT 50,
        want_target_percent REAL NOT NULL DEFAULT 30,
        currency TEXT NOT NULL DEFAULT 'PKR',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        deleted_at INTEGER,
        sync_status TEXT NOT NULL DEFAULT 'pending',
        last_synced_at INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_budget_configs_sync_status ON budget_configs(sync_status);
      CREATE INDEX IF NOT EXISTS idx_budget_configs_convex_id ON budget_configs(convex_id);
    `);

    this.db!.executeSync(`
      CREATE TABLE IF NOT EXISTS budget_periods (
        id TEXT PRIMARY KEY,
        convex_id TEXT,
        start_date INTEGER NOT NULL,
        end_date INTEGER NOT NULL,
        type TEXT NOT NULL CHECK(type IN ('monthly', 'weekly', 'custom')),
        display_label TEXT NOT NULL,
        manual_income_override REAL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        deleted_at INTEGER,
        sync_status TEXT NOT NULL DEFAULT 'pending',
        last_synced_at INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_budget_periods_sync_status ON budget_periods(sync_status);
      CREATE INDEX IF NOT EXISTS idx_budget_periods_convex_id ON budget_periods(convex_id);
      CREATE INDEX IF NOT EXISTS idx_budget_periods_dates ON budget_periods(start_date, end_date);
    `);

    this.db!.executeSync(`
      CREATE TABLE IF NOT EXISTS category_budget_settings (
        id TEXT PRIMARY KEY,
        convex_id TEXT,
        category_id TEXT NOT NULL REFERENCES categories(id),
        mode TEXT NOT NULL CHECK(mode IN ('off', 'fixed', 'percent_of_income', 'bill_based')),
        fixed_amount REAL,
        percent_of_income REAL,
        include_bills_in_budget INTEGER NOT NULL DEFAULT 0,
        rollover_enabled INTEGER NOT NULL DEFAULT 0,
        priority TEXT NOT NULL DEFAULT 'normal' CHECK(priority IN ('normal', 'problem_category')),
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        deleted_at INTEGER,
        sync_status TEXT NOT NULL DEFAULT 'pending',
        last_synced_at INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_category_budget_settings_category_id ON category_budget_settings(category_id);
      CREATE INDEX IF NOT EXISTS idx_category_budget_settings_sync_status ON category_budget_settings(sync_status);
      CREATE INDEX IF NOT EXISTS idx_category_budget_settings_convex_id ON category_budget_settings(convex_id);
    `);

    this.db!.executeSync(`
      CREATE TABLE IF NOT EXISTS bills (
        id TEXT PRIMARY KEY,
        convex_id TEXT,
        category_id TEXT NOT NULL REFERENCES categories(id),
        name TEXT NOT NULL,
        amount REAL NOT NULL CHECK(amount >= 0),
        recurrence TEXT NOT NULL CHECK(recurrence IN ('monthly', 'weekly', 'yearly', 'custom')),
        period_anchor_date INTEGER NOT NULL,
        is_system_locked INTEGER NOT NULL DEFAULT 0,
        linked_loan_id TEXT REFERENCES loans(id),
        linked_goal_id TEXT REFERENCES goals(id),
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        deleted_at INTEGER,
        sync_status TEXT NOT NULL DEFAULT 'pending',
        last_synced_at INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_bills_category_id ON bills(category_id);
      CREATE INDEX IF NOT EXISTS idx_bills_sync_status ON bills(sync_status);
      CREATE INDEX IF NOT EXISTS idx_bills_convex_id ON bills(convex_id);
    `);

    this.db!.executeSync('INSERT OR IGNORE INTO migrations (version, applied_at) VALUES (?, ?)', [9, Date.now()]);
    console.log('Migration V9 completed (budget_configs, budget_periods, category_budget_settings, bills)');
  }

  private migrateToV10(): void {
    // Repair migration: ensure all V9 budget tables exist
    // This fixes cases where V9 was recorded but tables weren't actually created
    this.db!.executeSync(`
      CREATE TABLE IF NOT EXISTS budget_configs (
        id TEXT PRIMARY KEY,
        convex_id TEXT,
        default_period_type TEXT NOT NULL CHECK(default_period_type IN ('monthly', 'weekly')),
        period_start_day INTEGER,
        need_target_percent REAL NOT NULL DEFAULT 50,
        want_target_percent REAL NOT NULL DEFAULT 30,
        currency TEXT NOT NULL DEFAULT 'PKR',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        deleted_at INTEGER,
        sync_status TEXT NOT NULL DEFAULT 'pending',
        last_synced_at INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_budget_configs_sync_status ON budget_configs(sync_status);
      CREATE INDEX IF NOT EXISTS idx_budget_configs_convex_id ON budget_configs(convex_id);
    `);

    this.db!.executeSync(`
      CREATE TABLE IF NOT EXISTS budget_periods (
        id TEXT PRIMARY KEY,
        convex_id TEXT,
        start_date INTEGER NOT NULL,
        end_date INTEGER NOT NULL,
        type TEXT NOT NULL CHECK(type IN ('monthly', 'weekly', 'custom')),
        display_label TEXT NOT NULL,
        manual_income_override REAL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        deleted_at INTEGER,
        sync_status TEXT NOT NULL DEFAULT 'pending',
        last_synced_at INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_budget_periods_sync_status ON budget_periods(sync_status);
      CREATE INDEX IF NOT EXISTS idx_budget_periods_convex_id ON budget_periods(convex_id);
      CREATE INDEX IF NOT EXISTS idx_budget_periods_dates ON budget_periods(start_date, end_date);
    `);

    this.db!.executeSync(`
      CREATE TABLE IF NOT EXISTS category_budget_settings (
        id TEXT PRIMARY KEY,
        convex_id TEXT,
        category_id TEXT NOT NULL REFERENCES categories(id),
        mode TEXT NOT NULL CHECK(mode IN ('off', 'fixed', 'percent_of_income', 'bill_based')),
        fixed_amount REAL,
        percent_of_income REAL,
        include_bills_in_budget INTEGER NOT NULL DEFAULT 0,
        rollover_enabled INTEGER NOT NULL DEFAULT 0,
        priority TEXT NOT NULL DEFAULT 'normal' CHECK(priority IN ('normal', 'problem_category')),
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        deleted_at INTEGER,
        sync_status TEXT NOT NULL DEFAULT 'pending',
        last_synced_at INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_category_budget_settings_category_id ON category_budget_settings(category_id);
      CREATE INDEX IF NOT EXISTS idx_category_budget_settings_sync_status ON category_budget_settings(sync_status);
      CREATE INDEX IF NOT EXISTS idx_category_budget_settings_convex_id ON category_budget_settings(convex_id);
    `);

    this.db!.executeSync(`
      CREATE TABLE IF NOT EXISTS bills (
        id TEXT PRIMARY KEY,
        convex_id TEXT,
        category_id TEXT NOT NULL REFERENCES categories(id),
        name TEXT NOT NULL,
        amount REAL NOT NULL CHECK(amount >= 0),
        recurrence TEXT NOT NULL CHECK(recurrence IN ('monthly', 'weekly', 'yearly', 'custom')),
        period_anchor_date INTEGER NOT NULL,
        is_system_locked INTEGER NOT NULL DEFAULT 0,
        linked_loan_id TEXT REFERENCES loans(id),
        linked_goal_id TEXT REFERENCES goals(id),
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        deleted_at INTEGER,
        sync_status TEXT NOT NULL DEFAULT 'pending',
        last_synced_at INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_bills_category_id ON bills(category_id);
      CREATE INDEX IF NOT EXISTS idx_bills_sync_status ON bills(sync_status);
      CREATE INDEX IF NOT EXISTS idx_bills_convex_id ON bills(convex_id);
    `);

    this.db!.executeSync('INSERT OR IGNORE INTO migrations (version, applied_at) VALUES (?, ?)', [10, Date.now()]);
    console.log('Migration V10 completed (repair: ensured budget tables exist)');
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
