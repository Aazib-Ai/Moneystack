# Animation Hooks

Reusable animation hooks for the Unified UX System. These hooks provide standardized animation patterns with haptic feedback support.

## Available Hooks

### useScaleAnimation

Provides a reusable scale animation for press feedback and micro-interactions. Used by Button, Card, and other interactive components.

**Validates Requirements:** 20.1, 20.5, 20.6, 20.7

#### Features

- ✅ Configurable scale value (default: 0.95)
- ✅ Configurable duration and easing
- ✅ Spring or timing animation types
- ✅ Optional haptic feedback integration
- ✅ Convenient trigger functions (scaleDown, scaleUp)
- ✅ Error handling for haptic failures

#### Basic Usage

```tsx
import { useScaleAnimation } from '@/components/animations/hooks';
import Animated from 'react-native-reanimated';
import { Pressable } from 'react-native';

function MyButton() {
  const { animatedStyle, scaleDown, scaleUp } = useScaleAnimation();

  return (
    <Animated.View style={animatedStyle}>
      <Pressable onPressIn={scaleDown} onPressOut={scaleUp}>
        <Text>Press Me</Text>
      </Pressable>
    </Animated.View>
  );
}
```

#### With Haptic Feedback

```tsx
const { animatedStyle, scaleDown, scaleUp } = useScaleAnimation({
  enableHaptics: true,
  hapticStyle: Haptics.ImpactFeedbackStyle.Light,
});
```

#### Custom Scale Value

```tsx
// For cards (subtle scale)
const { animatedStyle, scaleDown, scaleUp } = useScaleAnimation({
  scaleValue: 0.98,
});

// For tabs (scale up)
const { animatedStyle, scaleDown, scaleUp } = useScaleAnimation({
  scaleValue: 1.15,
});
```

#### Timing Animation

```tsx
const { animatedStyle, scaleDown, scaleUp } = useScaleAnimation({
  animationType: 'timing',
  duration: 200,
});
```

#### Custom Spring Configuration

```tsx
const { animatedStyle, scaleDown, scaleUp } = useScaleAnimation({
  springConfig: {
    damping: 10,
    stiffness: 300,
    mass: 0.5,
  },
});
```

---

### useFadeAnimation

Provides a reusable fade animation for visibility transitions. Used by Toast, BottomSheet backdrop, and other overlay components.

**Validates Requirements:** 20.2, 20.5, 20.6

#### Features

- ✅ Configurable duration (default: 250ms)
- ✅ FadeIn and FadeOut directions
- ✅ Configurable initial opacity
- ✅ Timing-based animation with easing
- ✅ Convenient trigger functions (fadeIn, fadeOut)

#### Basic Usage

```tsx
import { useFadeAnimation } from '@/components/animations/hooks';
import Animated from 'react-native-reanimated';

function MyOverlay({ visible }: { visible: boolean }) {
  const { animatedStyle, fadeIn, fadeOut } = useFadeAnimation();

  React.useEffect(() => {
    if (visible) {
      fadeIn();
    } else {
      fadeOut();
    }
  }, [visible, fadeIn, fadeOut]);

  return (
    <Animated.View style={animatedStyle}>
      <Text>Overlay Content</Text>
    </Animated.View>
  );
}
```

#### Custom Duration

```tsx
// Fast fade (150ms)
const { animatedStyle, fadeIn, fadeOut } = useFadeAnimation({
  duration: 150,
});

// Slow fade (400ms)
const { animatedStyle, fadeIn, fadeOut } = useFadeAnimation({
  duration: 400,
});
```

#### Using Timing Config

```tsx
import { ANIMATION_CONFIGS } from '@/components/animations/constants';

// Use predefined timing config
const { animatedStyle, fadeIn, fadeOut } = useFadeAnimation({
  timingConfig: ANIMATION_CONFIGS.timing.fast, // 150ms
});
```

#### Custom Initial Opacity

```tsx
// Start at 50% opacity
const { animatedStyle, fadeIn, fadeOut } = useFadeAnimation({
  initialOpacity: 0.5,
});

// Start fully visible
const { animatedStyle, fadeIn, fadeOut } = useFadeAnimation({
  initialOpacity: 1,
});
```

#### Using Trigger Function

```tsx
const { animatedStyle, trigger } = useFadeAnimation();

// Fade in
trigger('FadeIn');

// Fade out
trigger('FadeOut');
```

---

### useSpringAnimation

Provides a reusable spring animation with configurable physics parameters. Used for custom animations that require fine-tuned spring behavior.

**Validates Requirements:** 20.4, 20.5, 20.6

#### Features

- ✅ Configurable spring parameters (damping, stiffness, mass)
- ✅ Multiple animation properties (opacity, scale, translateX, translateY, rotate)
- ✅ Spring configuration presets
- ✅ Configurable initial value
- ✅ getValue function to read current value
- ✅ Flexible and composable

#### Basic Usage

```tsx
import { useSpringAnimation } from '@/components/animations/hooks';
import Animated from 'react-native-reanimated';
import { Pressable } from 'react-native';

function MyComponent() {
  const { animatedStyle, trigger } = useSpringAnimation({
    property: 'opacity',
    initialValue: 1,
  });

  return (
    <Animated.View style={animatedStyle}>
      <Pressable onPress={() => trigger(0)}>
        <Text>Fade Out</Text>
      </Pressable>
    </Animated.View>
  );
}
```

#### Scale Animation

```tsx
const { animatedStyle, trigger } = useSpringAnimation({
  property: 'scale',
  initialValue: 1,
  damping: 15,
  stiffness: 200,
  mass: 0.6,
});

// Scale down on press
trigger(0.95);

// Scale back up
trigger(1);
```

#### Slide Animation

```tsx
// Vertical slide
const { animatedStyle, trigger } = useSpringAnimation({
  property: 'translateY',
  initialValue: 0,
  springConfig: ANIMATION_CONFIGS.spring.gentle,
});

// Slide down 100 pixels
trigger(100);

// Slide back up
trigger(0);

// Horizontal slide
const { animatedStyle, trigger } = useSpringAnimation({
  property: 'translateX',
  initialValue: 0,
});

// Slide right 50 pixels
trigger(50);
```

#### Rotation Animation

```tsx
const { animatedStyle, trigger } = useSpringAnimation({
  property: 'rotate',
  initialValue: 0,
  springConfig: ANIMATION_CONFIGS.spring.bouncy,
});

// Rotate 180 degrees
trigger(180);

// Rotate 360 degrees
trigger(360);

// Reset
trigger(0);
```

#### Using Preset Spring Configurations

```tsx
import { ANIMATION_CONFIGS } from '@/components/animations/constants';

// Gentle spring (smooth, soft animations)
const gentle = useSpringAnimation({
  property: 'scale',
  springConfig: ANIMATION_CONFIGS.spring.gentle,
});

// Snappy spring (quick, responsive animations)
const snappy = useSpringAnimation({
  property: 'scale',
  springConfig: ANIMATION_CONFIGS.spring.snappy,
});

// Bouncy spring (playful animations with bounce)
const bouncy = useSpringAnimation({
  property: 'scale',
  springConfig: ANIMATION_CONFIGS.spring.bouncy,
});
```

#### Custom Spring Parameters

```tsx
const { animatedStyle, trigger } = useSpringAnimation({
  property: 'scale',
  damping: 10,      // Lower damping = more oscillation
  stiffness: 300,   // Higher stiffness = faster animation
  mass: 1.0,        // Higher mass = more momentum
});
```

#### Reading Current Value

```tsx
const { animatedStyle, trigger, getValue } = useSpringAnimation({
  property: 'opacity',
  initialValue: 1,
});

// Get current value
const currentOpacity = getValue();
console.log('Current opacity:', currentOpacity);
```

---

## Configuration Options

### UseScaleAnimationConfig

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `scaleValue` | `number` | `0.95` | Target scale value (e.g., 0.95 for button press, 0.98 for card press) |
| `duration` | `number` | `150` | Animation duration in milliseconds (only for timing animations) |
| `animationType` | `'spring' \| 'timing'` | `'spring'` | Animation type: spring for physics-based or timing for duration-based |
| `springConfig` | `SpringConfig` | `ANIMATION_CONFIGS.press` | Spring configuration (only for spring animations) |
| `enableHaptics` | `boolean` | `false` | Whether to trigger haptic feedback when animation is triggered |
| `hapticStyle` | `Haptics.ImpactFeedbackStyle` | `Light` | Haptic feedback style |

### Return Value

| Property | Type | Description |
|----------|------|-------------|
| `animatedStyle` | `AnimatedStyle` | Animated style object to apply to Animated.View |
| `trigger` | `(scaleDown: boolean) => void` | Trigger function to start the scale animation |
| `scaleDown` | `() => void` | Convenience function to trigger scale down animation |
| `scaleUp` | `() => void` | Convenience function to trigger scale up (back to normal) animation |

### UseFadeAnimationConfig

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `duration` | `number` | `250` | Animation duration in milliseconds |
| `timingConfig` | `TimingConfig` | `ANIMATION_CONFIGS.timing.normal` | Timing configuration for the animation |
| `initialOpacity` | `number` | `0` | Initial opacity value |

### UseFadeAnimationReturn

| Property | Type | Description |
|----------|------|-------------|
| `animatedStyle` | `AnimatedStyle` | Animated style object to apply to Animated.View |
| `trigger` | `(direction: FadeDirection) => void` | Trigger function to start the fade animation |
| `fadeIn` | `() => void` | Convenience function to trigger fade in animation |
| `fadeOut` | `() => void` | Convenience function to trigger fade out animation |

### UseSpringAnimationConfig

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `damping` | `number` | `15` | Spring damping - controls how quickly the spring settles (higher = less oscillation) |
| `stiffness` | `number` | `200` | Spring stiffness - controls the spring's strength (higher = faster animation) |
| `mass` | `number` | `0.6` | Spring mass - controls the weight of the animated object (higher = slower with more momentum) |
| `springConfig` | `SpringConfig` | `undefined` | Spring configuration preset (overrides individual damping/stiffness/mass if provided) |
| `initialValue` | `number` | `0` | Initial value for the animated property |
| `property` | `'opacity' \| 'scale' \| 'translateX' \| 'translateY' \| 'rotate'` | `'opacity'` | Property to animate |

### UseSpringAnimationReturn

| Property | Type | Description |
|----------|------|-------------|
| `animatedStyle` | `AnimatedStyle` | Animated style object to apply to Animated.View |
| `trigger` | `(targetValue: number) => void` | Trigger function to animate to a target value |
| `getValue` | `() => number` | Get the current value of the animated property |

## Common Use Cases

### Button Press (Default)

```tsx
const { animatedStyle, scaleDown, scaleUp } = useScaleAnimation();
// Scales to 0.95 with spring animation
```

### Card Press (Subtle)

```tsx
const { animatedStyle, scaleDown, scaleUp } = useScaleAnimation({
  scaleValue: 0.98,
  enableHaptics: true,
});
```

### Tab Selection (Scale Up)

```tsx
const { animatedStyle, scaleDown, scaleUp } = useScaleAnimation({
  scaleValue: 1.15,
  springConfig: ANIMATION_CONFIGS.tab,
});
```

### Quick Feedback (Timing)

```tsx
const { animatedStyle, scaleDown, scaleUp } = useScaleAnimation({
  animationType: 'timing',
  duration: 100,
  enableHaptics: true,
});
```

### Toast Fade In/Out (Default)

```tsx
const { animatedStyle, fadeIn, fadeOut } = useFadeAnimation();
// Fades with 250ms duration
```

### BottomSheet Backdrop (Fast)

```tsx
const { animatedStyle, fadeIn, fadeOut } = useFadeAnimation({
  duration: 200,
});
```

### Modal Overlay (Slow)

```tsx
const { animatedStyle, fadeIn, fadeOut } = useFadeAnimation({
  timingConfig: ANIMATION_CONFIGS.timing.slow, // 400ms
});
```

### Conditional Visibility

```tsx
const { animatedStyle, fadeIn, fadeOut } = useFadeAnimation();

React.useEffect(() => {
  if (isVisible) {
    fadeIn();
  } else {
    fadeOut();
  }
}, [isVisible, fadeIn, fadeOut]);
```

### Custom Spring Animation for Button

```tsx
const { animatedStyle, trigger } = useSpringAnimation({
  property: 'scale',
  initialValue: 1,
  springConfig: ANIMATION_CONFIGS.press,
});

// On press
<Pressable
  onPressIn={() => trigger(0.95)}
  onPressOut={() => trigger(1)}
>
  <Animated.View style={animatedStyle}>
    <Text>Press Me</Text>
  </Animated.View>
</Pressable>
```

### Slide Panel Animation

```tsx
const { animatedStyle, trigger } = useSpringAnimation({
  property: 'translateX',
  initialValue: -300, // Start off-screen
  springConfig: ANIMATION_CONFIGS.spring.gentle,
});

// Slide in
trigger(0);

// Slide out
trigger(-300);
```

### Rotate Icon Animation

```tsx
const { animatedStyle, trigger } = useSpringAnimation({
  property: 'rotate',
  initialValue: 0,
  damping: 20,
  stiffness: 250,
});

// Rotate 180 degrees
trigger(180);
```

## Testing

The hooks include comprehensive unit tests covering:

**useScaleAnimation:**
- ✅ Hook initialization and return values
- ✅ Scale animation behavior (scaleDown, scaleUp, trigger)
- ✅ Animation type configuration (spring vs timing)
- ✅ Haptic feedback integration
- ✅ Edge cases (scale value of 1, values > 1, very small values)
- ✅ Multiple rapid calls
- ✅ Error handling for haptic failures

**useFadeAnimation:**
- ✅ Hook initialization and return values
- ✅ Fade animation behavior (fadeIn, fadeOut, trigger)
- ✅ Duration configuration
- ✅ Initial opacity configuration
- ✅ Edge cases (zero duration, custom initial opacity)
- ✅ Multiple rapid calls

**useSpringAnimation:**
- ✅ Hook initialization and return values
- ✅ Spring parameter configuration (damping, stiffness, mass)
- ✅ Spring configuration presets
- ✅ Property animation (opacity, scale, translateX, translateY, rotate)
- ✅ Trigger function with various target values
- ✅ getValue function
- ✅ Edge cases (extreme values, zero parameters)
- ✅ Multiple rapid calls
- ✅ Real-world usage scenarios

Run tests:

```bash
npm test -- __tests__/use-scale-animation.test.ts
npm test -- __tests__/use-fade-animation.test.ts
npm test -- __tests__/use-spring-animation.test.ts
```

## Examples

See example files for complete working examples:

**useScaleAnimation.example.tsx:**
1. Basic button with scale animation
2. Button with haptic feedback
3. Card with subtle scale animation
4. Timing animation instead of spring
5. Custom spring configuration
6. Using trigger function directly

**useFadeAnimation.example.tsx:**
1. Basic fade in/out
2. Custom duration
3. Conditional visibility
4. Using timing configs
5. Custom initial opacity

**useSpringAnimation.example.tsx:**
1. Opacity animation
2. Scale animation for button press
3. Slide animation with translateY
4. Horizontal slide with translateX
5. Rotation animation
6. Custom spring parameters
7. Using preset spring configurations

## Related

- [Animation Constants](../constants.ts) - Standardized animation configurations
- [Design Document](.kiro/specs/unified-ux-system/design.md) - Full UX system design
- [Requirements](.kiro/specs/unified-ux-system/requirements.md) - Requirements 20.1-20.7
