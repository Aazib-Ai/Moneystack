# Budget System Plan (MoneyStack)

> Category‑driven budgeting that combines strict caps for problem areas with gentle 50/30/20 guidance, designed for beginners who want to stop overspending without feeling punished.

---

## 1. Product Goal

Build a **Budget system** that:
- Helps users **stop overspending** in a few key categories without forcing them into spreadsheet‑level micromanagement.
- Uses existing **Categories + Transactions** as the backbone.
- Treats **savings and debt payoff** as “bills to yourself”, keeping them on equal footing with external obligations.
- Feels **forgiving and motivating** rather than punitive, using soft visual cues instead of hard blocks.

The system should answer, in plain language:
- “Am I on track this month, or drifting into overspending?”
- “Which categories are my problem areas?”
- “How much can I safely spend for the rest of this period?”
- “Are my goals and loan plans actually funded in my budget?”

---

## 2. Personas & Target User

Primary persona: **Beginner / Improver**
- Wants to **stop overspending** without managing complex spreadsheets.
- Comfortable with:
  - High‑level targets (e.g., “PKR 10,000 for Dining Out”).
  - Occasional tweaks to problem categories.
- Not interested in:
  - Per‑day micro‑budgets.
  - Complex rules or deep financial jargon.

Secondary personas (supported but not primary):
- **Debt‑focused user**: cares that EMIs and extra debt payoff are clearly funded.
- **Goal‑oriented saver**: likes seeing savings as a line item in the budget.

---

## 3. Core UX Principles

- **Mixed strict + soft guidance**
  - Strict caps for a small set of **problem categories** (mostly Wants).
  - Soft, visual guidance for the overall **50/30/20 balance**.

- **Category‑first**
  - Budgets are managed from **Settings → Categories**.
  - Each expense category can opt into different budget behaviors.

- **Bills as the baseline of reality**
  - Users manually enter **Bills** for fixed obligations (rent, utilities, subscriptions).
  - Loans auto‑create **locked EMI bills** so loan strategy and budget stay in sync.

- **Savings and debt payoff as “bills to yourself”**
  - Goals become pseudo‑categories inside the budget.
  - Regular goal contributions are treated alongside rent, EMIs, and utilities.

- **Gentle visual feedback**
  - No hard blocking on overspend.
  - Progress bars and color shifts communicate status (safe → approaching → over).

- **Simple first, extensible later**
  - MVP focuses on **monthly** budgeting with support for **weekly and custom periods** where needed.
  - Data model is period‑flexible (start date + length).

---

## 4. Information Architecture

### 4.1 Entry Points

- **Settings tab**
  - Settings screen: [app/(tabs)/settings.tsx](file:///e:/Importtant%20projects/Moneystack/app/(tabs)/settings.tsx)
  - Item: **“Manage Categories”** → `/categories`

- **Category Management**
  - Screen: [app/categories/index.tsx](file:///e:/Importtant%20projects/Moneystack/app/categories/index.tsx)
  - Tabs: **Income**, **Expenses**
  - Each **expense category** card:
    - Existing: BudgetRule (Need/Want/Exclude), Money Dial, visibility.
    - New: Budget chip and quick state hint (e.g., “Budget: 15,000 • 60% used”).

### 4.2 New Budget Surfaces (MVP)

- **Budget Overview (Settings)**
  - Accessible from:
    - A new item on Settings: “Budget Overview”.
    - Or a pill at the top of the Expense tab in Categories: “View Budget Overview”.
  - Shows:
    - Monthly income baseline.
    - 50/30/20 breakdown (Need/Want/Exclude).
    - Summary of strict caps vs actual spend.
    - Bills, EMIs, and goal contributions.

- **Category Budget Detail Sheet**
  - Deep link from:
    - Budget chip on an expense CategoryCard.
    - Bills list (tap category name).
  - Controls:
    - Category budget mode.
    - Budget amount/percent.
    - Rollover toggle.
    - Bill list for that category.
    - Activity vs budget for the current period.

---

## 5. Data Model (Conceptual)

All budget data is **period‑based** and built on top of existing types:
- Categories: [types/category.ts](file:///e:/Importtant%20projects/Moneystack/types/category.ts)
- Loans: [types/loan.ts](file:///e:/Importtant%20projects/Moneystack/types/loan.ts)
- Assets: [types/asset.ts](file:///e:/Importtant%20projects/Moneystack/types/asset.ts)
- Goals: [Plans/Goals.md](file:///e:/Importtant%20projects/Moneystack/Plans/Goals.md)

### 5.1 BudgetPeriod

Represents a single budgeting window.

- `id: string`
- `userId: string`
- `startDate: number` (timestamp)
- `endDate: number` (timestamp)
- `type: 'monthly' | 'weekly' | 'custom'`
- `displayLabel: string` (e.g., “Feb 2026”, “Week of Feb 3–9”)
- `manualIncomeOverride?: number` (user‑provided income baseline for this period)
- `createdAt: number`
- `updatedAt: number`

### 5.2 BudgetConfig (global settings)

User‑level budget preferences:

- `id: string`
- `userId: string`
- `defaultPeriodType: 'monthly' | 'weekly'`
- `periodStartDay?: number` (1–31; e.g., salary date for monthly periods)
- `needTargetPercent: number` (default 50)
- `wantTargetPercent: number` (default 30)
- `excludeTargetPercent: number` (computed as 100 − need − want)
- `currency: string` (align with existing base currency)
- `createdAt: number`
- `updatedAt: number`

### 5.3 CategoryBudgetSetting

Per‑category budget configuration, independent of a specific period.

- `id: string`
- `userId: string`
- `categoryId: string`
- `mode: 'off' | 'fixed' | 'percent_of_income' | 'bill_based'`
- `fixedAmount?: number` (for `mode = 'fixed'`)
- `percentOfIncome?: number` (for `mode = 'percent_of_income'`)
- `includeBillsInBudget: boolean` (for `bill_based` or mixed modes)
- `rolloverEnabled: boolean` (per‑category)
- `priority: 'normal' | 'problem_category'`
- `createdAt: number`
- `updatedAt: number`

### 5.4 Bill

Explicit, user‑managed fixed obligations plus system‑generated EMI and goal bills.

- `id: string`
- `userId: string`
- `categoryId: string`
- `name: string` (e.g., “Rent”, “Internet”, “Netflix”)
- `amount: number`
- `recurrence: 'monthly' | 'weekly' | 'yearly' | 'custom'`
- `periodAnchorDate: number` (e.g., next due date)
- `isSystemLocked: boolean` (true for EMI and goal bills that sync with engines)
- `linkedLoanId?: string` (for EMIs)
- `linkedGoalId?: string` (for goal contributions)
- `isActive: boolean`
- `createdAt: number`
- `updatedAt: number`

### 5.5 BudgetPeriodSnapshot

Represents realized budget state for a given period.

- `id: string`
- `userId: string`
- `periodId: string`
- `totalIncome: number`
- `totalBudgetedNeeds: number`
- `totalBudgetedWants: number`
- `totalBudgetedExclude: number`
- `totalActualNeeds: number`
- `totalActualWants: number`
- `totalActualExclude: number`
- `createdAt: number`
- `updatedAt: number`

### 5.6 CategoryBudgetPeriodState

Per‑category state within a BudgetPeriod.

- `id: string`
- `periodId: string`
- `categoryId: string`
- `budgetedAmount: number` (including bills, depending on mode)
- `rolledOverAmount: number` (from previous period, if enabled)
- `effectiveBudget: number` (`budgetedAmount + rolledOverAmount`)
- `status: 'under' | 'approaching' | 'over'`
- `suggestedChangeNextPeriod?: number` (e.g., “Reduce by 2,000 next month”)

Note:
- Actual spend for a category and period is **not stored** on this entity. It is always computed on demand from the canonical transaction table when building summaries or UI.

### 5.7 BudgetSuggestionCandidate (bill detection)

Light recurring detection, not authoritative.

- `id: string`
- `userId: string`
- `categoryId: string`
- `sampleTransactionId: string`
- `suggestedName: string`
- `suggestedAmount: number`
- `confidence: number` (0–1)
- `status: 'pending' | 'accepted' | 'rejected'`

---

## 6. Calculations & Logic

### 6.1 Period Creation

- On first run:
  - Create a BudgetPeriod for the **current month**, using `BudgetConfig.defaultPeriodType` and `periodStartDay`.
- On subsequent runs:
  - If today is outside the active period, auto‑create the next period.

### 6.2 Income Baseline

- **Step 1: Check for manual override**
  - If `BudgetPeriod.manualIncomeOverride` is set, treat this as the income baseline for that period.

- **Step 2: Handle new or low‑history users**
  - If there is **insufficient history** (for example, less than one full period of income transactions):
    - Prompt user during setup to enter an expected monthly/weekly income.
    - Store that value as `manualIncomeOverride` for the current BudgetPeriod.
    - Optionally suggest a value based on the last 30 days of income transactions, scaled to the chosen period, but never require it.

- **Step 3: Established users with enough history**
  - When there is at least one full period of income data:
    - Compute a **recent rolling average income**:
      - Sum income transactions (Income categories) over the last N periods (e.g., 3–6).
      - Divide by N and smooth out obvious spikes.
    - Use this computed value as the default baseline for new periods, while still allowing the user to set `manualIncomeOverride` if they want.

- Budget Overview always lets the user see and adjust the effective income baseline for the active period, without changing historical periods.

### 6.3 50/30/20 Targets

Using `Category.budgetRule`:

- Needs:
  - All expense categories with `budgetRule = 'need'`.
- Wants:
  - All expense categories with `budgetRule = 'want'`.
- Exclude:
  - `budgetRule = 'exclude'` (ignored for targets, tracked for info).

Targets per period:
- `needTargetAmount = income * needTargetPercent / 100`
- `wantTargetAmount = income * wantTargetPercent / 100`
- `excludeTargetAmount = income * excludeTargetPercent / 100`

Actuals:
- Aggregate **actualSpent** by category from posted transactions in the period.

### 6.4 Category Budgets

For each expense category:

- If `mode = 'off'`:
  - No strict cap. Category participates only in 50/30/20.

- If `mode = 'fixed'`:
  - `budgetedAmount = fixedAmount`

- If `mode = 'percent_of_income'`:
  - `budgetedAmount = incomeBaseline * percentOfIncome / 100`

- If `mode = 'bill_based'`:
  - `budgetedAmount = sum(active bills for this category in the period)`
  - Optional extra buffer if `fixedAmount` is set as a cushion.

- Rollover:
  - If `rolloverEnabled`:
    - `effectiveBudget = budgetedAmount + rolledOverAmountFromPreviousPeriod`
  - Else:
    - `effectiveBudget = budgetedAmount`

- Actuals:
  - On read, compute **actual spend** for the category and period from transactions (no cached field).
  - Use this computed value in all UI and summaries.

Status thresholds (based on computed actuals):
- `under`: `computedActualSpent < 0.8 * effectiveBudget`
- `approaching`: `0.8 * effectiveBudget ≤ computedActualSpent ≤ effectiveBudget`
- `over`: `computedActualSpent > effectiveBudget`

### 6.5 Bills & Payment Matching

- For each Bill in the current period:
  - Find transactions in the same category within a configurable window of `periodAnchorDate`.
  - If a matching transaction of similar amount exists:
    - Mark bill as **paid**, store `paidTransactionId`.
  - If not, bill remains **upcoming** or **overdue**.

### 6.6 Loan EMI Integration

- For each **active loan**:
  - Use loan engine to get the **current EMI** and **due day**.
  - Auto‑create a Bill:
    - `isSystemLocked = true`
    - `linkedLoanId = loan.id`
    - `categoryId = <Debt Repayment Need category>`
  - If EMI changes in loan engine:
    - Update the corresponding Bill amount and anchor date.

### 6.7 Goal Contribution Integration

- For each **active goal** with a target date:
  - Use Goals engine to compute `requiredMonthly` contribution.
  - Create or update a Bill:
    - `isSystemLocked = true`
    - `linkedGoalId = goal.id`
    - Category:
      - For savings goals: a “Savings” Need or Want category (configurable).
      - For debt payoff goals: same Debt Repayment category as EMIs.

---

## 7. Key UX Flows

### 7.1 First‑Time Budget Setup

1. User opens **Settings → Manage Categories**.
2. A top banner in the Expense tab invites: “Set up your Budget”.
3. Tap opens a **Budget Setup Sheet**:
   - Step 1: Confirm monthly income baseline.
   - Step 2: Preview 50/30/20 guidance using existing Need/Want/Exclude rules.
   - Step 3: Choose strict caps for a few **problem categories** (pre‑suggested from high‑spend Wants).
   - Step 4: Optionally add key Bills (rent, utilities, subscriptions).
4. Save creates:
   - `BudgetConfig`
   - Current `BudgetPeriod`
   - Initial `CategoryBudgetSetting` records for selected categories.

### 7.2 Adjusting Category Budgets

1. User scrolls the Expense tab in Categories.
2. CategoryCard shows a budget chip (if mode ≠ off).
3. Tapping the chip opens the **Category Budget Detail Sheet**:
   - Change mode (off/fixed/percent/bill‑based).
   - Edit amount/percent.
   - Toggle rollover.
   - Inspect bill list and recent spend vs budget.
4. Changes immediately update the current and future `CategoryBudgetPeriodState`.

### 7.3 Managing Bills

1. In Category Budget Detail, user taps “Bills”.
2. Sees:
   - Existing Bills for that category (including locked EMI/goal bills).
   - Suggestions (“Looks like a recurring PKR 1,999 charge. Add as bill?”).
3. Can:
   - Add a new Bill manually (name, amount, recurrence, due day).
   - Accept or reject suggestions (creating Bill or marking suggestion rejected).
   - For EMI or goal bills:
     - View but not change `amount` or `linkedLoanId/linkedGoalId` (locked).

### 7.4 Budget Overview (Settings)

1. User opens **Budget Overview** from Settings or Expense tab banner.
2. Sees:
   - Period selector (current month/week).
   - Income baseline and 50/30/20 bar.
   - Tiles:
     - Needs: budget vs actual, top over/under categories.
     - Wants: emphasis on problem categories and rollover progress.
     - Bills: total obligations (rent, EMIs, goals, utilities).
3. For each tile, user can drill down to relevant Category or Bill list.

---

## 8. Visual Language & Feedback

- **Progress bars**
  - Color progression:
    - Under: calm primary/neutral color.
    - Approaching: warm accent.
    - Over: stronger but not alarming (avoid harsh red for beginners).

- **Copy tone**
  - Use:
    - “You’ve spent PKR 12,000 of your 15,000 Dining Out budget.”
    - “You’re slightly over. Reduce by PKR 2,000 next period to get back on track.”
  - Avoid:
    - “You failed” or “You broke your budget”.

- **Gamified rollover for Wants**
  - When a Want category with rollover ends the period under budget:
    - Show a micro‑celebration:
      - “Nice! You saved PKR 3,000 in Dining Out. It’s available next month.”

---

## 9. Edge Cases & Rules

- **No transactions yet**
  - Budget Overview shows educational empty state and encourages adding first transactions.

- **Irregular income**
  - Income baseline uses a rolling average.
  - User can override for current period without changing historical averages.

- **Bill amount changes**
  - When user edits a Bill:
    - Future periods use the new amount.
    - Current period can optionally recalculate budget.

- **Deleted categories**
  - When category is deleted or hidden:
    - Related CategoryBudgetSetting and Bills are soft‑archived but kept for history.

- **Multi‑currency (future)**
  - Budget operates in the single base currency policy defined in Asset/Loan plans.

---

## 10. MVP Scope & Acceptance Criteria

### 10.1 In Scope (MVP)

- BudgetConfig:
  - Monthly and weekly period support with configurable start day.
- Category budgets:
  - Modes: off, fixed, percent_of_income, bill_based.
  - Per‑category rollover flag.
- Bills:
  - Manual creation and listing per category.
  - Loan EMI Bills auto‑created and locked.
  - Goal contribution Bills auto‑created and locked.
- Budget Overview:
  - Single BudgetPeriod at a time (current month or week).
  - 50/30/20 summary and Needs/Wants tiles.
  - List of fixed obligations (Bills, EMIs, goal contributions).
- Category Budget Detail:
  - Edit mode, amounts, rollover.
  - View actual spend vs budget for current period.

### 10.2 Out of Scope (Later Phases)

- Auto‑adjusting future budgets based on overspend/underspend heuristics.
- Cross‑device sync conflict resolution for budget objects (follows existing sync rules later).
- Rich charts (historical budget trends) beyond simple bars for current period.
- Multi‑currency budgeting.

### 10.3 Acceptance Criteria

- User can:
  - Complete first‑time budget setup in under 2 minutes.
  - Set at least one strict cap on a problem category.
  - Add at least one Bill and see it reflected in total obligations.
  - See loan EMIs appear automatically as locked Bills in the budget.
  - See at least one goal contribution appear as a Bill to themselves.
  - Open Budget Overview and understand:
    - Whether they are under/approaching/over in Needs and Wants.
    - Which categories are driving overspend.
  - Open Category Budget Detail to see:
    - Budget mode and amount.
    - Rollover status.
    - Actual spend vs budget this period.

---

## 11. Future Enhancements

- Stronger “envelope” capabilities:
  - Move available rollover from one category to another.
  - Global envelope view of all flexible funds.

- Smarter bill detection:
  - Pattern‑based recurring detection across merchants and amounts.
  - Confidence‑based suggestions with clear explanations.

- Integrated “What can I safely spend today?” view:
  - Per‑day safe spending suggestions based on remaining budgets and days left.

- Deeper goal and asset insights:
  - Show how consistent budgeting accelerates goal completion and net worth growth.
