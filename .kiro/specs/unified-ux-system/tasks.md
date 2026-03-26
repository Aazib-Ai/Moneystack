# Implementation Plan: Unified UX System

## Overview

This implementation plan creates a comprehensive design system for the MoneyStack React Native Expo app, building upon the existing Unistyles theme engine. The system provides standardized components, animation patterns, navigation elements, and layout templates organized into four architectural layers: Layout Templates, Component Library, Animation & Gesture Layer, and Primitive Layer.

The implementation follows an incremental approach: first establishing the animation foundation, then building the component library from bottom to top, creating layout templates, and finally adding comprehensive testing and documentation.

## Tasks

- [x] 1. Set up directory structure and animation foundation
  - [x] 1.1 Create directory structure for components, layouts, and animations
    - Create `components/ui/navigation/`, `components/ui/overlays/`, `components/ui/feedback/`, `components/ui/inputs/`, `components/ui/display/` directories
    - Create `components/layouts/` directory
    - Create `components/animations/hooks/` and `components/animations/gestures/` directories
    - _Requirements: Architecture specification_

  - [x] 1.2 Implement animation constants and configurations
    - Create `components/animations/constants.ts` with ANIMATION_CONFIGS (spring: gentle/snappy/bouncy, timing: fast/normal/slow, micro-interactions: press/tab/card)
    - Define SpringConfig and TimingConfig interfaces
    - Export TOUCH_TARGET_SIZE constant (44px)
    - _Requirements: 4.5, 4.7_

  - [x] 1.3 Write property tests for animation configurations
    - **Property 16: Animation Spring Configuration Range**
    - **Validates: Requirements 4.5**

- [ ] 2. Implement core animation hooks
  - [x] 2.1 Create useScaleAnimation hook
    - Implement hook with configurable scale value, duration, and easing
    - Return animated style and trigger function
    - Support haptic feedback integration
    - _Requirements: 20.1, 20.5, 20.6, 20.7_

  - [x] 2.2 Create useFadeAnimation hook
    - Implement hook with configurable duration and easing
    - Return animated style and trigger function
    - Support FadeIn and FadeOut directions
    - _Requirements: 20.2, 20.5, 20.6_

  - [x] 2.3 Write property tests for animation hooks
    - **Property 57: Animation Hook Return Values**
    - **Property 58: Animation Hook Configuration**
    - **Property 59: Animation Hook Haptic Integration**
    - **Validates: Requirements 20.5, 20.6, 20.7**

  - [x] 2.3 Create useSlideAnimation hook
    - Implement hook with configurable direction (up/down/left/right), duration, and easing
    - Return animated style and trigger function
    - _Requirements: 20.3, 20.5, 20.6_

  - [x] 2.4 Create useSpringAnimation hook
    - Implement hook with configurable spring parameters (damping, stiffness, mass)
    - Return animated style and trigger function
    - _Requirements: 20.4, 20.5, 20.6_

- [x] 3. Implement gesture hooks
  - [x] 3.1 Create useSwipeGesture hook
    - Implement swipe detection with configurable threshold
    - Trigger callback with direction (up/down/left/right)
    - Provide animated values for gesture-driven animations
    - Trigger haptic feedback on gesture completion
    - Support gesture cancellation with spring-back animation
    - _Requirements: 21.1, 21.3, 21.4, 21.5, 21.6, 21.7_

  - [x] 3.2 Create usePanGesture hook
    - Implement pan gesture with configurable threshold
    - Provide animated values for draggable components
    - Trigger haptic feedback on gesture completion
    - Support gesture cancellation with spring-back animation
    - _Requirements: 21.2, 21.4, 21.5, 21.6, 21.7_

  - [x] 3.3 Write property tests for gesture hooks
    - **Property 60: Swipe Gesture Direction Callback**
    - **Property 61: Gesture Hook Threshold Configuration**
    - **Property 62: Gesture Hook Animated Values**
    - **Property 63: Gesture Completion Haptic**
    - **Property 64: Gesture Cancellation Spring-Back**
    - **Validates: Requirements 21.3, 21.4, 21.5, 21.6, 21.7**

- [x] 4. Checkpoint - Ensure animation foundation is working
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Implement display components (Icon, Divider, Badge)
  - [x] 5.1 Create Icon component
    - Implement unified icon wrapper for IconSymbol (iOS) and Ionicons (Android/cross-platform)
    - Support size variants (small: 16, medium: 24, large: 32, xlarge: 48) and custom numeric size
    - Accept color as semantic token name and resolve from theme
    - Support filled and outlined variants
    - Platform-specific resolution (SF Symbols on iOS, Ionicons on Android)
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 13.6_

  - [x] 5.2 Write property tests for Icon component
    - **Property 36: Icon Size Variants**
    - **Property 37: Icon Platform Resolution**
    - **Validates: Requirements 13.3, 13.4**

  - [x] 5.3 Create Divider component
    - Implement horizontal and vertical orientations
    - Support thickness variants (thin: 1px, medium: 2px, thick: 4px)
    - Support spacing variants using theme spacing tokens
    - Support optional label text with centered layout
    - Use border color from semantic tokens with 0.5 opacity
    - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5, 17.6, 17.7_

  - [x] 5.4 Write property tests for Divider component
    - **Property 45: Divider Thickness Variants**
    - **Property 46: Divider Spacing Application**
    - **Property 47: Divider Label Layout**
    - **Property 48: Divider Opacity**
    - **Validates: Requirements 17.3, 17.4, 17.6, 17.7**

  - [x] 5.5 Create Badge component
    - Implement variants (default, success, warning, error) using semantic tokens
    - Support size variants (small: 16px, medium: 20px, large: 24px)
    - Support numeric count with "99+" formatting for counts > 99
    - Support dot variant for simple status indication
    - Support positioning as overlay (top-right, top-left, bottom-right, bottom-left)
    - Use pill-shaped border radius (999)
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5, 16.6, 16.7_

  - [x] 5.6 Write property tests for Badge component
    - **Property 43: Badge Count Formatting**
    - **Property 44: Badge Pill Shape**
    - **Validates: Requirements 16.5, 16.4**

- [x] 6. Implement Avatar and Chip components
  - [x] 6.1 Create Avatar component
    - Implement size variants (small: 32, medium: 48, large: 64, xlarge: 96)
    - Support image display with circular mask (borderRadius: 50%)
    - Support initials fallback with background color
    - Support emoji fallback
    - Support status indicator dot overlay
    - Support pressable variant with scale animation
    - _Requirements: 18.1, 18.2, 18.3, 18.4, 18.5, 18.6, 18.7_

  - [x] 6.2 Write property tests for Avatar component
    - **Property 49: Avatar Size Variants**
    - **Property 50: Avatar Image Circular Mask**
    - **Property 51: Avatar Initials Fallback**
    - **Property 52: Avatar Circular Border Radius**
    - **Property 53: Avatar Pressable Animation**
    - **Validates: Requirements 18.1, 18.2, 18.3, 18.6, 18.7**

  - [x] 6.3 Create Chip component
    - Implement variants (default, selected, outlined)
    - Apply primary background color for selected state
    - Use small border radius from theme
    - Support dismissible variant with close icon
    - Apply scale animation (0.95) and haptic feedback on press
    - Support prefix icon with consistent spacing
    - Use caption typography variant
    - _Requirements: 19.1, 19.2, 19.3, 19.4, 19.5, 19.6, 19.7_

  - [x] 6.4 Write property tests for Chip component
    - **Property 54: Chip Selected State**
    - **Property 55: Chip Prefix Icon Spacing**
    - **Property 56: Chip Typography**
    - **Validates: Requirements 19.2, 19.6, 19.7**

- [x] 7. Implement Card component
  - [x] 7.1 Create Card component extending Box primitive
    - Apply surface background color and card border radius from theme
    - Implement elevation variants (flat: no shadow, raised: shadowOffset {0,1} opacity 0.1 radius 2, elevated: shadowOffset {0,4} opacity 0.15 radius 8)
    - Support pressable variant with scale animation (0.98) and haptic feedback
    - Use consistent padding tokens (md, lg) from theme
    - Support optional header, body, and footer sections
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7_

  - [x] 7.2 Write property tests for Card component
    - **Property 15: Card Press Animation**
    - **Property 22: Card Elevation Variants**
    - **Validates: Requirements 6.4, 6.5, 6.3**

- [x] 8. Implement Button component
  - [x] 8.1 Create Button component
    - Implement variants (primary, secondary, tertiary, danger) using semantic tokens
    - Support size variants (small: 36px, medium: 48px, large: 56px) with appropriate padding and typography
    - Apply scale animation (0.95) and haptic feedback on press
    - Support disabled state with reduced opacity (no onPress or haptic)
    - Support loading state with activity indicator
    - Use pill-shaped border radius (999) for primary actions
    - Support icon-only, text-only, and icon+text configurations
    - Support fullWidth prop
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8_

  - [x] 8.2 Write property tests for Button component
    - **Property 13: Button Press Animation**
    - **Property 19: Button Size Variants**
    - **Property 20: Button Disabled State**
    - **Property 21: Button Primary Border Radius**
    - **Validates: Requirements 5.4, 5.3, 5.5, 5.7**

- [x] 9. Implement Input component enhancement
  - [x] 9.1 Enhance existing Input component
    - Add focus animation with border color transition (duration: 200ms)
    - Support error state with error color from semantic tokens
    - Support helper text and error message display
    - Use input border radius from theme
    - Support prefix and suffix icons
    - Display error message with errorSurface background
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7_

  - [x] 9.2 Write property tests for Input component
    - **Property 23: Input Focus Animation**
    - **Property 24: Input Error State**
    - **Validates: Requirements 7.1, 7.2, 7.3, 7.7**

- [x] 10. Implement TabSelector component
  - [x] 10.1 Create TabSelector component based on AnimatedTabSelector
    - Animate indicator with spring physics (damping: 20, stiffness: 250, mass: 0.8) on tab selection
    - Support 2-5 tabs with equal width distribution
    - Use surface background and border colors from semantic tokens
    - Trigger haptic feedback on tab press
    - Support custom tab content (text, icons, or both)
    - Support variants (default, pills)
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7_

  - [x] 10.2 Write property tests for TabSelector component
    - **Property 14: Tab Selection Animation**
    - **Property 25: TabSelector Equal Width Distribution**
    - **Validates: Requirements 8.2, 8.7, 8.3**

- [x] 11. Checkpoint - Ensure core components are working
  - Ensure all tests pass, ask the user if questions arise.

- [x] 12. Implement feedback components (EmptyState, LoadingState, ProgressBar)
  - [x] 12.1 Create EmptyState component
    - Center content vertically and horizontally
    - Support optional action button with primary styling and press animation
    - Use tertiary text color for icon and description
    - Support custom icon (emoji or Ionicons) with xlarge size
    - Use consistent spacing tokens from theme
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7_

  - [x] 12.2 Write property tests for EmptyState component
    - **Property 28: EmptyState Centering**
    - **Validates: Requirements 10.2**

  - [x] 12.3 Create LoadingState component
    - Use primary color from semantic tokens for activity indicator
    - Support overlay variant with backdrop that prevents interaction
    - Support inline variant for partial screen updates
    - Support optional loading message text
    - Support size variants (small, medium, large) for activity indicator
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7_

  - [x] 12.4 Write property tests for LoadingState component
    - **Property 29: LoadingState Overlay Interaction Prevention**
    - **Property 30: LoadingState Size Variants**
    - **Validates: Requirements 11.6, 11.7**

  - [x] 12.5 Create ProgressBar component
    - Animate fill with spring physics on progress update
    - Support color variants based on progress thresholds (default: primary, calm: budgetCalm, warn: budgetWarn, over: budgetOver)
    - Support configurable height
    - Support animated prop to enable/disable animation
    - Support showLabel prop to display percentage
    - Trigger haptic feedback at 100% progress
    - _Requirements: 15.1, 15.2, 15.3, 15.6, 15.7_

  - [x] 12.6 Write property tests for ProgressBar component
    - **Property 41: ProgressBar Spring Animation**
    - **Property 42: ProgressBar Color Thresholds**
    - **Validates: Requirements 15.2, 15.3**

- [x] 13. Implement navigation components (ScreenHeader, FAB)
  - [x] 13.1 Create ScreenHeader component
    - Accept title, subtitle, back button, and action buttons as props
    - Apply consistent spacing, typography, and safe area insets
    - Support variants (stack, modal, tab) with appropriate styling
    - Use semantic tokens from theme for all colors and spacing
    - Trigger haptic feedback on back button press
    - Support optional subtitle with typography hierarchy
    - Support custom left and right action buttons
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

  - [x] 13.2 Write property tests for ScreenHeader component
    - **Property 7: Screen Header Variants**
    - **Validates: Requirements 1.3**

  - [x] 13.3 Create FAB component
    - Position at bottom-right with 24px offset from edges
    - Use primary color from semantic tokens for background
    - Apply scale animation and haptic feedback on press
    - Support extended variant with text label
    - Avoid bottom tab bar with appropriate bottom offset
    - Support hide/show animation when scrolling
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5, 14.6, 14.7_

  - [x] 13.4 Write property tests for FAB component
    - **Property 38: FAB Positioning**
    - **Property 39: FAB Tab Bar Avoidance**
    - **Property 40: FAB Scroll Hide/Show**
    - **Validates: Requirements 14.2, 14.6, 14.7**

- [-] 14. Implement overlay components (BottomSheet, Toast)
  - [x] 14.1 Create BottomSheet component
    - Animate entry with SlideInDown using spring physics (damping: 20, stiffness: 150, mass: 0.8)
    - Animate exit with SlideOutDown using easing
    - Render backdrop with FadeIn/FadeOut animations (duration: 200-250ms)
    - Close on backdrop press
    - Handle keyboard avoidance on iOS and Android
    - Support custom header content and footer actions
    - Support snap points for multi-height sheets
    - Support pan-down-to-close gesture
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_

  - [x] 14.2 Write property tests for BottomSheet component
    - **Property 8: Bottom Sheet Entry Animation**
    - **Property 9: Bottom Sheet Exit Animation**
    - **Property 10: Bottom Sheet Backdrop Animation**
    - **Property 11: Bottom Sheet Backdrop Dismissal**
    - **Property 12: Bottom Sheet Keyboard Avoidance**
    - **Validates: Requirements 2.2, 2.3, 2.4, 2.5, 2.6**

  - [x] 14.3 Create Toast component and ToastManager
    - Implement variants (success, error, info, warning) using semantic tokens
    - Animate entry with SlideInDown from top
    - Animate exit with SlideOutUp
    - Display for 3000ms by default with configurable duration
    - Support swipe-to-dismiss gesture
    - Implement queue system for multiple toasts with 8px stacking spacing
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 12.6, 12.7_

  - [x] 14.4 Write property tests for Toast component
    - **Property 31: Toast Entry Animation**
    - **Property 32: Toast Exit Animation**
    - **Property 33: Toast Default Duration**
    - **Property 34: Toast Swipe Dismissal**
    - **Property 35: Toast Stacking Spacing**
    - **Validates: Requirements 12.2, 12.3, 12.4, 12.6, 12.7**

- [ ] 15. Checkpoint - Ensure all components are working
  - Ensure all tests pass, ask the user if questions arise.

- [x] 16. Implement layout templates
  - [x] 16.1 Create HeaderContentLayout template
    - Include ScreenHeader at top with safe area
    - Include ScrollView for content
    - Support optional pull-to-refresh
    - Handle keyboard avoidance automatically
    - Apply consistent spacing and safe area handling
    - _Requirements: 9.1, 9.2, 9.5, 9.6, 9.7_

  - [x] 16.2 Write property tests for HeaderContentLayout
    - **Property 26: Layout Safe Area Handling**
    - **Property 27: Layout Keyboard Avoidance**
    - **Validates: Requirements 9.5, 9.7**

  - [x] 16.3 Create TabsContentLayout template
    - Include optional header
    - Include TabSelector component
    - Include animated content area with fade transition
    - Switch content based on active tab
    - Apply consistent spacing and safe area handling
    - _Requirements: 9.1, 9.3, 9.5_

  - [x] 16.4 Create ListDetailLayout template
    - Include optional header
    - Include list view (FlashList or FlatList)
    - Include BottomSheet for detail view
    - Automatically open/close sheet on item selection
    - Apply consistent spacing and safe area handling
    - _Requirements: 9.1, 9.4, 9.5_

- [x] 17. Implement responsive utilities
  - [x] 17.1 Create useBreakpoint hook
    - Return current breakpoint (xs, sm, md, lg, xl) from theme
    - Update when screen size changes
    - Support orientation detection (portrait/landscape)
    - Provide isTablet and isPhone boolean values
    - _Requirements: 22.1, 22.3, 22.4, 22.5, 22.6_

  - [x] 17.2 Create useResponsiveValue hook
    - Accept breakpoint-specific values
    - Return appropriate value for current breakpoint
    - Update when screen size changes
    - Support custom breakpoint definitions
    - _Requirements: 22.2, 22.3, 22.7_

  - [x] 17.3 Write property tests for responsive utilities
    - **Property 65: Responsive Hook Screen Size Updates**
    - **Property 66: Responsive Breakpoint Usage**
    - **Property 67: Responsive Orientation Detection**
    - **Validates: Requirements 22.3, 22.4, 22.5**

- [x] 18. Implement accessibility enhancements
  - [x] 18.1 Add accessibility features to all interactive components
    - Ensure all interactive components have accessibility labels
    - Apply appropriate accessibility roles (button, tab, etc.)
    - Support screen reader navigation with proper focus order
    - Ensure minimum touch target size (44x44) for interactive elements
    - Support reduced motion preference (disable/reduce non-essential animations)
    - _Requirements: 23.1, 23.2, 23.3, 23.4, 23.6, 23.7_

  - [x] 18.2 Write property tests for accessibility features
    - **Property 68: Accessibility Labels**
    - **Property 69: Accessibility Roles**
    - **Property 70: Screen Reader Navigation**
    - **Property 71: Minimum Touch Target Size**
    - **Property 72: Reduced Motion Support**
    - **Validates: Requirements 23.1, 23.2, 23.3, 23.4, 23.6, 23.7**

- [x] 19. Implement theme integration validation
  - [x] 19.1 Add theme token validation utilities
    - Create validation functions for color, spacing, typography, and radii tokens
    - Log warnings in development for invalid tokens
    - Provide fallback values for invalid tokens
    - Ensure all components use only semantic tokens from theme
    - Support light and dark theme variants
    - Ensure components update styling reactively on theme change
    - _Requirements: 25.1, 25.2, 25.3, 25.4, 25.5, 25.6, 25.7_

  - [x] 19.2 Write property tests for theme integration
    - **Property 1: Theme Color Token Usage**
    - **Property 2: Theme Spacing Token Usage**
    - **Property 3: Theme Typography Token Usage**
    - **Property 4: Theme Radii Token Usage**
    - **Property 5: Theme Reactivity**
    - **Property 6: No Hardcoded Values**
    - **Validates: Requirements 25.1, 25.2, 25.3, 25.4, 25.5, 25.6, 25.7**

- [x] 20. Create component index and exports
  - [x] 20.1 Create components/ui/index.ts with all component exports
    - Export all navigation components (ScreenHeader, FAB)
    - Export all overlay components (BottomSheet, Toast)
    - Export all feedback components (EmptyState, LoadingState, ProgressBar, CircularProgress)
    - Export all input components (Button, Input, TabSelector)
    - Export all display components (Card, Badge, Avatar, Chip, Divider, Icon)
    - Export all animation hooks and gesture hooks
    - Export animation constants
    - _Requirements: Component organization_

  - [x] 20.2 Create components/layouts/index.ts with all layout exports
    - Export HeaderContentLayout
    - Export TabsContentLayout
    - Export ListDetailLayout
    - _Requirements: Layout organization_

- [ ] 21. Add JSDoc documentation to all components
  - [ ] 21.1 Document all component props with JSDoc comments
    - Include usage examples
    - Specify which semantic tokens are accepted
    - Document animation behavior
    - Include accessibility considerations
    - Reference related components
    - Specify platform-specific behavior when applicable
    - _Requirements: 24.1, 24.2, 24.3, 24.4, 24.5, 24.6, 24.7_

- [ ] 22. Final checkpoint - Comprehensive testing and validation
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- All components must use semantic tokens from the Unistyles theme engine
- All animations must use standardized spring configurations
- All interactive elements must provide haptic feedback
- All components must include proper accessibility features
