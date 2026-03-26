# Gesture Hooks

Reusable gesture detection hooks for swipe and pan interactions with haptic feedback support.

## Overview

The gesture hooks provide standardized patterns for detecting and handling user gestures in the MoneyStack app. They integrate with `react-native-gesture-handler` for gesture detection and `react-native-reanimated` for smooth animations.

## Available Hooks

### useSwipeGesture

Detects swipe gestures in four directions (up, down, left, right) with configurable threshold and haptic feedback.

**Use Cases:**
- Swipe-to-dismiss modals and toasts
- Swipe navigation between screens
- Swipe-to-delete list items
- Directional gesture controls

**Example:**
```tsx
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { useSwipeGesture } from '@/components/animations/gestures';

function SwipeableCard() {
  const { gesture, animatedStyle } = useSwipeGesture({
    onSwipe: (direction) => {
      console.log('Swiped:', direction);
      if (direction === 'left') {
        dismissCard();
      }
    },
    threshold: 100,
    enableHaptics: true,
  });

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={animatedStyle}>
        <Text>Swipe me left to dismiss</Text>
      </Animated.View>
    </GestureDetector>
  );
}
```

**Configuration Options:**
- `onSwipe`: Callback triggered with direction when swipe is detected
- `threshold`: Minimum distance in pixels to trigger swipe (default: 50)
- `enableHaptics`: Whether to trigger haptic feedback (default: true)
- `hapticStyle`: Haptic feedback intensity (default: Light)
- `springConfig`: Spring configuration for cancellation animation
- `enableAnimatedValues`: Whether to provide animated translation values (default: true)

### usePanGesture

Detects pan (drag) gestures for draggable components with configurable threshold and haptic feedback.

**Use Cases:**
- Draggable bottom sheets
- Drag-to-reorder lists
- Interactive sliders and controls
- Draggable floating elements

**Example:**
```tsx
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { usePanGesture } from '@/components/animations/gestures';

function DraggableSheet() {
  const { gesture, animatedStyle } = usePanGesture({
    onPanComplete: (x, y) => {
      if (y > 200) {
        dismissSheet();
      }
    },
    springBackOnEnd: true,
  });

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.sheet, animatedStyle]}>
        <Text>Drag me down to dismiss</Text>
      </Animated.View>
    </GestureDetector>
  );
}
```

**Configuration Options:**
- `onPanComplete`: Callback with final translation when pan gesture completes
- `onPanUpdate`: Callback with current translation during pan
- `threshold`: Minimum distance to activate pan (default: 10)
- `enableHaptics`: Whether to trigger haptic feedback (default: true)
- `hapticStyle`: Haptic feedback intensity (default: Light)
- `springConfig`: Spring configuration for spring-back animation
- `enableAnimatedValues`: Whether to provide animated translation values (default: true)
- `springBackOnEnd`: Automatically spring back to origin on gesture end (default: true)
- `minVelocity`: Minimum velocity to consider gesture completed (default: 0)

## Common Patterns

### Swipe-to-Dismiss Toast

```tsx
const { gesture, animatedStyle } = useSwipeGesture({
  onSwipe: (direction) => {
    if (direction === 'up') {
      dismissToast();
    }
  },
  threshold: 50,
  enableHaptics: true,
});
```

### Horizontal Draggable Component

```tsx
const { gesture, translationX } = usePanGesture({
  onPanUpdate: (x, y) => {
    updateSliderValue(x);
  },
  springBackOnEnd: false,
});

const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ translateX: translationX.value }],
}));
```

### Vertical Bottom Sheet

```tsx
const { gesture, animatedStyle } = usePanGesture({
  onPanComplete: (x, y) => {
    if (y > dismissThreshold) {
      dismissSheet();
    }
  },
  springBackOnEnd: true,
});
```

## Integration with Reanimated

Both hooks provide `translationX` and `translationY` shared values that can be used for custom animations:

```tsx
const { gesture, translationX, translationY } = useSwipeGesture({
  onSwipe: handleSwipe,
});

const customAnimatedStyle = useAnimatedStyle(() => {
  return {
    opacity: interpolate(
      translationX.value,
      [-100, 0, 100],
      [0, 1, 0]
    ),
    transform: [
      { translateX: translationX.value },
      { scale: interpolate(
        Math.abs(translationX.value),
        [0, 100],
        [1, 0.8]
      )},
    ],
  };
});
```

## Haptic Feedback

Both hooks integrate with Expo Haptics to provide tactile feedback:

- **Swipe Gesture**: Haptic feedback triggers when swipe completes successfully
- **Pan Gesture**: Haptic feedback triggers when pan gesture ends

Haptic feedback can be disabled or customized:

```tsx
// Disable haptics
useSwipeGesture({ onSwipe, enableHaptics: false });

// Use stronger haptic feedback
usePanGesture({ 
  enableHaptics: true,
  hapticStyle: Haptics.ImpactFeedbackStyle.Medium 
});
```

## Spring-Back Animation

When a gesture is cancelled (doesn't meet threshold), the component automatically springs back to its original position using the configured spring animation:

```tsx
// Custom spring configuration
const { gesture, animatedStyle } = useSwipeGesture({
  onSwipe: handleSwipe,
  springConfig: {
    damping: 20,
    stiffness: 150,
    mass: 0.8,
  },
});
```

## Testing

Property-based tests validate:
- Direction callback triggering (Property 60)
- Threshold configuration (Property 61)
- Animated values provision (Property 62)
- Haptic feedback integration (Property 63)
- Spring-back animation (Property 64)

See `__tests__/gesture-hooks.property.test.ts` for comprehensive test coverage.

## Requirements Validation

- **Requirement 21.1**: Swipe gesture detection with configurable threshold ✓
- **Requirement 21.2**: Pan gesture with configurable threshold ✓
- **Requirement 21.3**: Swipe direction callback ✓
- **Requirement 21.4**: Configurable threshold values ✓
- **Requirement 21.5**: Animated values for gesture-driven animations ✓
- **Requirement 21.6**: Haptic feedback on gesture completion ✓
- **Requirement 21.7**: Gesture cancellation with spring-back animation ✓
