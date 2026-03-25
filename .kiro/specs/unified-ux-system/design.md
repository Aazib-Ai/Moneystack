# Design Document: Unified UX System

## Overview

The Unified UX System establishes a comprehensive design system for the MoneyStack React Native Expo app, building upon the existing Unistyles theme engine. This system provides standardized components, animation patterns, navigation elements, and layout templates that ensure consistency across all screens while maintaining the app's established visual identity.

### Current State

The app currently has:
- Unistyles theme engine with semantic tokens (colors, spacing, typography, radii)
- Primitive components (Box, Text) that enforce theme token usage
- Some animation implementations (AnimatedTabSelector, AnimatedCircleProgress)
- Basic UI components (Input, AuthCard, AuthHeader)
- Inconsistent header/navigation patterns across screens
- Ad-hoc animation implementations without standardized patterns

### Design Goals

1. **Consistency**: Establish uniform patterns for navigation, animations, and component behavior
2. **Reusability**: Create a comprehensive component library built on existing primitives
3. **Theme Integration**: Ensure all components use semantic tokens from the Unistyles theme
4. **Animation Standards**: Define consistent animation configurations and patterns
5. **Accessibility**: Build accessibility features into all components
6. **Developer Experience**: Provide clear documentation and intuitive APIs

### Technology Stack

- **React Native**: 0.81.5
- **Expo**: ~54.0.32
- **Unistyles**: ^3.0.22 (theme engine)
- **Reanimated**: ~4.1.1 (animations)
- **Gesture Handler**: ~2.28.0 (gestures)
- **Expo Haptics**: ~15.0.8 (tactile feedback)
- **Expo Symbols**: ~1.0.8 (SF Symbols on iOS)
- **Ionicons**: Via @expo/vector-icons (cross-platform icons)

## Architecture

### System Layers

The UX system is organized into four architectural layers:

```
┌─────────────────────────────────────────────────────────┐
│                    Layout Templates                      │
│  (HeaderContent, TabsContent, ListDetail patterns)      │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│                  Component Library                       │
│  (Button, Card, Input, Badge, Avatar, etc.)             │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│              Animation & Gesture Layer                   │
│  (Hooks, patterns, micro-interactions)                  │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│                  Primitive Layer                         │
│  (Box, Text + Unistyles Theme Engine)                   │
└─────────────────────────────────────────────────────────┘
```

### Directory Structure

```
components/
├── ui/
│   ├── primitives/
│   │   ├── Box.tsx (existing)
│   │   └── Text.tsx (existing)
│   ├── navigation/
│   │   ├── ScreenHeader.tsx
│   │   └── FAB.tsx
│   ├── overlays/
│   │   ├── BottomSheet.tsx
│   │   └── Toast.tsx
│   ├── feedback/
│   │   ├── EmptyState.tsx
│   │   ├── LoadingState.tsx
│   │   └── ProgressBar.tsx
│   ├── inputs/
│   │   ├── Button.tsx
│   │   ├── Input.tsx (enhanced)
│   │   └── TabSelector.tsx
│   ├── display/
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   ├── Avatar.tsx
│   │   ├── Chip.tsx
│   │   ├── Divider.tsx
│   │   └── Icon.tsx
│   └── index.ts
├── layouts/
│   ├── HeaderContentLayout.tsx
│   ├── TabsContentLayout.tsx
│   └── ListDetailLayout.tsx
└── animations/
    ├── hooks/
    │   ├── useScaleAnimation.ts
    │   ├── useFadeAnimation.ts
    │   ├── useSlideAnimation.ts
    │   └── useSpringAnimation.ts
    ├── gestures/
    │   ├── useSwipeGesture.ts
    │   └── usePanGesture.ts
    └── constants.ts
```

### Design Principles

1. **Theme-First**: All styling values must come from Unistyles theme tokens
2. **Composition**: Components compose from Box and Text primitives
3. **Accessibility-First**: All components include proper accessibility props
4. **Animation Consistency**: All animations use standardized spring configurations
5. **Haptic Feedback**: Interactive elements provide tactile feedback
6. **Responsive**: Components adapt to different screen sizes using breakpoints

## Components and Interfaces

### Navigation Components

#### ScreenHeader

A standardized header component for consistent navigation patterns.

```typescript
interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  variant?: 'stack' | 'modal' | 'tab';
  showBackButton?: boolean;
  onBackPress?: () => void;
  rightActions?: ScreenHeaderAction[];
  leftActions?: ScreenHeaderAction[];
}

interface ScreenHeaderAction {
  icon: string; // Ionicons name or SF Symbol
  onPress: () => void;
  accessibilityLabel: string;
}
```

**Implementation Details**:
- Uses Box and Text primitives for layout
- Applies safe area insets automatically
- Triggers haptic feedback on back button press
- Supports custom action buttons on left/right
- Variant determines spacing and styling

#### FAB (Floating Action Button)

Primary action button with consistent positioning.

```typescript
interface FABProps {
  icon: string;
  onPress: () => void;
  label?: string; // For extended variant
  variant?: 'default' | 'extended';
  position?: 'bottom-right' | 'bottom-center';
  hideOnScroll?: boolean;
  accessibilityLabel: string;
}
```

**Implementation Details**:
- Fixed positioning with 24px offset from edges
- Avoids bottom tab bar automatically
- Scale animation on press (0.95)
- Haptic feedback on press
- Optional hide/show animation on scroll

### Overlay Components

#### BottomSheet

Modal component that slides from bottom with backdrop.

```typescript
interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  snapPoints?: string[]; // e.g., ['25%', '50%', '90%']
  enablePanDownToClose?: boolean;
}
```

**Animation Configuration**:
- Enter: SlideInDown with spring (damping: 20, stiffness: 150, mass: 0.8)
- Exit: SlideOutDown with easing (duration: 250ms)
- Backdrop: FadeIn/FadeOut (duration: 200ms)

**Implementation Details**:
- Handles keyboard avoidance on iOS and Android
- Backdrop dismisses sheet on press
- Supports custom header and footer
- Optional snap points for multi-height sheets

#### Toast

Notification system for user feedback.

```typescript
interface ToastProps {
  variant: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number; // Default: 3000ms
  onDismiss?: () => void;
}

interface ToastManager {
  show: (props: ToastProps) => void;
  dismiss: (id: string) => void;
}
```

**Animation Configuration**:
- Enter: SlideInDown from top (duration: 300ms)
- Exit: SlideOutUp (duration: 250ms)
- Supports swipe-to-dismiss gesture

**Implementation Details**:
- Queue system for multiple toasts
- Stacks with 8px spacing
- Auto-dismiss after duration
- Variant determines background color from semantic tokens

### Input Components

#### Button

Standardized button with variants and states.

```typescript
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'tertiary' | 'danger';
  size?: 'small' | 'medium' | 'large';
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
  iconPosition?: 'left' | 'right';
  children?: React.ReactNode;
  fullWidth?: boolean;
  accessibilityLabel: string;
}
```

**Size Specifications**:
- Small: height 36px, padding 12px horizontal, fontSize caption
- Medium: height 48px, padding 16px horizontal, fontSize body
- Large: height 56px, padding 24px horizontal, fontSize subheading

**Animation**:
- Press: scale to 0.95 with spring (damping: 15, stiffness: 200)
- Haptic feedback on press

**Variant Styling**:
- Primary: bg=primary, text=textOnPrimary, borderRadius=button (pill)
- Secondary: bg=surface, text=textHeading, border=border
- Tertiary: bg=transparent, text=primary
- Danger: bg=error, text=inverseText

#### Enhanced Input

Enhanced version of existing Input component with animations.

```typescript
interface InputProps extends TextInputProps {
  label?: string;
  helperText?: string;
  errorMessage?: string;
  isPassword?: boolean;
  prefixIcon?: string;
  suffixIcon?: string;
  onSuffixPress?: () => void;
  borderless?: boolean;
}
```

**Enhancements**:
- Focus animation: border color transition (duration: 200ms)
- Error state: border color changes to error, shows error message
- Helper text with tertiary color
- Prefix/suffix icon support
- Error message with errorSurface background

#### TabSelector

Enhanced version of AnimatedTabSelector with standardized API.

```typescript
interface TabSelectorProps {
  tabs: TabOption[];
  activeTabId: string;
  onTabChange: (id: string) => void;
  variant?: 'default' | 'pills';
}

interface TabOption {
  id: string;
  label: string;
  icon?: string;
}
```

**Animation Configuration**:
- Indicator: spring (damping: 20, stiffness: 250, mass: 0.8)
- Tab press: haptic feedback

### Display Components

#### Card

Container component with elevation variants.

```typescript
interface CardProps extends BoxProps {
  variant?: 'flat' | 'raised' | 'elevated';
  pressable?: boolean;
  onPress?: () => void;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}
```

**Elevation Specifications**:
- Flat: no shadow, border only
- Raised: shadowOffset {0, 1}, shadowOpacity 0.1, shadowRadius 2
- Elevated: shadowOffset {0, 4}, shadowOpacity 0.15, shadowRadius 8

**Pressable Animation**:
- Scale to 0.98 with spring (damping: 15, stiffness: 200)
- Haptic feedback on press

#### Badge

Status indicator and count display.

```typescript
interface BadgeProps {
  variant?: 'default' | 'success' | 'warning' | 'error';
  size?: 'small' | 'medium' | 'large';
  count?: number;
  dot?: boolean;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  children?: React.ReactNode;
}
```

**Size Specifications**:
- Small: height 16px, fontSize 10px, padding 4px
- Medium: height 20px, fontSize 12px, padding 6px
- Large: height 24px, fontSize 14px, padding 8px

**Count Formatting**:
- Numbers > 99 display as "99+"

#### Avatar

User representation component.

```typescript
interface AvatarProps {
  size?: 'small' | 'medium' | 'large' | 'xlarge';
  imageUri?: string;
  initials?: string;
  emoji?: string;
  backgroundColor?: ColorToken;
  showStatus?: boolean;
  statusColor?: ColorToken;
  pressable?: boolean;
  onPress?: () => void;
}
```

**Size Specifications**:
- Small: 32px
- Medium: 48px
- Large: 64px
- XLarge: 96px

**Fallback Priority**:
1. Image (if imageUri provided)
2. Emoji (if emoji provided)
3. Initials (if initials provided)
4. Default icon

#### Chip

Tag and filter component.

```typescript
interface ChipProps {
  variant?: 'default' | 'selected' | 'outlined';
  label: string;
  icon?: string;
  dismissible?: boolean;
  onPress?: () => void;
  onDismiss?: () => void;
  size?: 'small' | 'medium';
}
```

**Animation**:
- Press: scale to 0.95 with spring
- Haptic feedback on press

#### Divider

Content separator component.

```typescript
interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  thickness?: 'thin' | 'medium' | 'thick';
  spacing?: SpacingToken;
  label?: string;
}
```

**Thickness Specifications**:
- Thin: 1px
- Medium: 2px
- Thick: 4px

#### Icon

Unified icon component wrapping IconSymbol and Ionicons.

```typescript
interface IconProps {
  name: string;
  size?: 'small' | 'medium' | 'large' | 'xlarge' | number;
  color?: ColorToken;
  variant?: 'filled' | 'outlined';
  platform?: 'ios' | 'android' | 'auto';
}
```

**Size Specifications**:
- Small: 16px
- Medium: 24px
- Large: 32px
- XLarge: 48px

### Feedback Components

#### EmptyState

Zero-data scenario component.

```typescript
interface EmptyStateProps {
  icon?: string;
  emoji?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}
```

**Layout**:
- Vertically and horizontally centered
- Icon/emoji at top (size: xlarge)
- Title with heading variant
- Description with body variant, tertiary color
- Optional action button with primary variant

#### LoadingState

Asynchronous operation feedback.

```typescript
interface LoadingStateProps {
  variant?: 'overlay' | 'inline';
  size?: 'small' | 'medium' | 'large';
  message?: string;
}
```

**Variant Behavior**:
- Overlay: Full-screen with backdrop, prevents interaction
- Inline: Inline display for partial updates

#### ProgressBar

Linear progress indicator.

```typescript
interface ProgressBarProps {
  progress: number; // 0-100
  variant?: 'default' | 'calm' | 'warn' | 'over';
  height?: number;
  animated?: boolean;
  showLabel?: boolean;
}
```

**Animation**:
- Fill animates with spring (damping: 20, stiffness: 150)
- Haptic feedback at 100%

**Variant Colors**:
- Default: primary
- Calm: budgetCalm
- Warn: budgetWarn
- Over: budgetOver

#### CircularProgress

Circular progress indicator (existing AnimatedCircleProgress).

```typescript
interface CircularProgressProps {
  progress: number; // 0-100
  size?: number;
  strokeWidth?: number;
  color?: ColorToken;
  emptyColor?: ColorToken;
  useGradient?: boolean;
  gradientColors?: [ColorToken, ColorToken];
  children?: React.ReactNode;
}
```

## Data Models

### Animation Configuration

```typescript
interface SpringConfig {
  damping: number;
  stiffness: number;
  mass: number;
}

interface TimingConfig {
  duration: number;
  easing?: EasingFunction;
}

const ANIMATION_CONFIGS = {
  // Spring configurations
  spring: {
    gentle: { damping: 20, stiffness: 150, mass: 0.8 },
    snappy: { damping: 15, stiffness: 250, mass: 0.6 },
    bouncy: { damping: 10, stiffness: 200, mass: 1.0 },
  },
  // Timing configurations
  timing: {
    fast: { duration: 150 },
    normal: { duration: 250 },
    slow: { duration: 400 },
  },
  // Micro-interactions
  press: { damping: 15, stiffness: 200, mass: 0.6 },
  tab: { damping: 20, stiffness: 250, mass: 0.8 },
  card: { damping: 15, stiffness: 200, mass: 0.6 },
} as const;
```

### Theme Token Extensions

No new theme tokens are required. All components use existing semantic tokens from the Unistyles theme:

**Colors**: primary, surface, background, textHeading, textBody, inverseText, border, error, errorSurface, success, tertiary, activeTab, textOnActiveTab, textOnPrimary

**Spacing**: xs (4), sm (8), md (16), lg (24), xl (32), xxl (40)

**Radii**: small (8), input (12), card (16), button (999)

**Typography**: fontFamily (regular, medium, semibold, bold), fontSize (caption, body, subheading, heading, title, display)

### Responsive Breakpoints

Using existing Unistyles breakpoints:

```typescript
const breakpoints = {
  xs: 0,    // Phone portrait
  sm: 576,  // Phone landscape
  md: 768,  // Tablet portrait
  lg: 992,  // Tablet landscape
  xl: 1200, // Desktop
} as const;
```

### Accessibility Configuration

```typescript
interface AccessibilityConfig {
  role: AccessibilityRole;
  label: string;
  hint?: string;
  state?: AccessibilityState;
  value?: AccessibilityValue;
}

const TOUCH_TARGET_SIZE = 44; // Minimum touch target (WCAG)
```

## 

### Layout Templates

#### HeaderContentLayout

Standard screen layout with header and scrollable content.

```typescript
interface HeaderContentLayoutProps {
  title: string;
  subtitle?: string;
  headerVariant?: 'stack' | 'modal' | 'tab';
  showBackButton?: boolean;
  onBackPress?: () => void;
  headerActions?: ScreenHeaderAction[];
  refreshControl?: React.ReactElement;
  children: React.ReactNode;
}
```

**Structure**:
- ScreenHeader at top with safe area
- ScrollView for content
- Optional pull-to-refresh
- Automatic keyboard avoidance

#### TabsContentLayout

Layout with tab selector and content area.

```typescript
interface TabsContentLayoutProps {
  tabs: TabOption[];
  activeTabId: string;
  onTabChange: (id: string) => void;
  renderContent: (tabId: string) => React.ReactNode;
  header?: React.ReactNode;
}
```

**Structure**:
- Optional header
- TabSelector component
- Animated content area with fade transition
- Content switches based on active tab

#### ListDetailLayout

Master-detail pattern with list and bottom sheet.

```typescript
interface ListDetailLayoutProps {
  items: any[];
  renderItem: (item: any) => React.ReactNode;
  selectedItem: any | null;
  onSelectItem: (item: any) => void;
  onCloseDetail: () => void;
  renderDetail: (item: any) => React.ReactNode;
  header?: React.ReactNode;
}
```

**Structure**:
- Optional header
- List view (FlashList or FlatList)
- BottomSheet for detail view
- Automatic sheet open/close on selection

## Error Handling

### Component Error Boundaries

All layout templates include error boundaries to catch rendering errors:

```typescript
interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class ComponentErrorBoundary extends React.Component<Props, ErrorBoundaryState> {
  // Catches errors in child components
  // Displays EmptyState with error message
  // Provides retry action
}
```

### Animation Error Handling

Animation hooks handle errors gracefully:

```typescript
// If animation fails, component still renders without animation
// Logs error to console in development
// Falls back to static state
```

### Theme Token Validation

Components validate theme token usage:

```typescript
function validateColorToken(token: string, theme: Theme): string {
  if (!(token in theme.colors)) {
    console.warn(`Invalid color token: ${token}`);
    return theme.colors.textBody; // Fallback
  }
  return theme.colors[token];
}
```

### Accessibility Errors

Components log accessibility warnings in development:

```typescript
// Missing accessibility labels
// Insufficient color contrast
// Touch targets too small
// Missing keyboard navigation
```

### Haptic Feedback Errors

Haptic feedback failures are silently caught:

```typescript
async function triggerHaptic(style: HapticStyle) {
  try {
    await Haptics.impactAsync(style);
  } catch (error) {
    // Silently fail - haptics are enhancement, not requirement
    if (__DEV__) {
      console.warn('Haptic feedback failed:', error);
    }
  }
}
```

## Testing Strategy

### Dual Testing Approach

The UX system requires both unit tests and property-based tests for comprehensive coverage:

**Unit Tests**:
- Specific component rendering examples
- Edge cases (empty states, error states, loading states)
- User interaction flows (button press, input focus, swipe gestures)
- Integration between components
- Accessibility features (screen reader labels, touch targets)
- Theme switching (light/dark mode)

**Property-Based Tests**:
- Universal properties that hold for all inputs
- Animation behavior across random configurations
- Theme token resolution for all color/spacing values
- Responsive behavior across breakpoint ranges
- Component composition patterns

### Property-Based Testing Configuration

**Library**: Use `fast-check` for JavaScript/TypeScript property-based testing

**Configuration**:
- Minimum 100 iterations per property test
- Each test references its design document property
- Tag format: `Feature: unified-ux-system, Property {number}: {property_text}`

**Example Property Test Structure**:

```typescript
import fc from 'fast-check';

describe('Feature: unified-ux-system, Property 1: Button press animation', () => {
  it('should scale to 0.95 for any button variant', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('primary', 'secondary', 'tertiary', 'danger'),
        fc.constantFrom('small', 'medium', 'large'),
        (variant, size) => {
          // Test that button scales to 0.95 on press
          // regardless of variant or size
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

### Unit Test Coverage Areas

**Component Rendering**:
- All variants render correctly
- Props are applied correctly
- Children are rendered
- Default props work as expected

**Theme Integration**:
- Components use semantic tokens
- Theme switching updates colors
- No hardcoded values present

**Animations**:
- Animations trigger on interaction
- Animation completes successfully
- Reduced motion preference disables animations

**Accessibility**:
- Accessibility labels present
- Touch targets meet minimum size
- Screen reader navigation works
- Color contrast meets WCAG AA

**Error Handling**:
- Error boundaries catch errors
- Fallback UI displays
- Error messages are helpful

### Testing Tools

- **Jest**: Test runner
- **React Native Testing Library**: Component testing
- **fast-check**: Property-based testing
- **jest-expo**: Expo-specific testing utilities

### Test Organization

```
__tests__/
├── components/
│   ├── navigation/
│   │   ├── ScreenHeader.test.tsx
│   │   └── FAB.test.tsx
│   ├── overlays/
│   │   ├── BottomSheet.test.tsx
│   │   └── Toast.test.tsx
│   ├── inputs/
│   │   ├── Button.test.tsx
│   │   ├── Input.test.tsx
│   │   └── TabSelector.test.tsx
│   └── display/
│       ├── Card.test.tsx
│       ├── Badge.test.tsx
│       └── Avatar.test.tsx
├── animations/
│   ├── useScaleAnimation.test.ts
│   └── useSpringAnimation.test.ts
├── layouts/
│   ├── HeaderContentLayout.test.tsx
│   └── TabsContentLayout.test.tsx
└── properties/
    ├── animation-properties.test.ts
    ├── theme-properties.test.ts
    └── accessibility-properties.test.ts
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After analyzing all acceptance criteria, I identified several areas of redundancy:

**Redundancy Analysis**:

1. **Theme Token Usage**: Multiple criteria (1.4, 5.2, 6.2, 6.6, 7.3, 7.5, 8.4, 10.4, 10.6, 11.2, 12.5, 13.2, 13.6, 14.3, 16.2, 17.2, 19.3, 25.1-25.4, 25.7) all test that components use semantic tokens. These can be consolidated into comprehensive properties about color, spacing, typography, and radii token usage.

2. **Animation Configurations**: Multiple criteria (4.1, 4.2, 4.3, 5.4, 6.5, 14.4, 18.7, 19.5) test scale animations with specific values. These can be consolidated into properties about animation patterns.

3. **Haptic Feedback**: Multiple criteria (1.5, 4.6, 5.4, 6.5, 8.5, 10.7, 14.4, 15.7, 19.5, 20.7, 21.6) test haptic feedback on interactions. These can be consolidated into a property about interactive elements triggering haptics.

4. **Accessibility**: Multiple criteria (23.1, 23.2, 23.3, 23.4) test accessibility features. These can be consolidated into comprehensive accessibility properties.

5. **Reduced Motion**: Criteria 23.6 and 23.7 both test reduced motion support and can be combined.

6. **Theme Reactivity**: Criteria 25.5 and 25.6 both test theme switching and can be combined.

**Consolidated Properties**:

After reflection, I've consolidated 150+ testable criteria into 45 unique properties that provide comprehensive validation without redundancy.

### Property 1: Theme Color Token Usage

*For any* component in the UX system, all color values must come from semantic tokens in the Theme_Engine, with no hardcoded hex values or RGB values present in component styles.

**Validates: Requirements 1.4, 5.2, 6.2, 7.3, 8.4, 10.4, 11.2, 12.5, 13.2, 13.6, 14.3, 16.2, 17.2, 19.3, 25.1**

### Property 2: Theme Spacing Token Usage

*For any* component in the UX system, all margin and padding values must come from spacing tokens in the Theme_Engine (xs, sm, md, lg, xl, xxl), with no hardcoded numeric spacing values.

**Validates: Requirements 1.2, 6.6, 10.6, 25.2**

### Property 3: Theme Typography Token Usage

*For any* component in the UX system, all font family and font size values must come from typography tokens in the Theme_Engine, with no hardcoded font values.

**Validates: Requirements 25.3**

### Property 4: Theme Radii Token Usage

*For any* component in the UX system, all border radius values must come from radii tokens in the Theme_Engine (small, input, card, button), with no hardcoded border radius values.

**Validates: Requirements 7.5, 25.4**

### Property 5: Theme Reactivity

*For any* component in the UX system, when the theme changes from light to dark or dark to light, the component must update its styling reactively without requiring remount.

**Validates: Requirements 25.5, 25.6**

### Property 6: No Hardcoded Values

*For any* component in the UX system, inspecting the component's style object should reveal no hardcoded color, spacing, typography, or radii values—all must reference theme tokens.

**Validates: Requirements 25.7**

### Property 7: Screen Header Variants

*For any* Screen_Header variant (stack, modal, tab), the component must render with appropriate spacing and styling specific to that variant.

**Validates: Requirements 1.3**

### Property 8: Bottom Sheet Entry Animation

*For any* Bottom_Sheet component, when opened, the sheet must animate using SlideInDown with spring physics configuration (damping: 20, stiffness: 150, mass: 0.8).

**Validates: Requirements 2.2**

### Property 9: Bottom Sheet Exit Animation

*For any* Bottom_Sheet component, when closed, the sheet must animate using SlideOutDown with easing.

**Validates: Requirements 2.3**

### Property 10: Bottom Sheet Backdrop Animation

*For any* Bottom_Sheet component, the backdrop must animate with FadeIn on open and FadeOut on close, with duration between 200-250ms.

**Validates: Requirements 2.4**

### Property 11: Bottom Sheet Backdrop Dismissal

*For any* Bottom_Sheet component, pressing the backdrop must trigger the onClose callback.

**Validates: Requirements 2.5**

### Property 12: Bottom Sheet Keyboard Avoidance

*For any* Bottom_Sheet component on iOS or Android, when the keyboard appears, the sheet must adjust its position to avoid the keyboard.

**Validates: Requirements 2.6**

### Property 13: Button Press Animation

*For any* Button component, when pressed, the button must scale to 0.95 using spring animation (damping: 15, stiffness: 200).

**Validates: Requirements 4.1, 5.4**

### Property 14: Tab Selection Animation

*For any* TabSelector component, when a tab is selected, the indicator must animate with spring physics (damping: 20, stiffness: 250, mass: 0.8).

**Validates: Requirements 4.2, 8.2, 8.7**

### Property 15: Card Press Animation

*For any* pressable Card component, when pressed, the card must scale to 0.98 using spring animation.

**Validates: Requirements 4.3, 6.4, 6.5**

### Property 16: Animation Spring Configuration Range

*For any* animation pattern in the UX system, the spring configuration must have damping between 15-20 and stiffness between 150-250.

**Validates: Requirements 4.5**

### Property 17: Fade Animation Duration

*For any* fade animation (FadeIn, FadeOut) in the UX system, the duration must be between 200-250ms.

**Validates: Requirements 4.7**

### Property 18: Interactive Haptic Feedback

*For any* interactive component (Button, Card, TabSelector, FAB, Chip, Avatar), when pressed, the component must trigger haptic feedback using Expo Haptics.

**Validates: Requirements 1.5, 4.6, 5.4, 6.5, 8.5, 10.7, 14.4, 15.7, 19.5**

### Property 19: Button Size Variants

*For any* Button size variant (small, medium, large), the button must render with consistent padding and typography appropriate to that size.

**Validates: Requirements 5.3**

### Property 20: Button Disabled State

*For any* Button component in disabled state, the button must have reduced opacity and not trigger onPress or haptic feedback.

**Validates: Requirements 5.5**

### Property 21: Button Primary Border Radius

*For any* Button component with primary variant, the border radius must be 999 (pill-shaped).

**Validates: Requirements 5.7**

### Property 22: Card Elevation Variants

*For any* Card elevation variant (flat, raised, elevated), the card must render with appropriate shadow styling specific to that elevation level.

**Validates: Requirements 6.3**

### Property 23: Input Focus Animation

*For any* Input component, when focus is received, the border color must animate with a transition.

**Validates: Requirements 7.1, 7.2**

### Property 24: Input Error State

*For any* Input component with error state, the component must use error color from semantic tokens and display error message with errorSurface background.

**Validates: Requirements 7.3, 7.7**

### Property 25: TabSelector Equal Width Distribution

*For any* TabSelector component with 2-5 tabs, the tabs must distribute width equally across the container.

**Validates: Requirements 8.3**

### Property 26: Layout Safe Area Handling

*For any* Layout_Pattern component (HeaderContent, TabsContent, ListDetail), the layout must apply consistent safe area insets.

**Validates: Requirements 9.5**

### Property 27: Layout Keyboard Avoidance

*For any* Layout_Pattern component, when the keyboard appears, the layout must adjust to avoid the keyboard covering input fields.

**Validates: Requirements 9.7**

### Property 28: EmptyState Centering

*For any* EmptyState component, the content must be centered both vertically and horizontally within its container.

**Validates: Requirements 10.2**

### Property 29: LoadingState Overlay Interaction Prevention

*For any* LoadingState component with overlay variant, the component must prevent interaction with underlying content.

**Validates: Requirements 11.6**

### Property 30: LoadingState Size Variants

*For any* LoadingState size variant (small, medium, large), the activity indicator must render with consistent sizing appropriate to that variant.

**Validates: Requirements 11.7**

### Property 31: Toast Entry Animation

*For any* Toast component, when shown, the toast must animate with SlideInDown from top.

**Validates: Requirements 12.2**

### Property 32: Toast Exit Animation

*For any* Toast component, when dismissed, the toast must animate with SlideOutUp.

**Validates: Requirements 12.3**

### Property 33: Toast Default Duration

*For any* Toast component without explicit duration, the toast must display for 3000ms (3 seconds) before auto-dismissing.

**Validates: Requirements 12.4**

### Property 34: Toast Swipe Dismissal

*For any* Toast component, swiping the toast must trigger dismissal with exit animation.

**Validates: Requirements 12.6**

### Property 35: Toast Stacking Spacing

*For any* multiple Toast components displayed simultaneously, the toasts must stack with consistent spacing between them.

**Validates: Requirements 12.7**

### Property 36: Icon Size Variants

*For any* Icon size variant (small: 16, medium: 24, large: 32, xlarge: 48), the icon must render with the exact pixel dimensions for that variant.

**Validates: Requirements 13.3**

### Property 37: Icon Platform Resolution

*For any* Icon component, on iOS the component must use SF Symbols when available, and on Android the component must use Ionicons.

**Validates: Requirements 13.4**

### Property 38: FAB Positioning

*For any* FAB component, the component must be positioned at bottom-right with 24px offset from edges.

**Validates: Requirements 14.2**

### Property 39: FAB Tab Bar Avoidance

*For any* FAB component when bottom tab bar is present, the FAB must adjust its bottom offset to avoid overlapping the tab bar.

**Validates: Requirements 14.6**

### Property 40: FAB Scroll Hide/Show

*For any* FAB component with hideOnScroll enabled, scrolling down must hide the FAB and scrolling up must show the FAB with animation.

**Validates: Requirements 14.7**

### Property 41: ProgressBar Spring Animation

*For any* ProgressBar component, when progress value updates, the fill must animate with spring physics.

**Validates: Requirements 15.2**

### Property 42: ProgressBar Color Thresholds

*For any* ProgressBar component, the color must change based on progress thresholds (calm, warn, over variants).

**Validates: Requirements 15.3**

### Property 43: Badge Count Formatting

*For any* Badge component with count > 99, the badge must display "99+" instead of the actual number.

**Validates: Requirements 16.5**

### Property 44: Badge Pill Shape

*For any* Badge component, the border radius must create a pill shape (borderRadius: 999 or height/2).

**Validates: Requirements 16.4**

### Property 45: Divider Thickness Variants

*For any* Divider thickness variant (thin: 1px, medium: 2px, thick: 4px), the divider must render with the exact thickness for that variant.

**Validates: Requirements 17.3**

### Property 46: Divider Spacing Application

*For any* Divider component with spacing prop, the component must apply margin based on the spacing token value.

**Validates: Requirements 17.4**

### Property 47: Divider Label Layout

*For any* Divider component with label, the text must be centered with line segments on both sides.

**Validates: Requirements 17.6**

### Property 48: Divider Opacity

*For any* Divider component, the opacity must be 0.5 for subtle separation.

**Validates: Requirements 17.7**

### Property 49: Avatar Size Variants

*For any* Avatar size variant (small: 32, medium: 48, large: 64, xlarge: 96), the avatar must render with exact pixel dimensions for that variant.

**Validates: Requirements 18.1**

### Property 50: Avatar Image Circular Mask

*For any* Avatar component with imageUri, the image must be displayed with circular mask (borderRadius: 50%).

**Validates: Requirements 18.2**

### Property 51: Avatar Initials Fallback

*For any* Avatar component without imageUri but with initials, the component must display initials with background color.

**Validates: Requirements 18.3**

### Property 52: Avatar Circular Border Radius

*For any* Avatar component, the border radius must be 50% to create circular shape.

**Validates: Requirements 18.6**

### Property 53: Avatar Pressable Animation

*For any* Avatar component with pressable enabled, pressing the avatar must trigger scale animation.

**Validates: Requirements 18.7**

### Property 54: Chip Selected State

*For any* Chip component in selected state, the background color must be primary from semantic tokens.

**Validates: Requirements 19.2**

### Property 55: Chip Prefix Icon Spacing

*For any* Chip component with prefix icon, the icon must have consistent spacing from the label text.

**Validates: Requirements 19.6**

### Property 56: Chip Typography

*For any* Chip component, the text must use caption typography variant.

**Validates: Requirements 19.7**

### Property 57: Animation Hook Return Values

*For any* animation hook (useScaleAnimation, useFadeAnimation, useSlideAnimation, useSpringAnimation), the hook must return both animated style and trigger function.

**Validates: Requirements 20.5**

### Property 58: Animation Hook Configuration

*For any* animation hook, the hook must accept configurable duration and easing parameters.

**Validates: Requirements 20.6**

### Property 59: Animation Hook Haptic Integration

*For any* animation hook with haptic enabled, triggering the animation must also trigger haptic feedback.

**Validates: Requirements 20.7**

### Property 60: Swipe Gesture Direction Callback

*For any* useSwipeGesture hook, when a swipe is detected, the callback must be triggered with the swipe direction.

**Validates: Requirements 21.3**

### Property 61: Gesture Hook Threshold Configuration

*For any* gesture hook (useSwipeGesture, usePanGesture), the hook must accept configurable threshold values.

**Validates: Requirements 21.4**

### Property 62: Gesture Hook Animated Values

*For any* gesture hook, the hook must provide animated values for gesture-driven animations.

**Validates: Requirements 21.5**

### Property 63: Gesture Completion Haptic

*For any* gesture hook, when a gesture completes successfully, haptic feedback must be triggered.

**Validates: Requirements 21.6**

### Property 64: Gesture Cancellation Spring-Back

*For any* gesture hook, when a gesture is cancelled, the component must animate back to original position with spring animation.

**Validates: Requirements 21.7**

### Property 65: Responsive Hook Screen Size Updates

*For any* responsive hook (useBreakpoint, useResponsiveValue), when screen size changes, the hook must update its return value.

**Validates: Requirements 22.3**

### Property 66: Responsive Breakpoint Usage

*For any* responsive utility, the breakpoints must come from Theme_Engine (xs, sm, md, lg, xl).

**Validates: Requirements 22.4**

### Property 67: Responsive Orientation Detection

*For any* responsive utility, the utility must detect and provide current orientation (portrait/landscape).

**Validates: Requirements 22.5**

### Property 68: Accessibility Labels

*For any* interactive component in the UX system, the component must have an accessibility label.

**Validates: Requirements 23.1**

### Property 69: Accessibility Roles

*For any* Button component, the component must have accessibility role set to "button".

**Validates: Requirements 23.2**

### Property 70: Screen Reader Navigation

*For any* component in the UX system, the component must support screen reader navigation with proper focus order.

**Validates: Requirements 23.3**

### Property 71: Minimum Touch Target Size

*For any* interactive component in the UX system, the touch target must be at least 44x44 pixels.

**Validates: Requirements 23.4**

### Property 72: Reduced Motion Support

*For any* component with animations, when reduced motion preference is enabled, non-essential animations must be disabled or reduced.

**Validates: Requirements 23.6, 23.7**

