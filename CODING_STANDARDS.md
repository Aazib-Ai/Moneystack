# MoneyStack - Coding Standards & Guidelines

> **For AI Agents & Developers**: These rules MUST be followed when working on this codebase.

---

## 🎨 Theme & Styling Rules

### ❌ NEVER Do This

```typescript
// ❌ WRONG - Hardcoded hex colors
const styles = StyleSheet.create({
  button: {
    backgroundColor: '#C9F158',
    shadowColor: '#000',
  }
});

// ❌ WRONG - Inline hex colors
<View style={{ color: '#FF0000' }} />
```

### ✅ ALWAYS Do This

```typescript
// ✅ CORRECT - Use theme tokens
import { useUnistyles } from 'react-native-unistyles';

function MyComponent() {
  const { theme } = useUnistyles();
  
  return (
    <View style={{ 
      backgroundColor: theme.colors.primary,
      shadowColor: theme.colors.shadow,
    }} />
  );
}
```

### Theme System Architecture

```
palette.ts          → Raw hex values (single source of truth)
    ↓
tokens.ts           → Semantic mappings (primary, textHeading, etc.)
    ↓
unistyles.ts        → Theme engine configuration
    ↓
Components          → Use theme.colors.* tokens
```

### Adding New Colors

1. **Add to `theme/palette.ts`** first:
   ```typescript
   export const palette = {
     // ... existing colors
     newColor: '#ABCDEF',  // Add here
   };
   ```

2. **Map to semantic token in `theme/tokens.ts`**:
   ```typescript
   export const lightTheme = {
     colors: {
       // ... existing tokens
       myFeature: palette.newColor,  // Map here
     }
   };
   ```

3. **Use in components**:
   ```typescript
   const { theme } = useUnistyles();
   <View style={{ color: theme.colors.myFeature }} />
   ```

---

## 📁 Project Structure Rules

### Component Organization

```
components/
├── ui/              → Reusable UI primitives (Box, Text, Button, Input)
├── transactions/    → Transaction-specific components
└── themed-*.tsx     → Legacy components (being phased out)
```

### Import Order

```typescript
// 1. React & React Native
import React from 'react';
import { View, StyleSheet } from 'react-native';

// 2. Third-party libraries
import { useUnistyles } from 'react-native-unistyles';
import { useAuth } from '@clerk/clerk-expo';

// 3. Project components
import { Box, Text } from '@/components/ui';

// 4. Utilities & types
import { getCategoryStyle } from '@/utils/categoryIcons';
import { Transaction } from '@/types/transaction';

// 5. Theme (if needed directly)
import { palette } from '@/theme/palette';
```

---

## 🚫 Deprecated Patterns

### DO NOT Use These Files/Patterns

| File/Pattern | Status | Use Instead |
|--------------|--------|-------------|
| `constants/theme.ts` | ⚠️ Deprecated | `theme/palette.ts` + `useUnistyles()` |
| `ThemedText` | ⚠️ Legacy | `<Text>` from `@/components/ui` |
| `ThemedView` | ⚠️ Legacy | `<Box>` from `@/components/ui` |
| Hardcoded colors | ❌ Forbidden | `theme.colors.*` tokens |
| Inline `StyleSheet.create` with colors | ❌ Forbidden | Extract to theme or use inline with theme tokens |

---

## 🎯 Component Patterns

### UI Components (Preferred)

```typescript
import { Box, Text, Button } from '@/components/ui';
import { useUnistyles } from 'react-native-unistyles';

function MyFeature() {
  const { theme } = useUnistyles();
  
  return (
    <Box bg="surface" p="md" radius="card">
      <Text variant="heading" color="textHeading">
        Title
      </Text>
      <Text variant="body" color="textBody">
        Description
      </Text>
    </Box>
  );
}
```

### Shadow Colors (Special Case)

```typescript
// ❌ WRONG - shadowColor in StyleSheet.create
const styles = StyleSheet.create({
  card: {
    shadowColor: '#000',  // Can't use theme here
  }
});

// ✅ CORRECT - shadowColor in inline style
function MyComponent() {
  const { theme } = useUnistyles();
  
  return (
    <View style={[
      styles.card,
      { shadowColor: theme.colors.shadow }  // Theme color here
    ]} />
  );
}

const styles = StyleSheet.create({
  card: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    // No shadowColor here
  }
});
```

---

## 📝 Naming Conventions

### Colors

- **Palette**: Descriptive names (`lime`, `categoryPink`, `expenseRed`)
- **Tokens**: Semantic names (`primary`, `textHeading`, `expense`)

### Components

- **UI Primitives**: `Box`, `Text`, `Button`, `Input`
- **Feature Components**: `TransactionItem`, `CategoryIcon`, `FAB`
- **Screens**: `SignInScreen`, `TransactionScreen`

---

## 🔍 Code Review Checklist

Before submitting code, verify:

- [ ] No hardcoded hex colors (search for `#[0-9A-Fa-f]{6}`)
- [ ] All colors use `theme.colors.*` tokens
- [ ] Imports follow the standard order
- [ ] Using `<Box>` and `<Text>` instead of legacy themed components
- [ ] Shadow colors are in inline styles, not `StyleSheet.create`
- [ ] New colors added to `palette.ts` first, then mapped in `tokens.ts`

---

## 🚀 Quick Reference

### Common Theme Tokens

| Token | Purpose | Example |
|-------|---------|---------|
| `theme.colors.primary` | Brand color (lime) | Buttons, accents |
| `theme.colors.secondary` | Secondary brand (black) | Icons, text on primary |
| `theme.colors.textHeading` | Heading text | Titles, important text |
| `theme.colors.textBody` | Body text | Descriptions, secondary text |
| `theme.colors.surface` | Card backgrounds | Cards, modals |
| `theme.colors.background` | App background | Screen backgrounds |
| `theme.colors.expense` | Expense amounts | Red transaction amounts |
| `theme.colors.income` | Income amounts | Green transaction amounts |
| `theme.colors.shadow` | Shadows | Elevated components |
| `theme.colors.error` | Error text | Error messages |
| `theme.colors.errorSurface` | Error backgrounds | Error containers |

### Spacing Tokens

```typescript
theme.spacing.xs   // 4px
theme.spacing.sm   // 8px
theme.spacing.md   // 16px
theme.spacing.lg   // 24px
theme.spacing.xl   // 32px
theme.spacing.xxl  // 40px
```

### Border Radius Tokens

```typescript
theme.radii.small   // 8px  - Chips, tags
theme.radii.input   // 12px - Input fields
theme.radii.card    // 24px - Cards
theme.radii.button  // 999px - Pill-shaped buttons
```

---

## 📚 Related Files

- **Theme System**: [`theme/palette.ts`](file:///e:/Importtant%20projects/Moneystack/theme/palette.ts), [`theme/tokens.ts`](file:///e:/Importtant%20projects/Moneystack/theme/tokens.ts), [`theme/unistyles.ts`](file:///e:/Importtant%20projects/Moneystack/theme/unistyles.ts)
- **UI Components**: [`components/ui/`](file:///e:/Importtant%20projects/Moneystack/components/ui)
- **Walkthrough**: [Theme Color Cleanup](file:///C:/Users/Affan/.gemini/antigravity/brain/d4292182-ab16-4839-ab96-4f0414eddcaf/walkthrough.md)

---

**Last Updated**: 2026-02-05  
**Maintained By**: MoneyStack Team
