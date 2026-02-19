# Asset System Plan (MoneyStack)

> Asset & Net Worth module designed for MoneyStack’s existing offline‑first, encrypted architecture, with explicit protections against snapshot drift, double‑entry gaps, FX issues, corporate actions, and unrealistic depreciation.

---

## 1. Product Goal

Build an **Asset & Net Worth system** that:
- Gives a truthful, explainable view of a user’s **net worth over time**.
- Emphasizes **liquidity** (what’s spendable now vs tied up).
- Plays nicely with the existing **Loan** and **Account/Transaction** systems.
- Respects MoneyStack’s constraints: **offline‑first**, **encrypted SQLite**, and **Convex sync**.

The system should answer, in plain language:
- “How much am I really worth?”
- “How much of that can I access quickly?”
- “How is my net worth changing as I save, invest, and pay down loans?”

---

## 2. Core UX Principles

- **Frictionless entry**
  - Templates for Cash, Bank, Investment, Property, Vehicle, Gold/Jewelry, Other.
  - Only 2–3 required fields per template; everything else is optional or derived.

- **Liquidity‑first**
  - Liquidity Filter is a first‑class control, not an advanced setting.
  - “Liquid Net Worth” is always surfaced alongside “Total Net Worth”.

- **Event‑based truth, snapshot as cache**
  - Net worth and charts are derived from **canonical events** (transactions, valuations, loan payments), not stored as immutable snapshots that can go stale.

- **Explainable finance**
  - Inline helpers (“What is cost basis?”, “What is liquid net worth?”).
  - Every chart and number can be explained in one sentence just above or below it.

- **Security & trust**
  - Asset data goes into the same **SQLCipher‑encrypted database** already used by Accounts/Loans.
  - Sync rules follow existing patterns (local‑first, conflict‑safe, no secrets in Convex).

---

## 3. Personas & Jobs (Asset‑Specific)

- **Net Worth Checker**
  - “Show me how much I’m worth and how it’s changing month to month.”

- **Liquidity Manager**
  - “Do I have enough liquid money for emergencies without selling investments?”

- **DIY Investor**
  - “I want to track my investments at a high level (cost vs current), without brokerage‑level complexity.”

- **Owner of Big Physical Assets**
  - “I want to see my house, car, and gold in my net worth, but I’m OK updating the values manually once in a while.”

---

## 4. Information Architecture

Integrated into the existing **Account screen**:

- **Tabs**
  - Accounts
  - Loan
  - **Asset** ← new system lives here
  - Goals

Under **Asset** tab:

- **Overview**
  - Net worth snapshot (Total vs Liquid).
  - Liquidity Filter (All / Liquid / Semi‑liquid / Illiquid).
  - Historical Net Worth chart with optional Loan overlay.
  - Asset category breakdown (Liquid Assets / Investments / Physical Assets).

- **Asset List**
  - Grouped by category:
    - Liquid Assets (Cash, Bank, Money Market, highly liquid wallets).
    - Investments (Stocks, ETFs, Crypto, Mutual Funds, Retirement).
    - Physical Assets (Real Estate, Vehicles, Gold/Jewelry, Collectibles, Other).

- **Asset Detail**
  - Current value, cost basis, unrealized gain/loss.
  - Liquidity tag and share of net worth.
  - Valuation history (list & mini chart).
  - Category‑specific fields (units, depreciation, etc.).

- **Add/Edit Asset**
  - Step‑by‑step flows per template.
  - Advanced section for optional details.

- **Net Worth History**
  - Chart of net worth over time.
  - Optional overlay: Loan balance vs Assets vs Net Worth.

---

## 5. Data Model (Conceptual)

> NOTE: This is conceptual, aligned with existing `types/*` and encrypted SQLite schema. Implementation will follow the same patterns used in `loan.ts`, `account.ts`, and `loanService.ts`.

### 5.1 Asset

- `id: string` (UUID, local‑first).
- `convexId?: string` (Convex `_id` after sync).
- `name: string` (e.g., “HBL Savings”, “BTC”, “House – DHA Phase X”).
- `category: 'liquid' | 'investment' | 'physical'`.
- `type: string`
  - Examples:
    - Liquid: `cash`, `bank_account`, `wallet`, `money_market`.
    - Investment: `stock`, `etf`, `crypto`, `mutual_fund`, `retirement`, `bond`, `other_investment`.
    - Physical: `real_estate`, `vehicle`, `gold`, `jewelry`, `collectible`, `other_physical`.
- `currency: string` (ISO 4217; **MVP: constrained to a single base currency like "PKR"**, see FX section).
- `icon: string` (emoji code).
- `liquidityLevel: 'liquid' | 'semi_liquid' | 'illiquid'`.
- `costBasis: number` (expressed in base currency).
- `currentValue: number` (mirrored from latest valuation for quick display).
- `createdAt: number`.
- `updatedAt: number`.
- `syncStatus: 'synced' | 'pending' | 'failed'`.
- `lastSyncedAt?: number`.
- `deletedAt?: number | null`.

### 5.2 AssetValuation

Captures the **value of an asset on a specific date**, in the base currency.

- `id: string`.
- `assetId: string`.
- `date: number` (timestamp, typically end‑of‑day).
- `value: number` (in base currency).
- `source: 'manual' | 'derived' | 'import'`.
- `note?: string`.

Rules:
- Latest valuation per asset updates `Asset.currentValue`.
- Historical net worth and performance charts are always derived from **valuations + loan balances + transactions**, not from pre‑stored “net worth snapshots”.

### 5.3 Investment‑Specific Fields (Optional)

To avoid fragile unit tracking, the system treats “units” as **optional metadata**, not the primary truth.

- `units?: number` (total units/shares/coins currently held).
- `averageCostPerUnit?: number`.
- `lastKnownPricePerUnit?: number`.

These fields are:
- Used for **user‑facing explanations** (e.g., “1.2 BTC @ 10,000 avg”).
- Not the primary source of truth for net worth; the value used in net worth is `AssetValuation.value`.

### 5.4 Physical Asset Rules

Physical assets use a combination of:
- Purchase information:
  - `purchaseDate?: number`.
  - `purchasePrice?: number`.
- Optional **depreciation/appreciation configuration**:
  - `depreciationMode?: 'none' | 'rule_based'`.
  - `annualRate?: number` (e.g., `-0.15` for −15% per year, `0.05` for +5%).
  - `salvageValue?: number` (absolute floor in currency).
  - `salvagePercentOfCost?: number` (e.g., 0.20 → 20% of purchase price).
  - `maxYears?: number` (e.g., 7 years for a car).

These are used only to **suggest** valuations; the actual net worth input is `AssetValuation`.

### 5.5 Links to Accounts and Loans

To close double‑entry gaps:

- `linkedAccountId?: string`
  - For liquid assets, an asset can be explicitly linked to an existing `Account`.
  - When linked, net worth calculation uses `AccountWithBalance.balance` and does not require separate `AssetValuation`.

- `linkedLoanId?: string`
  - For properties or vehicles financed by a loan, the physical asset can link to an existing `Loan`.
  - This enables UX like “Property value vs remaining mortgage (equity)”.

---

## 6. Net Worth & History Model (Fixing the Retroactive Snapshot Trap)

### 6.1 Canonical Event Sources

Instead of storing permanent `NetWorthSnapshot` rows that become invalid, MoneyStack treats the following as the **source of truth**:

- **Transactions** (from the existing transaction system)
  - Determine balances for **Accounts** (cash, bank, wallets).

- **AssetValuation** records
  - Determine values for **manual assets** (investments, properties, vehicles, etc.).

- **Loan payments + amortization**
  - From the existing loan engine (payments logged via `loanService` + schedule).

Net worth at any date is derived as:

> **Net Worth(date) = Sum(Assets at date) − Sum(Loans at date)**

Where:
- Asset values are taken from the closest valuation on or before that date (or purchase price as a fallback).
- Loan balances are derived from the payment history and schedule as of that date.
- Account balances are derived from transactions up to that date.

### 6.2 On‑Demand Computation with Smart Caching

Instead of immutable snapshots:

- The **chart is computed on demand** for the selected range (e.g., last 3 months, 1 year).
- An **in‑app cache** may store computed points for performance, but:
  - Cache entries are tagged with a `fromDate` and `toDate`.
  - Any **back‑dated change** (transaction, loan payment, new asset with old date, valuation in the past) that falls inside that range invalidates cache for that range.

Behavior:
- User logs a missed loan payment from 2 months ago:
  - That payment date falls in the 1‑year chart window.
  - The cached 1‑year series is invalidated and recomputed; the chart updates accordingly.

- User adds a house they bought 5 years ago:
  - For a 1‑year chart, we only care about valuations inside the last year; historical entries older than the chart range can be safely ignored or used as starting points.
  - When viewing an “All time” range, the chart is recomputed, but personal finance datasets are small enough that recomputation is acceptable on modern devices.

Result:
- No permanent, stale `NetWorthSnapshot` rows.
- Retroactive edits correctly reshape the entire historical chart.

---

## 7. Liquidity Model & Filter (Double‑Entry Friendly)

### 7.1 Liquidity Levels

Each asset has:
- `liquidityLevel: 'liquid' | 'semi_liquid' | 'illiquid'`.

Heuristics:
- Liquid:
  - Cash, checking/savings, mobile wallets, money market funds.
- Semi‑liquid:
  - Brokerage, mutual funds, most listed securities that can be sold in days.
- Illiquid:
  - Real estate, vehicles, private equity, collectibles.

### 7.2 Liquidity Filter UX

On the Asset Overview:
- Pills: [All] [Liquid] [Semi‑liquid] [Illiquid].
- Label beneath the total:
  - “Showing: Liquid Net Worth” or “Showing: All Assets”.

Behavior:
- Filter affects:
  - Net worth summary number.
  - Category breakdown.
  - Asset list.
  - Historical chart (either fully filtered or with a “ghost” line for full net worth).

### 7.3 Double‑Entry Alignment with Loans & Accounts

To avoid the **Double‑Entry Timing Gap**:

- The primary flows will prefer **combined operations**:
  - When logging a **loan payment**, the user can (optionally) choose:
    - **Funding source**:
      - A linked Account (e.g., “HBL Current”).
      - A Liquid Asset (if modeled separately).
  - The app then:
    - Logs the loan payment (reducing loan balance).
    - Creates/updates the related Account transaction (reducing account/asset balance) in one atomic operation.

- For **liquid assets linked to Accounts**:
  - Net worth uses only the Account balance (from transactions).
  - No separate manual balance field on the Asset is needed, avoiding double input.

- UX safeguards:
  - If a large loan payment is logged **without** a corresponding account/asset change:
    - The payment sheet shows a subtle reminder:
      - “Where did this payment come from?” with a suggestion to link a funding source.
  - When a liquid asset has both:
    - `linkedAccountId` AND
    - a separate manual valuation,
    - the app surfaces a warning and offers to pick **one** as the source of truth.

Result:
- Common flows keep both sides (loan and cash) in sync by design.
- Advanced users can still opt out and manage sides separately.

---

## 8. Multi‑Currency Policy (Fixing FX & Net Worth Line Issues)

> Flaw: You cannot plot a single “Total Net Worth” line if assets are in different currencies without historical exchange rates.

### 8.1 MVP Decision: Single Base Currency

To keep the system correct and simple:

- **MVP constraint**: MoneyStack’s Asset & Net Worth module operates in a **single base currency** (e.g., PKR).
- All values used in net worth and charts are stored/entered in that base currency.

Implications:
- If a user holds **$100 USD**, they track it as:
  - An asset named “USD – Cash” with a **PKR value** representing what it is worth *today* or at each valuation date.
  - Optional notes field can include:
    - “$100 at PKR 280 = PKR 28,000”.

### 8.2 Future‑Ready Design

The data model still leaves room for:
- Optional `nativeCurrency` and `nativeAmount` fields on AssetValuation.
- Optional `fxRate` field (baseCurrency per 1 nativeCurrency).

Future extension:
- When multi‑currency is supported, historical charts will rely on FX snapshot data attached to each valuation.

For now:
- No misleading automatic FX conversions.
- No fake historical PKR lines derived from current FX rates.

---

## 9. Investments & Corporate Actions (Units That Don’t Break)

> Flaw: Tracking units and average cost per unit breaks under stock splits unless modeled as corporate actions.

### 9.1 Value‑First, Units as Optional

Core decision:
- The **primary** truth for net worth is still `AssetValuation.value` in base currency.
- Units and unit prices are **optional metadata** used for explanation and context, not for the net worth line itself.

### 9.2 Corporate Actions as Events (Optional Advanced Feature)

For users who care about unit accuracy:

- Introduce optional **CorporateAction** events:
  - `type: 'split' | 'reverse_split' | 'bonus' | 'dividend_in_shares'`.
  - `effectiveDate: number`.
  - `ratio: { from: number; to: number }` (e.g., 1 → 2 for a 2‑for‑1 split).

Behavior:
- When a split event is logged:
  - Units are multiplied by ratio (e.g., ×2).
  - Average cost per unit is divided by ratio.
  - Total cost basis and net worth **remain unchanged**.

### 9.3 MVP Simplicity

To keep the first release simple and safe:

- MVP does **not require** users to model every corporate action.
- Default patterns:
  - For many users, an “Investment” asset is just:
    - Cost basis (what they paid in total).
    - Current value (what they think it’s worth now).
  - Units are optional and can be edited manually.

This avoids:
- The system misinterpreting splits as a loss.
- Forcing brokerage‑grade accuracy in a personal finance app.

---

## 10. Physical Assets & Depreciation (Fixing Infinite Depreciation)

> Flaw: A “‑15% per year” rule depreciates a vehicle toward fractions of a rupee forever.

### 10.1 Rule as Suggestion, Valuation as Truth

Core rule:
- **AssetValuation** is always the source of truth.
- Depreciation formulas only suggest a **default value** for new valuations.

### 10.2 Depreciation with Floors

For assets with `depreciationMode = 'rule_based'`:

- Annual rate is applied in discrete steps (e.g., yearly), not continuously:
  - `value_year_n = max(salvageValue, salvagePercentOfCost * purchasePrice, purchasePrice * (1 + annualRate)^n)`
- `maxYears` can clamp the number of years the rule is applied:
  - After `maxYears`, suggested value defaults to `max(salvageValue, salvagePercentOfCost * purchasePrice)` unless the user overrides.

Defaults:
- Vehicles:
  - `annualRate = -0.15`.
  - `salvagePercentOfCost = 0.20`.
  - `maxYears = 7`.
- Property:
  - Optional positive rate (e.g., `0.05`), but still bounded by occasional manual valuations.

UX:
- When the app suggests a value based on the rule, it shows:
  - “Suggested based on −15%/year depreciation and 20% salvage floor.”
- Users can accept, edit, or disable the rule for that asset.

Result:
- No endless approach to zero.
- The user stays in control of “realistic” values via manual valuations.

---

## 11. UX Flows & Screens

### 11.1 Asset Overview (Asset Tab)

**Header Card**
- Title: “Total Net Worth”.
- Value: “PKR X,XXX,XXX”.
- Subtext: “Liquid: PKR A • Tied Up: PKR B”.
- Date range selector (e.g., [30D] [3M] [1Y] [All]).

**Liquidity Filter**
- Pills: [All] [Liquid] [Semi‑liquid] [Illiquid].
- Caption: “Liquid net worth is the money you can access quickly without selling major assets.”

**Historical Value Chart**
- Lines:
  - Net Worth (Assets − Loans).
  - Optional: Loan Balance (toggle).
  - Optional: Liquid Net Worth line when filter = Liquid.
- Tooltip:
  - Date.
  - Net Worth.
  - Assets.
  - Loans.
  - Liquid portion.

**Category Breakdown**
- Donut or bar segmented into:
  - Liquid Assets.
  - Investments.
  - Physical Assets.
- Numeric labels with amounts and percentages.

**Asset List**
- Grouped sections:
  - “Liquid Assets”.
  - “Investments”.
  - “Physical Assets”.

**Asset Card**
- Top row:
  - Icon + name.
  - Tag: “Investment • Semi‑liquid”.
- Middle:
  - Current value: “PKR 500,000”.
  - Gain/loss since cost basis: “+PKR 50,000 (+11%)”.
- Bottom:
  - Mini sparkline.
  - For investments: units summary (if available).
  - For physical: “Last updated 3 months ago”.

**Empty State**
- Message: “Add your assets to see your real net worth.”
- Primary action: “Add your first asset”.

---

### 11.2 Asset Detail

**Header**
- Icon + name.
- Category and liquidity tag.
- Big current value.
- Secondary line:
  - Cost basis.
  - Unrealized gain/loss (with color).

**Sections**

- Overview
  - Share of total net worth.
  - For linked loans: “Equity: Property value − remaining mortgage”.

- Performance
  - Value‑over‑time chart (using valuations).
  - List of valuations (date, value, change, source).

- Details
  - Investment fields (units, average cost, prices) if applicable.
  - Physical fields (purchase price, depreciation rule).
  - Linked account/loan info.

- Actions
  - Add valuation.
  - Edit asset.
  - Mark as sold (future).
  - Link/unlink to account or loan.

---

### 11.3 Add/Edit Asset Flows

**Step 1: Pick Template**
- Grid of types:
  - Cash, Bank, Investment, Property, Vehicle, Gold/Jewelry, Other.
- Each with a short description and default liquidity level.

**Step 2: Minimal Required Fields**

- Liquid:
  - Name.
  - Option:
    - “Link to existing account” **or**
    - “Track manually”.
  - If manual: current balance.

- Investment:
  - Name.
  - Cost basis (total amount invested).
  - Current value (can default to cost basis).
  - Optional: units & unit price.

- Physical:
  - Name.
  - Purchase price and date (optional but recommended).
  - Current estimated value (optional).
  - Optional toggle: “Suggest future values using a simple rule (e.g., −15% per year, floor at 20% of purchase price).”

**Step 3: Confirm**
- Summary card showing:
  - Category, liquidity level.
  - Initial value and cost basis.
  - Any links to accounts/loans.

---

### 11.4 Net Worth & Loan Integration Flow

- When user logs a **loan payment**:
  - Payment sheet offers:
    - Slider or input for amount.
    - Dropdown for funding source:
      - Linked account (preferred).
      - Linked liquid asset (if modeled separately).
  - Behind the scenes:
    - Loan schedule updated.
    - Corresponding account transaction created, ensuring net worth remains consistent.

- The Asset Overview chart:
  - Reads updated loan balances from the existing loan engine.
  - Shows how net worth rises as debt falls, given relatively stable or growing assets.

---

## 12. Edge Cases & Trust

- Retroactive edits:
  - Any back‑dated asset valuation, loan payment, or transaction invalidates caches that cover that date range.
  - Charts are recomputed from event data, so historical net worth stays correct.

- Large loans without funding source:
  - The app gently nudges users to pick a funding source to keep net worth honest.

- Data gaps:
  - If an asset has no valuation for a period:
    - The last known valuation is carried forward until a new one is provided.
    - UX communicates this (“Using last known value from 3 months ago”).

- Single‑currency guarantee (MVP):
  - All net worth lines are guaranteed to be in a single base currency.
  - No hidden FX assumptions.

---

## 13. MVP Acceptance Criteria

- User can:
  - Add liquid, investment, and physical assets via simple flows.
  - See Total Net Worth and Liquid Net Worth on the Asset tab.
  - Filter by liquidity level and see filtered net worth and asset list.
  - See a Net Worth chart over at least 3 ranges (30D, 3M, 1Y).

- System:
  - Derives net worth from event data (transactions, valuations, loan balances), not from stale snapshots.
  - Safely handles back‑dated entries (assets with old dates, late loan payments) by recomputing charts as needed.
  - Stores all asset data in the existing encrypted SQLite DB and syncs via Convex using the established patterns.

- UX:
  - Explains “liquid net worth”, “cost basis”, and “unrealized gain/loss” inline.
  - Avoids misleading behavior around multi‑currency, corporate actions, and infinite depreciation.
