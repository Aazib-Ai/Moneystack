# Loan Feature — Walkthrough

## What Was Built

A comprehensive loan tracking system integrated into MoneyStack's "Loan" tab, with offline-first architecture matching the existing accounts/transactions pattern.

## Architecture

```mermaid
graph TD
    A[Account Page - Loan Tab] --> B[LoanOverview]
    B --> C[EmptyLoanState]
    B --> D[LoanCard]
    B --> E[AddLoanSheet]
    B --> F[StrategyToggle]
    B --> G[PayoffChart]
    B --> H[LoanDetailSheet]
    H --> I[AmortizationTable]
    H --> J[WhatIfSimulator]
    H --> K[PaymentLogSheet]
    B --> L[useLoans Hook]
    B --> M[useLoanCalculations Hook]
    L --> N[LoanService]
    M --> O[LoanCalculations Engine]
    N --> P[SQLite - Local]
    N --> Q[Convex - Cloud Sync]
```

## Files Created/Modified

| File | Action | Purpose |
|------|--------|---------|
| [palette.ts](file:///e:/Importtant%20projects/Moneystack/theme/palette.ts) | Modified | 6 loan colors |
| [tokens.ts](file:///e:/Importtant%20projects/Moneystack/theme/tokens.ts) | Modified | Semantic mapping (light + dark) |
| [loan.ts](file:///e:/Importtant%20projects/Moneystack/types/loan.ts) | New | All interfaces |
| [database.ts](file:///e:/Importtant%20projects/Moneystack/services/database.ts) | Modified | V6 migration (3 tables) |
| [schema.ts](file:///e:/Importtant%20projects/Moneystack/convex/schema.ts) | Modified | `loans` + `loanPayments` tables |
| [convex/loans.ts](file:///e:/Importtant%20projects/Moneystack/convex/loans.ts) | New | Mutations + queries |
| [loanCalculations.ts](file:///e:/Importtant%20projects/Moneystack/services/loanCalculations.ts) | New | Pure calculation engine |
| [loanService.ts](file:///e:/Importtant%20projects/Moneystack/services/loanService.ts) | New | CRUD, payments, sync |
| [useLoans.ts](file:///e:/Importtant%20projects/Moneystack/hooks/useLoans.ts) | New | Local-first data hook |
| [useLoanCalculations.ts](file:///e:/Importtant%20projects/Moneystack/hooks/useLoanCalculations.ts) | New | Memoized calculations hook |
| [10 UI components](file:///e:/Importtant%20projects/Moneystack/components/loans) | New | Full loan UI |
| [account.tsx](file:///e:/Importtant%20projects/Moneystack/app/(tabs)/account.tsx) | Modified | Loan tab routing |
| [syncManager.ts](file:///e:/Importtant%20projects/Moneystack/services/syncManager.ts) | Modified | Push/pull loan sync |

## Key Features

- **Frictionless entry** — 3 required fields, live EMI preview, optional details collapsed
- **Amortization schedule** — Month-by-month breakdown with paid row highlighting
- **Snowball / Avalanche** — Strategy toggle with target loan badges
- **What-If Simulator** — Extra monthly, yearly, lump sum impact in real-time
- **Payment logging** — Quick-amount buttons (1×, 1.5×, 2× EMI), extra payment toggle
- **Offline-first** — Full SQLite + Convex cloud sync pipeline

## Verification

Run the app and navigate to the **Loan** tab in the account screen to verify:
1. Empty state appears with "Add Your First Loan" CTA
2. Adding a loan shows live EMI preview
3. Loan cards appear with progress bars and APR badges
4. Tapping a card opens the full detail sheet
5. Strategy toggle shows when 2+ loans exist
