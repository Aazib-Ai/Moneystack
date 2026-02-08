---
trigger: model_decision
description: CRITICAL: Apply to ALL React Native/Expo tasks. Enforces MoneyStack Design System: strict `unistyles` usage (NO hardcoded hex), mandatory UI primitives (Box, Text), and specific token mapping. Use this to prevent legacy styling regressions.
---

# MoneyStack Project Rules

## Critical Rules - MUST FOLLOW

### 🎨 Theme System (MANDATORY)

**NEVER use hardcoded hex colors** - All colors MUST come from the theme system:

```typescript
// ❌ FORBIDDEN
backgroundColor: '#C9F158'
color: '#000000'

// ✅ REQUIRED
const { theme } = useUnistyles();
backgroundColor: theme.colors.primary
color: theme.colors.shadow
```

**Adding new colors:**
1. Add to `theme/palette.ts` first
2. Map to semantic token in `theme/tokens.ts`
3. Use via `theme.colors.*` in components

**Shadow colors special case:**
- Cannot use theme in `StyleSheet.create`
- MUST use inline style: `{ shadowColor: theme.colors.shadow }`

### 📁 Project Structure

**Component imports:**
```typescript
// ✅ Use these
import { Box, Text, Button, Input } from '@/components/ui';

// ⚠️ Avoid these (legacy)
import { ThemedText, ThemedView } from '@/components/...';
```

**Import order:**
1. React & React Native
2. Third-party libraries
3. Project components
4. Utilities & types
5. Theme (if needed)

### 🚫 Deprecated Files

- `constants/theme.ts` - Use `theme/palette.ts` + `useUnistyles()` instead
- `ThemedText` - Use `<Text>` from `@/components/ui`
- `ThemedView` - Use `<Box>` from `@/components/ui`

## Quick Reference

**Common theme tokens:**
- `theme.colors.primary` - Brand color (buttons, accents)
- `theme.colors.textHeading` - Heading text
- `theme.colors.textBody` - Body text
- `theme.colors.surface` - Card backgrounds
- `theme.colors.background` - Screen backgrounds
- `theme.colors.expense` - Red for expenses
- `theme.colors.income` - Green for income
- `theme.colors.shadow` - Shadows
- `theme.colors.error` - Error text

**Spacing:** `theme.spacing.xs|sm|md|lg|xl|xxl`
**Radii:** `theme.radii.small|input|card|button`

## Before Committing

- [ ] No hardcoded hex colors (search for `#[0-9A-Fa-f]{6}`)
- [ ] All colors use `theme.colors.*`
- [ ] Using `<Box>` and `<Text>` instead of legacy components
- [ ] Shadow colors in inline styles, not StyleSheet
- [ ] New colors added to palette first

## Documentation

See [CODING_STANDARDS.md](../CODING_STANDARDS.md) for complete guidelines.
