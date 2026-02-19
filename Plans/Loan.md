# Loan System Plan (Moneystack)

## Product Goal
Build a fully managed loan tracker that makes debt easy to understand, effortless to keep updated, and motivating to pay off faster. The system should:
- Minimize user input (frictionless entry) while staying accurate
- Provide a clear monthly action plan (“what to pay next”)
- Turn optimization concepts (finance books) into simple, guided UI decisions
- Show outcomes instantly (interactive what-if)
- Work for single loans and multi-loan portfolios

## Core UX Principles
- Frictionless entry: ask only what’s necessary; derive everything else.
- Progressive disclosure: show basics first; reveal advanced levers when useful.
- One “source of truth”: the schedule and balances always reconcile to the same model.
- Explainable insights: every recommendation shows “why” in plain language.
- Action-first: always present a “next payment” plan, not just charts.
- Trust and clarity: avoid finance jargon unless it’s explained inline.

## Personas + Primary Jobs
- New borrower: “I just want the EMI and due date tracked.”
- Overwhelmed multi-loan user: “Tell me what to do this month.”
- Optimizer: “Show the best strategy and let me simulate extra payments.”
- Occasional updater: “I missed/changed a payment—adjust everything automatically.”

## Information Architecture (High-Level)
- Loans
  - Overview (portfolio)
  - Loan details (single)
  - Add/Edit loan
  - Payments (history + upcoming)
  - Insights (savings, payoff plan)
  - What-if simulator

## Data Model (Conceptual)
### Loan
- Name (e.g., “Car Loan”, “Student Loan”)
- Principal (starting balance)
- Interest rate (APR) + compounding convention
- Term (months/years)
- Start date
- Payment frequency (monthly default)
- EMI (derived) OR payment amount if the user chooses “I already know my payment”
- Loan type (optional): personal, mortgage, credit card, BNPL, etc.
- Lender (optional)
- Due day (optional) + grace period
- Fees (optional): origination, processing, late fee rules
- Interest method:
  - Amortizing (standard EMI)
  - Revolving (credit card-like, optional later phase)

### Payment
- Date
- Amount
- Allocation (derived or user-confirmed): principal vs interest vs fees
- Notes/tags
- Source (manual, bank import, recurring)

### Strategy Plan (Portfolio-Level)
- Strategy mode: Snowball / Avalanche / Custom
- Extra payment budget (monthly or yearly)
- Rules: avoid prepayment penalty, keep emergency buffer, etc.

## Calculations (Behavioral Requirements)
### EMI Calculation (Amortizing Loan)
- Input minimum: Principal, Rate (APR), Term
- Derived:
  - Monthly rate = APR / 12 (configurable for edge cases)
  - EMI = P * r * (1+r)^n / ((1+r)^n - 1)
  - Total paid, total interest, payoff date
- Edge handling:
  - 0% APR: EMI = principal / months
  - Rounding: show currency-rounded EMI but keep internal precision stable

### Amortization Schedule
- Generate month-by-month breakdown:
  - Beginning balance
  - Interest accrued
  - Principal paid
  - Ending balance
- Support actual payments:
  - If a payment differs from EMI, recalculate remaining schedule forward
  - If user misses a payment: mark as missed; adjust payoff and interest

### Extra Payments
- Extra monthly payment
- Extra yearly payment (choose month or “on bonus month”)
- One-time extra payment (date + amount)
- Show:
  - New payoff date
  - Total interest saved
  - Total time saved

## Feature Set (Phased, but designed as one coherent system)
### Phase 1: Best-in-class MVP
- Add loan with frictionless entry (Principal, Rate, Term)
- Auto-calc EMI and schedule
- Portfolio overview with combined debt + next due payments
- Loan detail with schedule, interest vs principal visuals
- Payment logging (manual)
- What-if simulator (extra monthly/yearly + instant results)
- Strategy toggle (Snowball vs Avalanche) for multi-loan payoff plan

### Phase 2: “Managed” Experience
- Smart reminders (due soon, overdue, “target loan” this month)
- Payment calendar timeline (next 30/60/90 days)
- Goal system:
  - “Be debt-free by X date”
  - “Save X in interest”
  - “Pay extra Y monthly”
- Insights:
  - “Interest leak” (how much interest this month)
  - “High APR warning”
  - “Refinance worth-it estimator” (simple break-even)

### Phase 3: Power Features (Optional)
- Bank import + reconciliation
- Revolving debt support (credit cards)
- Variable interest rate loans
- Prepayment penalty rules
- Tax/offset features (region-specific, optional)

## UI/UX Design Plan
### Global Navigation
- Loans tab (or “Debt” tab)
- Inside: Overview | Calendar | Simulator | Insights

### 1) Frictionless Entry (Add Loan Flow)
Goal: add a loan in under 30 seconds.

**Step 1: Minimal fields**
- Principal (currency input)
- Interest rate (APR %)
- Term (months/years toggle)

**Instantly show (live preview)**
- Estimated EMI
- Payoff date
- Total interest (lifetime)

**Step 2: Optional details (collapsed by default)**
- Start date (defaults to today)
- Due day (defaults to a reasonable day based on start date)
- Lender/name
- Fees and penalties (advanced)
- “I already know my monthly payment” (switch):
  - If enabled, user enters payment amount and term becomes derived/estimated

**UX patterns**
- Inline microcopy: “We’ll calculate your EMI automatically.”
- Avoid redundant inputs: never ask EMI if term+rate+principal already exists (unless user explicitly chooses the payment override mode).

### 2) Portfolio Overview (Unified Payoff Visuals)
Goal: one screen answers “Where do I stand and what should I do next?”

**Top summary**
- Total remaining debt
- Total monthly EMI (sum)
- Next due amount + due date (nearest loan)
- Interest this month (estimated)

**Primary visualization: Unified payoff**
- Single stacked bar chart:
  - Total balance decreasing over time
  - Color-coded: principal paid vs interest paid
- A “Today” marker and projected payoff date

**Loan list (cards)**
Each card:
- Balance remaining
- APR badge
- Next due date
- EMI
- Progress bar (paid vs remaining)
- “Target” badge when strategy is active

### 3) Strategy Toggle (Snowball vs Avalanche)
Goal: make finance book strategies feel effortless.

**UI control**
- A simple toggle:
  - Snowball: smallest balance first
  - Avalanche: highest interest first
- Tooltip: “Snowball gives faster wins; Avalanche saves more money.”

**Output**
- “This month’s plan”
  - Minimum payments for all loans (auto-generated)
  - Extra payment applied to one “Target loan”
- Clear “why this loan” explanation:
  - Snowball: “smallest balance → quickest close”
  - Avalanche: “highest APR → maximum interest savings”

**Behavior**
- Always keep minimum payments on all loans (unless user chooses a custom mode).
- Extra payment budget is applied to the target loan.

### 4) Loan Details Screen
Goal: deep clarity without overwhelming the user.

**Header**
- Loan name, balance, APR, EMI
- Payoff date and “interest remaining” estimate

**Tabs/sections**
- Timeline: upcoming payments + due day + reminders
- Breakdown chart: principal vs interest over time (single loan)
- Amortization table (collapsed by default; searchable)
- What-if (shortcut to simulator pre-filled)

**Quick actions**
- Log payment
- Add one-time extra payment
- Change terms (refinance/edit) with impact preview

### 5) The “What-If” Simulator (Interactive by Default)
Goal: replace static projections with interactivity.

**Controls**
- Extra payment type:
  - Monthly extra slider
  - Yearly extra input (choose month)
  - One-time extra (amount + date)
- Scope:
  - Single loan or entire portfolio strategy plan

**Real-time outputs**
- Payoff date (before vs after)
- Total interest saved
- Time saved
- New monthly burden (if they increase EMI)

**Visuals**
- Chart morphing in place:
  - The payoff curve shifts left
  - The stacked principal/interest bars update live

**UX safety**
- Provide “Reset” and “Save this plan” actions
- Save creates a “Strategy Plan” setting, not a destructive change to history

### 6) Payments & Calendar
Goal: help users execute, not just track.

- Calendar view (month/agenda)
- Upcoming payments list
- Overdue handling:
  - Gentle warning + “Mark as paid” + “Reschedule” options
- Payment logging:
  - Default allocation auto-calculated
  - Allow editing allocation only in advanced mode

### 7) Notifications & Nudges
Goal: timely, minimal, and useful.

- Due soon (e.g., 3 days prior)
- Due today
- Overdue
- Monthly “Target loan” reminder (strategy)
- Motivation nudges:
  - “You could be debt-free X months earlier with +$Y/month”
  - “You saved $X interest so far”

## Key Screens (Deliverables for UI/UX)
- Loans Overview (portfolio summary + unified chart + target loan)
- Add Loan (frictionless + optional advanced)
- Loan Details (charts + schedule + quick actions)
- Simulator (portfolio and per-loan)
- Payments/Calendar (upcoming + history)
- Strategy Plan (toggle + extra budget + target loan rationale)

## Critical Edge Cases (Must Handle Gracefully)
- Zero interest loans
- Very high APR + small terms
- Changing interest rates (future phase; design for it now)
- Extra payments that exceed remaining balance
- Rounding drift across months
- Missed/partial payments
- Different payment frequencies (monthly default, quarterly optional later)
- Multiple currencies (if app supports it; otherwise lock to one)

## Trust, Transparency, and Education (In-Product)
- “How we calculate EMI” link on add flow and loan detail
- Explanation drawers:
  - “What is APR?”
  - “Snowball vs Avalanche”
  - “Principal vs Interest”
- Always show:
  - Assumptions (compounding, payment frequency, rounding)
  - Last updated timestamp (based on last payment entry)

## Accessibility + UX Quality Bar
- All charts have numeric summaries (screen-reader-friendly)
- Large-tap targets, clear contrast, avoid color-only signals
- Fast performance: simulator updates should feel instant
- Empty states that educate:
  - “Add your first loan to see payoff projections”

## Success Metrics (Product)
- Time to add first loan
- % users who log at least one payment
- % users who use simulator
- % users who enable strategy plan
- Retention improvements around due-date reminders

## MVP Acceptance Criteria (Definition of Done)
- User can add a loan with only Principal, Rate, Term
- EMI, payoff date, and schedule are computed automatically and consistently
- User can track multiple loans and see unified payoff visuals
- User can toggle Snowball/Avalanche and see a target loan with a monthly plan
- User can simulate extra monthly/yearly payments and instantly see interest/time saved
