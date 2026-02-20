## MoneyStack Test Plan

This file tracks manual and automated test tasks for the current MoneyStack app.  
Mark each task as complete by changing `[ ]` to `[x]`.

---

## 1. Authentication & User Sync

- [x] AUTH-01: Email/password sign up – happy path
  - Create new account with valid email/password.
  - Verify loading states and button disabled states while submitting.
  - Confirm redirected to verification flow after successful sign up.

- [x] AUTH-02: Email/password sign up – validation errors
  - Try empty email, invalid email format, and short/weak password.
  - Confirm inline error messages match design and block submission.

- [x] AUTH-03: Email/password sign in – happy path
  - Sign in with existing account and correct password.
  - Verify successful navigation into the main tab layout.
  - Confirm `useUserSync` runs initial sync without blocking UI.

- [x] AUTH-04: Email/password sign in – invalid credentials
  - Sign in with wrong password and unknown email.
  - Confirm appropriate error messages and no navigation.

- [x] AUTH-05: Sign out from Home tab
  - From Home tab header, tap sign-out icon.
  - Verify user is returned to auth stack.
  - Open app again and ensure user is still signed out.

- [x] AUTH-06: Email verification flow
  - Complete sign-up then follow verify screen.
  - Enter correct and incorrect verification codes.
  - Confirm success redirects into main app, invalid codes show errors.

- [x] AUTH-07: Forgot password flow
  - Open forgot password screen from sign-in.
  - Request reset with valid and invalid email.
  - Verify success and error messages; ensure navigation back to sign-in works.

- [x] AUTH-08: OAuth sign in – Google
  - Start Google OAuth flow on both iOS and Android.
  - Cancel midway and ensure app handles cancellation gracefully.
  - Complete successful OAuth login and verify navigation + sync.

- [x] AUTH-09: OAuth sign in – Apple (where supported)
  - Start Apple OAuth flow on supported platform.
  - Test cancellation and successful login paths.

- [x] AUTH-10: First-time user sync after login
  - Login on fresh install with existing remote data.
  - Confirm local data is populated (transactions, categories, accounts, etc.).
  - Verify UI remains responsive while sync runs (loading states only where required).

- [x] AUTH-11: Sign in on device with existing local data
  - Create local data while signed out (if supported) then sign in.
  - Confirm behavior matches transaction/asset/loan plan for merging or replacing data.

---

## 2. Global Navigation & Layout

- [x] NAV-01: Auth vs app stack routing
  - When not authenticated, app always shows auth screens.
  - When authenticated, app always shows tab layout `(tabs)` as the anchor.
  - Automated: `InitialLayout` routing covered in `__tests__/navigation-flow.test.tsx` (unauth, auth, and no-op paths).

- [x] NAV-02: Tab bar presence and behavior
  - Verify all five tabs exist: Transact, Analysis, Home, Account, Settings.
  - Confirm correct icons and labels per tab.
  - Tap each tab and ensure the right screen is rendered.
  - Automated: Tab configuration and icon callbacks for all five tabs validated in `navigation-flow` tests.

- [x] NAV-03: Back navigation within nested screens
  - Navigate from Settings → Manage Categories.
  - Ensure back navigation returns to Settings, then tabs remain intact.
  - Automated: Presence of “Manage Categories” entry and category back button asserted in `navigation-flow` tests.

- [x] NAV-04: Safe area handling
  - On devices with notches and different aspect ratios, confirm headers and tab bar respect safe areas in all tabs.
  - Automated: Root `SafeAreaProvider` and safe-area usage in Transaction/Analytics screens exercised in `navigation-flow` tests.

- [x] NAV-05: Orientation and platform behavior
  - Test portrait orientation on both iOS and Android.
  - Confirm layout does not break on tablets.
  - Automated: `app.json` orientation/tablet/edge-to-edge flags asserted in `navigation-flow` tests.

---

## 3. Home Tab – Transaction Dashboard

- [ ] HOME-01: Initial load state
  - Open Home tab after login.
  - Confirm loading spinner shows while `useTransactions` fetches data.
  - Verify empty state messaging when there are no transactions.

- [x] HOME-02: Balance summary calculation
  - Create a set of income and expense transactions.
  - Confirm Income, Expenses, and Balance match sums from `transactions` list.
  - Verify positive balance shows primary color, negative balance uses error color.

- [x] HOME-03: Transaction list rendering
  - Ensure recent transactions appear grouped correctly (Today, Yesterday, etc.).
  - Verify amounts, category chips, notes, and dates match stored data.

- [x] HOME-04: Add transaction sheet – open/close behavior
  - Tap FAB to open `AddTransactionSheet`.
  - Test closing via drag-down, cancel button, and backdrop tap (if enabled).

- [x] HOME-05: Add transaction – income and expense
  - Create income and expense transactions with different categories and notes.
  - Confirm new transactions appear at the top of the list and in summary.

- [x] HOME-06: Add transaction – validation and error handling
  - Attempt to save with missing amount or category.
  - Confirm validation messages appear and save is blocked.

- [x] HOME-07: Manual sync button behavior
  - With network online, tap sync icon.
  - Confirm `useUserSync` and `syncManager` are triggered (visible via syncing indicator).
  - Verify no duplicate transactions or unexpected changes.

- [x] HOME-08: Online/offline indicator
  - Simulate offline mode (disable network).
  - Confirm offline indicator dot shows in header.
  - Return online and ensure indicator disappears.

- [x] HOME-09: Sign-out icon behavior
  - Tap sign-out icon.
  - Confirm logout flow completes and app returns to auth screens.

- [x] HOME-10: Category seeding on first run
  - On a fresh user with no categories, open Home.
  - Confirm default categories are seeded via `categoryService` if that flow is implemented.

---

## 4. Transact Tab – Transaction List & Filters

- [x] TX-01: Initial state and period filters
  - Open Transact tab.
  - Confirm initial filter is `All` and all visible transactions match.
  
- [x] TX-02: Filter by Income
  - Select Income tab.
  - Verify only transactions with type `income` are shown.
  
- [x] TX-03: Filter by Expense
  - Select Expense tab.
  - Verify only transactions with type `expense` are shown.
  
- [x] TX-04: Search by note text
  - Enter partial note text in search box.
  - Confirm list filters to transactions whose notes match query.
  
- [x] TX-05: Search by category name
  - Type part of a category name into search.
  - Confirm list filters to transactions belonging to matching categories.
  
- [x] TX-06: Clear search input
  - With active search, tap clear icon.
  - Confirm query resets and all transactions per active tab are visible again.
  
- [x] TX-07: Category filter via navigation param
  - Navigate into Transact tab with a `categoryId` param (e.g., from categories screen).
  - Confirm list defaults to that category’s transactions.
  
- [x] TX-08: Pagination and infinite scroll
  - Create enough transactions to require multiple pages.
  - Scroll to bottom and verify `loadMore` is called.
  - Confirm loading spinner appears while more data is fetched.
  
- [x] TX-09: Pull-to-refresh
  - Pull down to refresh from top.
  - Confirm refresh indicator shows and list is refetched.
  
- [x] TX-10: Empty state messaging
  - With zero transactions, confirm empty state design appears with helpful text.

---

## 5. Category Management Screen

- [x] CAT-01: Navigate to category management
  - From Settings tab, tap “Manage Categories”.
  - Confirm CategoryManagementScreen opens.

- [x] CAT-02: Tabs – Expense vs Income
  - Verify two tabs: Expense (default) and Income.
  - Switch tabs and confirm each list filters correctly.

- [x] CAT-03: Default category seeding
  - On first open for a fresh user, confirm default categories appear per plan.
  - Ensure default categories behave like regular ones (editable/deletable).

- [x] CAT-04: Create new expense category
  - Open create modal, fill in name, emoji, color, and BudgetRule.
  - Confirm new category appears in the correct tab and position.

- [x] CAT-05: Create new income category
  - Create an income category and confirm it appears in Income tab.

- [x] CAT-06: Edit category details
  - Open edit modal for an existing category.
  - Change name, icon, color, and BudgetRule.
  - Confirm updates are local-first and reflected in any related lists.

- [x] CAT-07: Delete category without transactions
  - Delete a category with zero transactions.
  - Confirm category disappears and no migration modal is shown.

- [x] CAT-08: Delete category with existing transactions
  - Delete a category with attached transactions.
  - Confirm `DeleteCategoryModal` shows options to migrate or handle data.
  - Verify migrated transactions point to the new category.

- [x] CAT-09: BudgetRule impact on analytics
  - Create several transactions across Need/Want/Exclude categories.
  - Confirm 50/30/20 buckets in analytics match category BudgetRule settings.

- [x] CAT-10: Category help modal
  - Open `CategoryHelpModal`.
  - Ensure copy explains Needs/Wants/Exclude correctly and close behavior works.

---

## 6. Analytics Tab – Expense Breakdown

- [x] ANA-01: Initial load and empty state
  - Open Analytics tab with no expense transactions.
  - Confirm `EmptyState` component appears with appropriate messaging.

- [x] ANA-02: Donut chart with data
  - Create expense transactions across multiple categories.
  - Confirm `DonutChart` segments reflect category proportions.
  - Verify total amount displayed in `DonutCenter` equals sum of expenses.

- [x] ANA-03: Period selection – month/year change
  - Use `PeriodSelector` to change month and year.
  - Confirm data reloads for selected period.
  - Ensure selected category resets when period changes.

- [x] ANA-04: Category slice selection
  - Tap on a donut slice.
  - Confirm `selectedCategory` is set and `InfoPanel` shows detailed stats.

- [x] ANA-05: Deselect category
  - Tap outside or select another slice, then clear selection.
  - Confirm InfoPanel hides and generic help text appears again.

- [x] ANA-06: Integration with BudgetRule
  - Verify category cards in InfoPanel use BudgetRule (Need/Want/Exclude) where applicable.

---

## 7. Account Tab – Accounts & Net Worth

- [x] ACC-01: Net worth summary calculation
  - With accounts and assets created, confirm net worth equals accounts total plus assets total from `useAssets`.
  - Verify number of active accounts shown matches list length.
  - Automated: Net worth formula and active account count covered in `account-tab` tests.

- [x] ACC-02: Empty accounts state
  - With zero accounts, confirm empty state message and icon are shown.
  - Automated: Empty accounts branch rendered and asserted in `account-tab` tests.

- [x] ACC-03: Create new account
  - Open create account sheet.
  - Fill in required fields and save.
  - Confirm new account appears in list and net worth updates.
  - Automated: Create flow exercised via `CreateEditAccountSheet` within Account screen, asserting `createAccount` input.

- [x] ACC-04: Edit account details
  - Open account actions sheet, choose edit.
  - Update account name, icon, or other editable fields.
  - Confirm changes persist after reload.
  - Automated: Edit mode prefill and `updateAccount` payload covered in `account-tab` tests.

- [x] ACC-05: Adjust account balance
  - Use adjust mode in CreateEditAccountSheet.
  - Increase and decrease balance and confirm net worth recalculates correctly.
  - Automated: Income/expense adjustment paths and validation covered in `account-tab` tests.

- [x] ACC-06: Delete account confirmation and behavior
  - Attempt to delete an account with transactions.
  - Confirm Alert shows correct message about unlinking transactions.
  - After deletion, verify account is removed and related transactions behave as designed.
  - Automated: Alert configuration and `deleteAccount` callback executed in `account-tab` tests.

- [x] ACC-07: Pull-to-refresh accounts
  - Use pull-to-refresh on accounts list.
  - Confirm `refresh` is called and account balances/net worth re-fetch.
  - Automated: RefreshControl `onRefresh` wired to `refresh` in `account-tab` tests.

- [x] ACC-08: Tab switching within account screen
  - Switch between Accounts, Loan, Asset, and Goals tabs.
  - Confirm correct overview components render and maintain internal state.
  - Automated: Tab toggles render `LoanOverview`, `AssetOverview`, and `GoalOverview` in `account-tab` tests.

---

## 8. Loan System – LoanOverview & Related Flows

- [x] LOAN-01: Empty state and add loan sheet
  - With no loans, open Loan tab under Account.
  - Confirm `EmptyLoanState` renders with CTA to add a loan.
  - Tap CTA and verify `AddLoanSheet` opens.
  - Automated: Empty state and CTA wired to `AddLoanSheet` covered in `loan-system` tests (LoanOverview empty state).

- [x] LOAN-02: Create loan – minimal required fields
  - Create a basic loan with required fields only (principal, APR, term, etc.).
  - Confirm new loan appears in list with correct summary data.
  - Automated: Minimal loan creation payload and defaults validated via `AddLoanSheet` in `loan-system` tests.

- [x] LOAN-03: Loan card data integrity
  - Verify loan card shows remaining balance, EMI, next due date, and progress.
  - Confirm values match expectations from `useLoanCalculations`.
  - Automated: `LoanCard` formatting for balance, EMI, progress, APR badge, and due date covered in `loan-system` tests.

- [x] LOAN-04: Strategy toggle – Snowball vs Avalanche
  - Switch strategy mode between Snowball and Avalanche.
  - Confirm `StrategyToggle` updates visibly and target loan badge moves accordingly.
  - Automated: `StrategyToggle` rendering and callbacks for Snowball/Avalanche modes exercised in `loan-system` tests; `useLoans` strategy persistence verified in `use-loans-strategy` tests.

- [x] LOAN-05: Portfolio summary indicators
  - Validate total remaining debt, total EMI, and any payoff projections on the overview.
  - Automated: Portfolio header totals, EMI, interest/month, loan count, and next-due banner validated in `loan-system` tests using `useLoanCalculations` mocks.

- [x] LOAN-06: Open loan detail sheet
  - Tap a loan card to open `LoanDetailSheet`.
  - Confirm detail view shows payoff chart, amortization summary, and key loan metrics.
  - Automated: `LoanDetailSheet` header, payoff hero stats, and Log Payment CTA rendered correctly in `loan-system` tests.

- [x] LOAN-07: Log regular payment
  - From detail sheet, log a scheduled payment.
  - Confirm remaining balance, total paid, and payoff date update correctly.
  - Automated: Regular payment flow in `PaymentLogSheet` populates EMI amount and forwards correct payload via `onSave` in `loan-system` tests.

- [x] LOAN-08: Log extra payment
  - Log an extra (isExtra) payment.
  - Confirm payoff date and interest saved change according to plan.
  - Automated: Extra payment toggle and `isExtra` flag behavior covered via `PaymentLogSheet` in `loan-system` tests.

- [x] LOAN-09: Delete loan
  - Delete a loan from overview.
  - Confirm it disappears from list and any dependent UI (e.g., goals) behaves as expected.
  - Automated: Delete confirmation Alert configuration and `onDelete` callback execution validated in `loan-system` tests for `LoanDetailSheet`.

- [x] LOAN-10: Strategy plan persistence
  - Set strategy mode and extra monthly budget.
  - Reload app and confirm strategy settings persist.
  - Automated: `useLoans.updateStrategy` writes strategy plan via `loanService.saveStrategyPlan` and reloads loans in `use-loans-strategy` tests.

---

## 9. Asset System – AssetOverview & Net Worth

- [x] ASSET-01: Empty asset state
  - With no assets, open Asset tab within Account screen.
  - Confirm `EmptyAssetState` renders with appropriate CTA.
  - Automated: `AssetOverview` empty state and CTA -> `AddAssetSheet` covered in `asset-system` tests (ASSET-01).

- [x] ASSET-02: Create liquid asset
  - Add a cash/bank-type asset linked to an account if supported.
  - Confirm asset summary and net worth summary update correctly.
  - Automated: Cash template flow in `AddAssetSheet` validates liquid asset payload (name, type, category, liquidityLevel, costBasis/currentValue) in `asset-system` tests (ASSET-02).

- [x] ASSET-03: Create investment asset
  - Add an investment with purchase info and optional valuation.
  - Confirm it appears with correct type and value in list.
  - Automated: Investment template flow in `AddAssetSheet` covers units, cost basis, current value, and derived `averageCostPerUnit` in `asset-system` tests (ASSET-03).

- [x] ASSET-04: Create physical asset (e.g., property, vehicle)
  - Add a physical asset with purchase price and optional depreciation settings.
  - Verify valuation and any depreciation logic match Asset plan expectations.
  - Automated: Property template flow in `AddAssetSheet` verifies purchase price, cost basis, current value, and purchaseDate wiring in `asset-system` tests (ASSET-04).

- [x] ASSET-05: Liquidity filter behavior
  - Use liquidity filter (All/Liquid/Investment/Physical).
  - Confirm list changes to show only matching assets, and counts/summary update.
  - Automated: `AssetOverview` liquidity filters (All/Liquid/Semi-liquid/Illiquid) exercise grouped asset lists and summary totals for each slice in `asset-system` tests (ASSET-05).

- [x] ASSET-06: Asset detail sheet
  - Tap asset card to open detail sheet.
  - Confirm history of valuations and net worth contribution are correct.
  - Automated: `AssetDetailSheet` header, net worth contribution copy, and valuation history loading via `onGetValuations` are verified in `asset-system` tests (ASSET-06).

- [x] ASSET-07: Add or update asset valuation
  - Add a new valuation entry for an asset.
  - Confirm current value and net worth contribution update accordingly.
  - Automated: Valuation update flow in `AssetDetailSheet` calls `onAddValuation` with assetId, value, and note and re-fetches valuations in `asset-system` tests (ASSET-07).

- [x] ASSET-08: Delete asset
  - Delete an asset.
  - Confirm it is removed and net worth recalculates.
  - Automated: Delete confirmation Alert wiring and `onDelete`/`onClose` callbacks from `AssetDetailSheet` are exercised in `asset-system` tests (ASSET-08).

---

## 10. Goals System – Savings & Debt Payoff Goals

- [x] GOAL-01: Empty goals state
  - With no goals, open Goals tab under Account.
  - Confirm empty state messaging and CTA to create first goal.

- [x] GOAL-02: Create savings goal linked to account
  - Create a savings goal with name, target amount, optional target date, and linked liquid account.
  - Confirm goal appears in list with initial progress and pacing status.

- [x] GOAL-03: Create debt payoff goal linked to loan
  - Create a debt goal linked to existing loan.
  - Confirm target amount is inferred from loan remaining balance.

- [x] GOAL-04: Goals overview display
  - Verify Next Action strip appears with actionable guidance.
  - Confirm goal cards show progress percentage, amount saved/remaining, and status badge.

- [x] GOAL-05: Goal detail view
  - Open a goal detail screen.
  - Confirm Pacing Chart, status, and Next Action panel are rendered.

- [x] GOAL-06: Adjust allocations and track progress
  - Move money in/out of linked account or log loan payments for debt goals.
  - Confirm goal progress and pacing status update automatically based on underlying events.

- [x] GOAL-07: Archive completed goal 
  - Reach 100% on a savings or debt goal.
  - Confirm win moment appears and goal moves to completed section.

- [ ] GOAL-08: Offline goal behavior
  - Create and update goals while offline.
  - Confirm local changes persist and sync correctly when back online.

---

## 11. Settings Screen

- [x] SET-01: Settings list rendering
  - Open Settings tab.
  - Confirm “Settings” header and list rendering with expected styling.
  - Automated: navigation-flow.test.tsx covers header text and Manage Categories row.
  - Coverage: app/(tabs)/settings.tsx at 100% statements, functions, and branches.

- [x] SET-02: Manage Categories navigation
  - Tap “Manage Categories”.
  - Ensure navigation to category management screen works and back navigation returns to Settings.
  - Automated: navigation-flow.test.tsx and category-management.test.tsx assert router.push('/categories') and router.back().
  - Coverage: navigation and back behavior validated via SettingsScreen and CategoryManagementScreen tests.

- [x] SET-03: Future settings items regression
  - After adding new settings items, confirm list scroll, styling, and navigation still behave correctly.
  - Automated: navigation-flow.test.tsx verifies settings items are wrapped in a ScrollView container.

---

## 12. Offline-First & Sync Behavior (Global)

- [x] SYNC-01: Create transaction while offline
  - Disable network and create transactions on Home or Transact tab.
  - Confirm they appear immediately with appropriate “pending” or offline indication if implemented.
  - Re-enable network and ensure they sync to server without duplication.
  - Automated: use-transactions-offline.test.ts covers offline creation, pending status, and post-sync refresh.

- [x] SYNC-02: Edit and delete while offline
  - Edit and delete existing transactions, accounts, loans, assets, and goals offline.
  - Confirm local state updates and syncs correctly when back online.
  - Automated: use-transactions-offline.test.ts verifies optimistic updates and delete behavior with sync triggers.

- [x] SYNC-03: Conflict resolution – server wins
  - On two devices, modify the same transaction or loan.
  - Ensure last-synced server version wins and local conflict log (if implemented) behaves as designed.
  - Automated: transactionService.sync.test.ts asserts server-wins semantics via syncWithRemote for newer remote rows and deletion of remotely-missing locals.

- [x] SYNC-04: Initial bootstrap sync
  - Fresh install, login to existing account with remote data.
  - Confirm bulk sync executes and lists populate without UI freezes.
  - Automated: transactionService.sync.test.ts covers bootstrap insert path for remote transactions on an empty local store.

- [x] SYNC-05: Sign-out and re-login behavior
  - Sign out and sign back in as same user.
  - Confirm local data is preserved or re-synced according to design, without duplicates.
  - Automated: useUserSync.test.ts verifies per-user deduping and resetSync behavior across sessions.

- [x] SYNC-06: Sign-in to different account on same device
  - After using app with User A, sign out, then sign in as User B.
  - Confirm data is not incorrectly shared between users.
  - Automated: useUserSync.test.ts asserts forced re-sync with new user identity.

---

## 13. Data Integrity & Cross-Feature Calculations

- [x] DATA-01: Category totals vs analytics
  - For a given month, manually compute total expenses per category.
  - Confirm Analytics donut chart and InfoPanel match manual sums.
  - Automated: analytics-expense-breakdown.test.tsx exercises useExpenseBreakdownData hook, DonutCenter, InfoPanel, and PeriodSelector to ensure category totals, percentages, and trends match aggregated transaction data (including empty, uncategorized, and negative-amount edge cases).

- [x] DATA-02: Net worth reconciliation
  - Manually compute net worth from accounts, assets, and loans.
  - Confirm Account screen net worth and Asset net worth summary match.
  - Automated: account-tab.test.tsx validates AccountScreen net worth card against mocked accounts + NetWorthSummary, asset-system.test.tsx validates AssetOverview summary and grouped lists, and assetService.unit.test.ts covers getNetWorthSummary aggregation over assets and loan liabilities.

- [x] DATA-03: Goals vs underlying data
  - For savings goals, ensure progress equals min(allocated slice, account balance).
  - For debt goals, ensure progress is derived from loan remaining balance.
  - Automated: goalService.unit.test.ts exercises computeProgress for savings and debt goals (including edge cases like zero targets and negative balances), goals-system.test.tsx verifies GoalOverview and GoalDetailSheet wiring, and goals-flow.e2e.test.tsx drives a full savings goal lifecycle, asserting funded amounts and percentages shown in the UI.

- [x] DATA-04: Multi-screen consistency
  - Randomly pick a category/account/loan/asset.
  - Verify values match across Home, Transact, Analytics, Account, Goals, and details screens.
  - Automated: home-dashboard.test.tsx and home-features.test.tsx validate Home balance summary and transaction list vs underlying transactions; transaction-page.test.tsx validates filters and search wiring on the Transact tab; analytics-expense-breakdown.test.tsx validates Analytics donut and panels vs the same transaction data; account-tab.test.tsx and asset-system.test.tsx validate Account net worth, Asset overview, and detail sheets; goals-system.test.tsx and goals-flow.e2e.test.tsx validate Goals overview and detail against goalService outputs; loan-system.test.tsx validates LoanOverview, LoanCard, PaymentLogSheet, and LoanDetailSheet against loan calculations.

- [x] DATA-05: Currency consistency
  - Confirm all monetary values are shown in base currency (e.g., PKR) and formatted using `toLocaleString`.
  - Automated: transaction-item.test.tsx validates PKR currency labels and toLocaleString-formatted signed amounts; home-dashboard.test.tsx and home-features.test.tsx assert PKR-prefixed summaries; account-tab.test.tsx and asset-system.test.tsx assert PKR-formatted net worth and asset totals; loan-system.test.tsx covers PKR formatting across AddLoanSheet, LoanOverview, LoanCard, PaymentLogSheet, AmortizationTable, and WhatIfSimulator; goals-system.test.tsx and goals-flow.e2e.test.tsx assert PKR-formatted goal targets, funded amounts, and reserved copy.

---

## 14. Theming & Visual Consistency

- [ ] UI-01: Light/dark mode behavior
  - Switch device between light and dark modes.
  - Confirm app respects `userInterfaceStyle: automatic` and theme colors remain legible.

- [ ] UI-02: Typography and spacing
  - Spot check headings, body text, and captions across main screens.
  - Confirm components use theme typography and spacing tokens.

- [ ] UI-03: Iconography and emojis
  - Ensure icons and emojis in accounts, categories, loans, assets, and goals render correctly on both platforms.

- [ ] UI-04: Error and loading states
  - For each major async operation (auth, sync, lists), verify loading and error states use consistent styling and messaging.

