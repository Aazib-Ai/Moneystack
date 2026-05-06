---
trigger: always_on
description: CRITICAL: Apply to ALL React Native/Expo tasks. Enforces MoneyStack Design System: strict `unistyles` usage (NO hardcoded hex), mandatory UI primitives (Box, Text), and specific token mapping. Use this to prevent legacy styling regressions.
---

# MoneyStack Agent Rules

**CRITICAL: NEVER use hardcoded hex colors. Strict adherence to the Unified UX & Theme System is mandatory.**

### 🎨 1. Theme System (`useUnistyles`)
* **Access:** `const { theme } = useUnistyles();`
* **Usage:** Map strictly to `theme.colors.*`, `theme.spacing.*`, `theme.radii.*`.
* **New Colors:** Add to `theme/palette.ts` ➔ map to `theme/tokens.ts`.
* **Shadow Exception:** `shadowColor` fails in `StyleSheet.create`. MUST use inline styling: `<Box style={{ shadowColor: theme.colors.shadow }}>`.

### 🧩 2. Unified UX System (Components, Layouts, Animations)
* **REQUIRED (`@/components/ui`):** Use `Box`, `Text`, `Button`, `Input`, and designated Layout components for all structures.
* **ANIMATIONS:** Use standard unified animation hooks (e.g., `@/hooks/useAnimations`) for consistent motion UI. Do not write custom animated styles from scratch unless necessary.
* **FORBIDDEN/DEPRECATED:** Do NOT use `ThemedText`, `ThemedView`, or `constants/theme.ts`.

### 📐 3. Tokens Quick Ref
* **Colors:** `primary` (brand/accents), `surface` (cards), `background`, `textHeading`, `textBody`, `expense` (red), `income` (green), `shadow`, `error`.
* **Metrics:** Spacing (`xs|sm|md|lg|xl|xxl`), Radii (`small|input|card|button`).

### 📁 4. Architecture & Imports
* **Strict Import Order:** 1. React/RN ➔ 2. Third-party libs ➔ 3. `@/components/ui` ➔ 4. Utils/Types ➔ 5. Theme.
* **Reference:** See `CODING_STANDARDS.md` for extended guidelines.