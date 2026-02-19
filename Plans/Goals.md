# Goals System Plan (MoneyStack)

> Unified goal engine powering Savings and Debt Payoff, designed as an automated, low‑friction planner that reuses MoneyStack’s offline‑first, event‑based architecture. Feels like a serious financial coach, not a toy; setup is as simple as naming a goal and picking a target.

---

## 1. Product Goal

Build a **Goals system** that:
- Helps users **hit concrete financial milestones** (Save for X, Pay off Y).
- Feels like a **highly capable, automated planner** rather than a manual tracker.
- Minimizes friction and **avoids double entry** by deriving progress from:
  - **Virtual envelope allocations** on liquid accounts (Savings Goals).
  - **Loan remaining balances** (Debt Payoff Goals).
- Integrates tightly with existing **Accounts, Loans, Assets, and Net Worth**.
- Lays groundwork for future **multi‑currency** and **Net Worth goals**.

The system should answer, in plain language:
- “What should I do **this month** to stay on track for my goals?”
- “How far am I from my laptop / vacation / debt‑free milestone?”
- “Am I ahead or behind on my current plan?”

---

## 2. Core UX Principles

- **Planner, not a toy**
  - UI tone and visuals feel serious, trustworthy, and calm.
  - Numbers always reconcile to account balances and loan schedules.

- **Automation first**
  - Progress is derived from **existing data**:
    - Savings → allocated slices of liquid account balances.
    - Debt payoff → loan engine’s `remainingBalance`.
  - Manual progress sliders are avoided; users never feel they are updating things twice.

- **Frictionless setup**
  - Default flow asks for only:
    - Goal Name
    - Target Amount
    - (Optional but encouraged) Target Date
    - Funding Source (account or loan)
  - Everything else (pacing, next actions, status) is derived.

- **Clear pacing**
  - Time‑bound goals always show:
    - Required **monthly pace** to succeed.
    - “Ahead / On Track / Behind” as a simple badge.
  - A **Pacing Chart** visualizes where the user should be vs where they are.

- **Virtual envelopes, not extra accounts**
  - Users can mentally subdivide a single savings account across many goals.
  - Allocations do not move real money; they change *how the balance is labelled*.

- **Positive, corrective framing**
  - Never blame (“You failed your goal”).
  - Use supportive language:
    - “You’re slightly behind. Add ₨5,000 this week to catch up.”
    - “You’re 2 months ahead of schedule.”

- **Offline‑first & explainable**
  - All goal data lives in the encrypted SQLite DB.
  - Progress is computed from event data so it can always be reconstructed.
  - Inline helper text explains how each number is obtained.

---

## 3. Personas & Primary Jobs (Goal‑Specific)

- **Milestone Saver**
  - Wants to save for concrete things: laptop, phone, vacation, wedding.
  - Job: “Tell me how much I should put aside each month, and show me if I’m on track.”

- **Debt Finisher**
  - Has one or more loans already tracked in MoneyStack.
  - Job: “Help me clear this loan by a specific date, and show my payoff progress.”

- **Security Seeker**
  - Wants an emergency fund (and similar cushions) but doesn’t obsess over dates.
  - Job: “Show me that my emergency buffer is full and protected, even as I use the account for other things.”

Secondary (future) personas:
- **Net Worth Milestoner** – wants targets like “Reach ₨5M net worth”.
- **Habit Builder** – wants money‑related habit goals (e.g., daily logging, spending caps).

---

## 4. Goal Types & Mental Model

Under the hood there is a **unified Goal model**, but the UX exposes **distinct templates**.

### 4.1 Goal Types (MVP)

- **Savings Goal**
  - Example: “New Laptop”, “Vacation”, “Emergency Fund”.
  - **Funding source**: one liquid Account (initially; multi‑account later).
  - **Source of truth**: the **allocated portion** of that account’s balance.
  - **Completion**: funded amount ≥ target amount.
  - After completion, user chooses:
    - **Archive** – lock in the achievement and free allocations.
    - **Spend** – free the allocation and optionally log a “spend from goal” note.

- **Debt Payoff Goal**
  - Example: “Clear Car Loan”, “Credit Card Zero”.
  - **Funding source**: one existing Loan in the system.
  - **Source of truth**: loan engine’s **`remainingBalance`**.
  - **Completion**: `remainingBalance` == 0.
  - Pacing works by comparing projected payoff vs target date.

### 4.2 Future Goal Types (Not in MVP)

- **Net Worth Goal**
  - Target net worth at a certain date.
  - Ties into Assets + Loans + Accounts.

- **Money Habit Goal**
  - Examples:
    - “Log expenses every day for 30 days.”
    - “Limit eating out to ₨X per month.”
  - Driven by events and tags in the transaction system.

---

## 5. Information Architecture

Integrated into existing **Accounts screen** under the **Goals tab**.

### 5.1 Accounts Screen Tabs

- **Tabs** (already present in `account.tsx`):
  - Accounts
  - Loan
  - Asset
  - **Goals** ← this system lives here

### 5.2 Goals Overview Screen (Goals Tab)

Layout for the Goals tab:

1. **Next Action Strip (Top Banner)**
   - Single, high‑impact sentence:
     - Example: “Save ₨15,000 across 2 goals this month to stay on track.”
   - Includes:
     - Total recommended contribution for the current month.
     - Simple breakdown on tap:
       - “₨10,000 for Laptop, ₨5,000 for Vacation.”

2. **Active Goals List**
   - Section headers (optional) by type:
     - Savings Goals
     - Debt Payoff Goals
   - Each goal rendered as a **Goal Card** (see below).

3. **Empty State**
   - When no goals exist:
     - Icon + copy:
       - “Turn your money into missions. Create your first goal to get a plan.”
     - Primary CTA: “Create a Goal” → Add Goal flow.

4. **Completed / Archived Goals**
   - Collapsible section:
     - “Completed Goals” with small list for motivation and history.
   - Initially optional; MVP may just hide archived goals or show a simple list.

### 5.3 Goal Card

Each card shows:
- **Title** – the goal name.
- **Progress bar**
  - Percentage = fundedAmount / targetAmount.
- **Key numbers**
  - Funded vs target: “₨60,000 / ₨100,000”.
  - For debt: “₨120,000 remaining”.
- **Status badge**
  - One of:
    - **Ahead**
    - **On Track**
    - **Behind**
  - Derived from pacing vs ideal progress to date.
- **Timeline hint**
  - “4 months left” or “No target date”.
- **Source pill**
  - Savings: “HBL Savings (virtual envelope)”.
  - Debt: “Car Loan”.

Tap → opens **Goal Detail Sheet**.

### 5.4 Goal Detail Screen

Key sections:
- **Header**
  - Goal name, type, and status badge.
  - Quick summary:
    - Savings: “₨60,000 of ₨100,000 saved (60%).”
    - Debt: “₨120,000 remaining, projected payoff in 10 months.”

- **Pacing Chart (Hero)**
  - Simple line chart:
    - **Ideal line**: straight line from 0 to targetAmount over the goal’s date range.
    - **Actual line**: cumulative funded amount over time.
  - Visual states:
    - Actual above ideal → Ahead.
    - Close to ideal → On Track.
    - Below ideal by threshold → Behind.

- **Next Action Panel**
  - Savings example:
    - “To stay on track: save ₨10,000 this month (₨5,000 remaining).”
  - Debt example:
    - “To clear this loan by Jun 2027: pay ₨3,000 extra per month.”
  - Includes quick suggestion:
    - “Adjust target date” or “Increase contribution”.

- **Funding Source Section**
  - Shows linked account or loan.
  - For Savings:
    - Current account balance.
    - Allocated amount.
    - Unallocated amount.
  - For Debt:
    - Remaining balance.
    - EMI / scheduled payment (from loan engine).

- **History / Activity**
  - Simple list of changes that affect progress:
    - Allocation changes (for savings).
    - Major loan payments (for debt).
  - No manual progress entries; derived from actual data.

- **Actions**
  - Edit goal (name, target amount, target date).
  - For Savings:
    - “Adjust allocation” (e.g., change how much of the account is dedicated to this goal).
    - “Archive goal” or “Mark as spent”.
  - For Debt:
    - “Adjust target date”.
    - Shortcut to loan detail / log payment flow.

### 5.5 Add Goal Flow (Sheet)

Progressive disclosure, three conceptual steps.

1. **Step 1 – Choose Type**
   - Buttons:
     - “Save for something”
     - “Pay off debt”
   - Short helper text under each.

2. **Step 2 – Core Details**
   - **Fields (common)**
     - Goal Name (required).
     - Target Amount (required).
     - Target Date (optional but visually encouraged).
   - **Funding Source**
     - Savings:
       - Dropdown of eligible liquid accounts.
       - Only one account in MVP (multi‑account later).
     - Debt:
       - Dropdown of existing Loans.

3. **Step 3 – Advanced (Hidden by default)**
   - Only visible when user taps “More options”.
   - Potential options:
     - Custom pacing rules (monthly vs weekly focus).
     - For Savings: allow specifying minimum emergency buffer or priorities if multiple goals share one account.
   - MVP can ship with minimal options here; main purpose is future extensibility.

---

## 6. Data Model (Conceptual)

### 6.1 Goal

Canonical goal object (conceptual; actual TypeScript will live in `types/goal.ts`):

- `id: string`
- `type: 'savings' | 'debt'` (future: `'netWorth' | 'habit'`)
- `name: string`
- `targetAmount: number`
- `targetDate?: number` (timestamp; optional)
- `currency: string` (ISO 4217; MVP aligns with base currency, but stored per goal for future multi‑currency)
- `fundingSourceType: 'account' | 'loan'`
- `fundingSourceId: string` (references Account or Loan)
- `status: 'active' | 'completed' | 'archived' | 'cancelled'`
- `createdAt: number`
- `updatedAt: number`

Derived / cached fields (computed by service, not manually edited):
- `fundedAmount: number`     // Savings: from allocations; Debt: inferred from principal vs remainingBalance.
- `progressPercent: number`  // fundedAmount / targetAmount, clamped to [0, 1].
- `pacingStatus: 'ahead' | 'on_track' | 'behind'` (based on Section 7).

### 6.2 Savings Allocation (Virtual Envelopes)

To support virtual envelopes inside a single account:

- `GoalAllocation`
  - `id: string`
  - `goalId: string`          // Must reference a Savings Goal.
  - `accountId: string`       // Funding source account.
  - `allocatedAmount: number` // How much of this account is reserved for this goal.
  - `createdAt: number`
  - `updatedAt: number`

Rules:
- For a given `accountId`, track:
  - `totalAllocated = sum(allocatedAmount across all active goals for this account)`.
  - If `totalAllocated > currentAccountBalance`, the account enters an **Allocation Deficit** state.
    - UI surfaces this gently and recommends rebalancing allocations.
- When account balance changes (due to transactions), stored allocations remain as **intent**, but the **effective allocation** for each goal is recomputed at runtime.
  - MVP effective allocation (per goal):
    - `effectiveAllocatedForGoal = min(allocatedAmountForGoal, currentAccountBalanceForAccount)`.

Funded amount for a Savings Goal:
- `fundedAmount = min(targetAmount, effectiveAllocatedForGoal)` (prevents “phantom” money when the account balance drops).

### 6.3 Debt Payoff View

Debt goals reuse the loan engine’s data:

- `fundedAmount` conceptually represents **principal paid towards the payoff goal**:
  - Simplest approach: `fundedAmount = originalPrincipal - remainingBalance`.
  - Alternatively, track “extra principal paid relative to minimum schedule” for advanced metrics (future).

For the Goal model, we simplify:
- `fundedAmount` = `max(0, targetAmount - remainingBalance)` where:
  - The `max(0, …)` floor prevents negative progress when interest, fees, or missed payments temporarily push `remainingBalance` above `targetAmount`.
  - `targetAmount` defaults to original principal for a “clear to zero” goal.
  - For custom debt goals (e.g., “Pay down ₨200,000 of this loan”), `targetAmount` can be smaller than principal.

Source of truth:
- `remainingBalance` is computed by the loan engine; goal never stores its own balance.

---

## 7. Pacing & Status Logic

### 7.1 Pacing Calculations (Savings)

If a Savings Goal has a `targetDate`:
- Let:
  - `T` = targetAmount
  - `F` = fundedAmount
  - `startDate` = goal creation date
  - `targetDate` = user‑specified date
  - `today` = current date
  - `totalMonths` = months between `startDate` and `targetDate` (minimum 1)
  - `elapsedMonths` = months between `startDate` and `today` (clamped between 0 and totalMonths)
- Then:
  - **Ideal funded by now**: `idealF = (elapsedMonths / totalMonths) * T`
  - **Status**:
    - Ahead: `F >= idealF * 1.05`
    - On Track: `idealF * 0.9 <= F < idealF * 1.05`
    - Behind: `F < idealF * 0.9`
  - **Required monthly pace**:
    - `remainingAmount = max(0, T - F)`
    - `remainingMonths = max(1, months between today and targetDate)`
    - `requiredMonthly = remainingAmount / remainingMonths`

If no `targetDate`:
- Status: always “On Track”.
- Pace: goal shows percent filled and may suggest a soft monthly amount based on recent allocation changes, but no strict schedule.

### 7.2 Pacing Calculations (Debt)

For a Debt Payoff Goal:
- Use loan engine for **baseline payoff** without extra payments.
- The goal’s `targetDate` represents user’s desired payoff deadline.

At any point:
- **Projected payoff date** = computed from current schedule (loan service).
- Compare `projectedPayoffDate` to goal’s `targetDate`:
  - Ahead: projected date earlier by > 1 month.
  - On Track: within ±1 month.
  - Behind: projected date later by > 1 month.

To recommend extra monthly payment:
- Compute payment needed to hit `targetDate` (approximation from loan calculators).
- **Required extra** = `requiredPayment - currentEMI`, floored at 0.

### 7.3 Next Action Strip Logic

For the active month:
- For each goal with a target date:
  - Compute **required contribution for this month**:
    - `requiredThisMonth = requiredMonthly` minus what has effectively been added this month.
  - For Savings, this is expressed as “increase allocation by ₨X”.
  - For Debt, as “add ₨X extra to your payment”.
- Aggregate across goals:
  - `totalRequired = sum(requiredThisMonth across all goals with positive requiredThisMonth)`.
- Display:
  - “Save ₨{totalRequired} across {n} goals this month to stay on track.”

---

## 8. Nudges, Framing, and Win Moments

### 8.1 Nudges (MVP)

- **Intensity**: moderate and **in‑app only** (no push notifications in MVP).
- Surfaced through:
  - Next Action strip.
  - Status badges on cards (“Behind” with corrective suggestions).
  - Lightweight inline messages on Goal Detail (“Add ₨5,000 this week to catch up”).

### 8.2 Framing

- Always positive or corrective:
  - “You’re slightly behind. Add ₨5,000 this week to catch up, or push your target date back by a month.”
  - “You’re ahead of schedule by 2 months.”
- Never punitive:
  - Avoid “You missed your goal”, “You failed”, or red error messaging.

### 8.3 Win Moments

- **50% funded**
  - Subtle confetti or celebratory animation.
  - Haptic pop (where supported).

- **100% funded (Savings)**
  - Stronger celebration.
  - Prompt:
    - “Goal complete! Archive or mark as spent?”

- **Debt cleared**
  - Celebration and acknowledgement of total interest saved (from loan engine).
  - Suggest next step:
    - “Redirect this freed payment to another goal?”

---

## 9. Multi‑Currency Considerations (Future)

Align with Asset & Net Worth policy:

- **MVP**:
  - Operates effectively in a **single base currency** (e.g., PKR), consistent with net worth and loan systems.
  - Each goal stores a `currency` code that must match its funding source (account or loan).

- **Future**:
  - When accounts/loans support multiple currencies:
    - Goals remain denominated in the **funding source currency**.
    - Net worth / portfolio views can convert goal progress to the base currency using FX tables (similar to future asset plans).

---

## 10. MVP Scope & Acceptance Criteria

### 10.1 In Scope (MVP)

- Goal types:
  - Savings Goals linked to a single liquid Account.
  - Debt Payoff Goals linked to a single Loan.
- Features:
  - Create, edit, archive goals (Savings and Debt).
  - Next Action strip on Goals tab.
  - Goal cards with progress bar, amounts, status badge.
  - Goal detail screen with Pacing Chart and Next Action panel.
  - Virtual envelope allocations within a single account per Savings Goal.
  - Automatic progress and pacing calculations; no manual progress sliders.
  - In‑app nudges with positive framing.
  - Win moments at 50% and 100% completion (Savings) and debt cleared.

### 10.2 Out of Scope (Later Phases)

- Multi‑account funding for a single goal.
- Net Worth Goals and money habit goals.
- Push notifications.
- Advanced debt analytics (detailed comparison of strategies inside Goals).
- Automatic rebalancing of allocations when account balances change.

### 10.3 Acceptance Criteria

- User can:
  - Create a **Savings Goal** with:
    - Name, target amount, optional target date, linked account.
  - Create a **Debt Payoff Goal** with:
    - Name, optional target date, linked loan (target amount inferred by default).
  - View a **Goals overview** with:
    - Next Action strip.
    - List of active goals with progress, amount, status badge.
  - Open a **Goal detail** view that:
    - Shows Pacing Chart and status.
    - Shows clear Next Action in amount terms.
  - Archive or mark a **Savings Goal** as spent when complete.

- System:
  - Stores all goal and allocation data in encrypted SQLite, using the established offline‑first pattern.
  - Derives progress from account allocations (Savings) and loan balances (Debt).
  - Computes pacing and status consistently and updates them on data changes.

- UX:
  - Setup requires **no more than one screen of core fields** for both goal types.
  - Users never need to manually adjust progress bars; all progress is derived.
  - Copy maintains positive, coaching‑style tone.

This plan becomes the north star for implementing the Goals feature end‑to‑end, aligned with existing Transaction, Loan, and Asset systems.
