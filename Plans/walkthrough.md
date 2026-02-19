# Goals System — Implementation Walkthrough

## Summary

Implemented a complete Goals system (Savings + Debt Payoff) in **14 files** across 4 phases, following the established Loan/Asset architecture patterns.

---

## Files Created (10 new files)

| File | Purpose |
|---|---|
| [goal.ts](file:///e:/Importtant%20projects/Moneystack/types/goal.ts) | Type definitions: Goal, GoalAllocation, GoalWithProgress, inputs, summary |
| [goalService.ts](file:///e:/Importtant%20projects/Moneystack/services/goalService.ts) | Service with CRUD, allocation upsert, pacing calculations |
| [useGoals.ts](file:///e:/Importtant%20projects/Moneystack/hooks/useGoals.ts) | React hook wrapping service with auto-sync |
| [EmptyGoalState.tsx](file:///e:/Importtant%20projects/Moneystack/components/goals/EmptyGoalState.tsx) | Empty state with CTA |
| [GoalCard.tsx](file:///e:/Importtant%20projects/Moneystack/components/goals/GoalCard.tsx) | Card with progress bar, status badge, pace pill |
| [PacingChart.tsx](file:///e:/Importtant%20projects/Moneystack/components/goals/PacingChart.tsx) | Ideal vs actual progress bars |
| [AddGoalSheet.tsx](file:///e:/Importtant%20projects/Moneystack/components/goals/AddGoalSheet.tsx) | Two-step creation wizard |
| [GoalDetailSheet.tsx](file:///e:/Importtant%20projects/Moneystack/components/goals/GoalDetailSheet.tsx) | Detail view with actions |
| [GoalOverview.tsx](file:///e:/Importtant%20projects/Moneystack/components/goals/GoalOverview.tsx) | Tab orchestrator |
| [index.ts](file:///e:/Importtant%20projects/Moneystack/components/goals/index.ts) | Barrel exports |

## Files Modified (4 files)

| File | Change |
|---|---|
| [palette.ts](file:///e:/Importtant%20projects/Moneystack/theme/palette.ts) | +7 goal colors |
| [tokens.ts](file:///e:/Importtant%20projects/Moneystack/theme/tokens.ts) | +6 semantic tokens (both themes) |
| [database.ts](file:///e:/Importtant%20projects/Moneystack/services/database.ts) | +V8 migration (goals + goal_allocations tables) |
| [account.tsx](file:///e:/Importtant%20projects/Moneystack/app/(tabs)/account.tsx) | Replaced Goals placeholder with GoalOverview |

## Key Design Decisions

- **Progress is derived**, never manually entered — savings from allocations vs account balance, debt from loan remaining balance
- **Pacing formula** from Goals.md Section 7: `Ahead ≥ 105% ideal`, `On Track ≥ 90%`, `Behind < 90%`
- **Virtual envelopes** — allocations are intent; effective amounts are `min(allocated, accountBalance)`
- **All colors** use `theme.colors.*` via `useUnistyles()` — zero hardcoded hex values

## Manual Verification Needed

Run the app and test on the **Account screen → Goals tab**:

1. Empty state renders → tap "Create Your First Goal"
2. Create a savings goal → verify card + progress bar
3. Create a debt goal linked to a loan → verify auto-progress
4. Tap a card → verify detail sheet with pacing chart
5. Adjust allocation → verify progress updates
6. Complete/archive a goal → verify it moves to "Completed" section
