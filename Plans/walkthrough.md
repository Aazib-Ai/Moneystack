# Asset & Net Worth System — Walkthrough

## What Was Built

A full Asset & Net Worth tracking system, integrated into the existing MoneyStack app. Follows the exact patterns of the Loan feature.

---

## Files Created / Modified

### New Files (8)

| File | Purpose |
|------|---------|
| [asset.ts](file:///e:/Importtant%20projects/Moneystack/types/asset.ts) | Types: [Asset](file:///e:/Importtant%20projects/Moneystack/types/asset.ts#47-93), [AssetValuation](file:///e:/Importtant%20projects/Moneystack/types/asset.ts#109-127), [NetWorthSummary](file:///e:/Importtant%20projects/Moneystack/types/asset.ts#131-141), input types, templates |
| [assetService.ts](file:///e:/Importtant%20projects/Moneystack/services/assetService.ts) | Service: CRUD, valuations, net worth computation, sync support |
| [useAssets.ts](file:///e:/Importtant%20projects/Moneystack/hooks/useAssets.ts) | React hook: state, DB init, sync listener, CRUD methods |
| [EmptyAssetState.tsx](file:///e:/Importtant%20projects/Moneystack/components/assets/EmptyAssetState.tsx) | Empty state CTA when no assets exist |
| [AssetCard.tsx](file:///e:/Importtant%20projects/Moneystack/components/assets/AssetCard.tsx) | Individual asset card with value, gain/loss, liquidity tag |
| [AssetOverview.tsx](file:///e:/Importtant%20projects/Moneystack/components/assets/AssetOverview.tsx) | Main overview: summary card, liquidity filters, category breakdown, asset list |
| [AddAssetSheet.tsx](file:///e:/Importtant%20projects/Moneystack/components/assets/AddAssetSheet.tsx) | 3-step add flow: template picker → dynamic fields → confirm |
| [AssetDetailSheet.tsx](file:///e:/Importtant%20projects/Moneystack/components/assets/AssetDetailSheet.tsx) | Detail modal: hero, details, valuation history, delete |

### Modified Files (3)

| File | Change |
|------|--------|
| [palette.ts](file:///e:/Importtant%20projects/Moneystack/theme/palette.ts) | Added 6 asset colors (emerald green accent family) |
| [tokens.ts](file:///e:/Importtant%20projects/Moneystack/theme/tokens.ts) | Added asset semantic tokens to light + dark themes |
| [database.ts](file:///e:/Importtant%20projects/Moneystack/services/database.ts) | Added migration V7 (assets + asset_valuations tables) |
| [account.tsx](file:///e:/Importtant%20projects/Moneystack/app/(tabs)/account.tsx) | Wired AssetOverview into Asset tab, updated net worth to include assets |

---

## Key Design Decisions

1. **Category breakdown** with color-coded progress bars (💧 Liquid = blue, 📈 Investment = emerald, 🏠 Physical = amber)
2. **Liquidity filter pills** as first-class UI — tap to filter by liquid / semi-liquid / illiquid
3. **Gain/loss coloring** — green for gains, red for losses, with percentage display
4. **Template-based add flow** — 10 pre-defined templates (Cash, Bank, Stocks, Crypto, Property, Vehicle, Gold, etc.)
5. **Inline valuation updates** — update asset value directly from the detail sheet without a new modal

## Verification

- All theme colors use `theme.colors.*` (no hardcoded hex in components)
- All components use `<Box>` and `<Text>` from `@/components/ui`
- Shadow colors in inline styles
- Net worth now reflects: `accounts balance + total asset values`
