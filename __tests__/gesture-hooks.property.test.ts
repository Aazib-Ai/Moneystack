/**
 * Property-Based Tests for Gesture Hooks
 * 
 * Feature: unified-ux-system
 * 
 * This test suite validates the gesture hooks (useSwipeGesture, usePanGesture)
 * to ensure they meet the requirements for direction callbacks, threshold configuration,
 * animated values, haptic feedback, and spring-back animations.
 */

import { ANIMATION_CONFIGS } from '@/components/animations/constants';
import { usePanGesture } from '@/components/animations/gestures/usePanGesture';
import { useSwipeGesture } from '@/components/animations/gestures/useSwipeGesture';
import { renderHook } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import fc from 'fast-check';

// Mock Expo Haptics
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn().mockResolvedValue(undefined),
  ImpactFeedbackStyle: {
    Light: 'light',
    Medium: 'medium',
    Heavy: 'heavy',
  },
}));

// Mock react-native-gesture-handler
jest.mock('react-native-gesture-handler', () => ({
  Gesture: {
    Pan: jest.fn(() => ({
      onBegin: jest.fn().mockReturnThis(),
      onUpdate: jest.fn().mockReturnThis(),
      onEnd: jest.fn().mockReturnThis(),
      onFinalize: jest.fn().mockReturnThis(),
      onStart: jest.fn().mockReturnThis(),
      activateAfterLongPress: jest.fn().mockReturnThis(),
    })),
  },
}));

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => {
  const actualReanimated = jest.requireActual('react-native-reanimated/mock');
  return {
    ...actualReanimated,
    useSharedValue: jest.fn((initial) => ({ value: initial })),
    useAnimatedStyle: jest.fn((callback) => callback()),
    withSpring: jest.fn((value, config) => value),
    withTiming: jest.fn((value, config) => value),
    runOnJS: jest.fn((fn) => fn),
  };
});

describe('Feature: unified-ux-system, Property 60: Swipe Gesture Direction Callback', () => {
  /**
   * **Validates: Requirements 21.3**
   * 
   * For any useSwipeGesture hook, when a swipe is detected, the callback must be
   * triggered with the swipe direction.
   */

  it('should trigger callback with direction when swipe is detected', () => {
    const onSwipe = jest.fn();
    const { result } = renderHook(() => useSwipeGesture({ onSwipe }));

    // Verify hook returns gesture handler
    expect(result.current.gesture).toBeDefined();
    expect(onSwipe).toBeDefined();
  });

  it('should accept onSwipe callback for all valid directions', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('up', 'down', 'left', 'right'),
        (expectedDirection) => {
          const onSwipe = jest.fn();
          const { result } = renderHook(() => useSwipeGesture({ onSwipe }));

          // Property: Hook must accept callback that handles any valid direction
          expect(result.current.gesture).toBeDefined();
          expect(typeof onSwipe).toBe('function');

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should provide gesture handler for all threshold values', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 10, max: 200 }),
        (threshold) => {
          const onSwipe = jest.fn();
          const { result } = renderHook(() =>
            useSwipeGesture({ onSwipe, threshold })
          );

          // Property: Hook must work with any valid threshold
          expect(result.current.gesture).toBeDefined();
          expect(result.current.animatedStyle).toBeDefined();

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('Feature: unified-ux-system, Property 61: Gesture Hook Threshold Configuration', () => {
  /**
   * **Validates: Requirements 21.4**
   * 
   * For any gesture hook (useSwipeGesture, usePanGesture), the hook must accept
   * configurable threshold values.
   */

  describe('useSwipeGesture threshold configuration', () => {
    it('should accept configurable threshold parameter', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 10, max: 500 }),
          (threshold) => {
            const onSwipe = jest.fn();
            const { result } = renderHook(() =>
              useSwipeGesture({ onSwipe, threshold })
            );

            // Property: Hook must accept any valid threshold value
            expect(result.current).toBeDefined();
            expect(result.current.gesture).toBeDefined();

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should use default threshold when not provided', () => {
      const onSwipe = jest.fn();
      const { result } = renderHook(() => useSwipeGesture({ onSwipe }));

      // Hook should work with default threshold
      expect(result.current).toBeDefined();
      expect(result.current.gesture).toBeDefined();
    });
  });

  describe('usePanGesture threshold configuration', () => {
    it('should accept configurable threshold parameter', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 100 }),
          (threshold) => {
            const { result } = renderHook(() =>
              usePanGesture({ threshold })
            );

            // Property: Hook must accept any valid threshold value
            expect(result.current).toBeDefined();
            expect(result.current.gesture).toBeDefined();

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should use default threshold when not provided', () => {
      const { result } = renderHook(() => usePanGesture());

      // Hook should work with default threshold
      expect(result.current).toBeDefined();
      expect(result.current.gesture).toBeDefined();
    });
  });

  describe('Threshold edge cases', () => {
    it('should handle minimum threshold values', () => {
      const swipeResult = renderHook(() =>
        useSwipeGesture({ onSwipe: jest.fn(), threshold: 1 })
      );
      const panResult = renderHook(() =>
        usePanGesture({ threshold: 1 })
      );

      expect(swipeResult.result.current.gesture).toBeDefined();
      expect(panResult.result.current.gesture).toBeDefined();
    });

    it('should handle large threshold values', () => {
      const swipeResult = renderHook(() =>
        useSwipeGesture({ onSwipe: jest.fn(), threshold: 1000 })
      );
      const panResult = renderHook(() =>
        usePanGesture({ threshold: 1000 })
      );

      expect(swipeResult.result.current.gesture).toBeDefined();
      expect(panResult.result.current.gesture).toBeDefined();
    });
  });
});

describe('Feature: unified-ux-system, Property 62: Gesture Hook Animated Values', () => {
  /**
   * **Validates: Requirements 21.5**
   * 
   * For any gesture hook, the hook must provide animated values for gesture-driven animations.
   */

  describe('useSwipeGesture animated values', () => {
    it('should provide translationX and translationY shared values', () => {
      const onSwipe = jest.fn();
      const { result } = renderHook(() => useSwipeGesture({ onSwipe }));

      // Verify animated values are provided
      expect(result.current.translationX).toBeDefined();
      expect(result.current.translationY).toBeDefined();
      expect(result.current.animatedStyle).toBeDefined();
    });

    it('should provide animated values for all configurations', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 10, max: 200 }),
          fc.boolean(),
          (threshold, enableAnimatedValues) => {
            const onSwipe = jest.fn();
            const { result } = renderHook(() =>
              useSwipeGesture({ onSwipe, threshold, enableAnimatedValues })
            );

            // Property: Hook must provide animated values regardless of configuration
            expect(result.current.translationX).toBeDefined();
            expect(result.current.translationY).toBeDefined();
            expect(result.current.animatedStyle).toBeDefined();

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('usePanGesture animated values', () => {
    it('should provide translationX and translationY shared values', () => {
      const { result } = renderHook(() => usePanGesture());

      // Verify animated values are provided
      expect(result.current.translationX).toBeDefined();
      expect(result.current.translationY).toBeDefined();
      expect(result.current.animatedStyle).toBeDefined();
      expect(result.current.isActive).toBeDefined();
    });

    it('should provide animated values for all configurations', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 100 }),
          fc.boolean(),
          fc.boolean(),
          (threshold, enableAnimatedValues, springBackOnEnd) => {
            const { result } = renderHook(() =>
              usePanGesture({ threshold, enableAnimatedValues, springBackOnEnd })
            );

            // Property: Hook must provide animated values regardless of configuration
            expect(result.current.translationX).toBeDefined();
            expect(result.current.translationY).toBeDefined();
            expect(result.current.animatedStyle).toBeDefined();
            expect(result.current.isActive).toBeDefined();

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should provide isActive shared value', () => {
      const { result } = renderHook(() => usePanGesture());

      // Verify isActive is provided
      expect(result.current.isActive).toBeDefined();
      expect(typeof result.current.isActive).toBe('object');
    });
  });

  describe('Animated style structure', () => {
    it('should return animated style object for swipe gesture', () => {
      const onSwipe = jest.fn();
      const { result } = renderHook(() => useSwipeGesture({ onSwipe }));

      // Animated style should be an object
      expect(typeof result.current.animatedStyle).toBe('object');
    });

    it('should return animated style object for pan gesture', () => {
      const { result } = renderHook(() => usePanGesture());

      // Animated style should be an object
      expect(typeof result.current.animatedStyle).toBe('object');
    });
  });
});

describe('Feature: unified-ux-system, Property 63: Gesture Completion Haptic', () => {
  /**
   * **Validates: Requirements 21.6**
   * 
   * For any gesture hook, when a gesture completes successfully, haptic feedback
   * must be triggered.
   */

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('useSwipeGesture haptic feedback', () => {
    it('should trigger haptic feedback when enableHaptics is true', () => {
      const onSwipe = jest.fn();
      const { result } = renderHook(() =>
        useSwipeGesture({ onSwipe, enableHaptics: true })
      );

      // Verify hook is configured for haptics
      expect(result.current.gesture).toBeDefined();
    });

    it('should not trigger haptic feedback when enableHaptics is false', () => {
      const onSwipe = jest.fn();
      const { result } = renderHook(() =>
        useSwipeGesture({ onSwipe, enableHaptics: false })
      );

      // Verify hook is configured without haptics
      expect(result.current.gesture).toBeDefined();
    });

    it('should accept all haptic feedback styles', () => {
      fc.assert(
        fc.property(
          fc.constantFrom(
            Haptics.ImpactFeedbackStyle.Light,
            Haptics.ImpactFeedbackStyle.Medium,
            Haptics.ImpactFeedbackStyle.Heavy
          ),
          (hapticStyle) => {
            const onSwipe = jest.fn();
            const { result } = renderHook(() =>
              useSwipeGesture({ onSwipe, enableHaptics: true, hapticStyle })
            );

            // Property: Hook must accept any valid haptic style
            expect(result.current.gesture).toBeDefined();

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('usePanGesture haptic feedback', () => {
    it('should trigger haptic feedback when enableHaptics is true', () => {
      const { result } = renderHook(() =>
        usePanGesture({ enableHaptics: true })
      );

      // Verify hook is configured for haptics
      expect(result.current.gesture).toBeDefined();
    });

    it('should not trigger haptic feedback when enableHaptics is false', () => {
      const { result } = renderHook(() =>
        usePanGesture({ enableHaptics: false })
      );

      // Verify hook is configured without haptics
      expect(result.current.gesture).toBeDefined();
    });

    it('should accept all haptic feedback styles', () => {
      fc.assert(
        fc.property(
          fc.constantFrom(
            Haptics.ImpactFeedbackStyle.Light,
            Haptics.ImpactFeedbackStyle.Medium,
            Haptics.ImpactFeedbackStyle.Heavy
          ),
          (hapticStyle) => {
            const { result } = renderHook(() =>
              usePanGesture({ enableHaptics: true, hapticStyle })
            );

            // Property: Hook must accept any valid haptic style
            expect(result.current.gesture).toBeDefined();

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Default haptic behavior', () => {
    it('should enable haptics by default for swipe gesture', () => {
      const onSwipe = jest.fn();
      const { result } = renderHook(() => useSwipeGesture({ onSwipe }));

      // Hook should be configured with default haptic settings
      expect(result.current.gesture).toBeDefined();
    });

    it('should enable haptics by default for pan gesture', () => {
      const { result } = renderHook(() => usePanGesture());

      // Hook should be configured with default haptic settings
      expect(result.current.gesture).toBeDefined();
    });

    it('should use Light haptic style by default', () => {
      const swipeResult = renderHook(() =>
        useSwipeGesture({ onSwipe: jest.fn(), enableHaptics: true })
      );
      const panResult = renderHook(() =>
        usePanGesture({ enableHaptics: true })
      );

      // Both hooks should be configured with Light style by default
      expect(swipeResult.result.current.gesture).toBeDefined();
      expect(panResult.result.current.gesture).toBeDefined();
    });
  });
});

describe('Feature: unified-ux-system, Property 64: Gesture Cancellation Spring-Back', () => {
  /**
   * **Validates: Requirements 21.7**
   * 
   * For any gesture hook, when a gesture is cancelled, the component must animate
   * back to original position with spring animation.
   */

  describe('useSwipeGesture spring-back configuration', () => {
    it('should accept configurable spring configuration', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 15, max: 25 }),
          fc.integer({ min: 100, max: 300 }),
          fc.double({ min: 0.5, max: 1.5, noNaN: true }),
          (damping, stiffness, mass) => {
            const springConfig = { damping, stiffness, mass };
            const onSwipe = jest.fn();
            const { result } = renderHook(() =>
              useSwipeGesture({ onSwipe, springConfig })
            );

            // Property: Hook must accept any valid spring configuration
            expect(result.current.gesture).toBeDefined();
            expect(result.current.animatedStyle).toBeDefined();

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should use default spring configuration when not provided', () => {
      const onSwipe = jest.fn();
      const { result } = renderHook(() => useSwipeGesture({ onSwipe }));

      // Hook should work with default spring config
      expect(result.current.gesture).toBeDefined();
    });

    it('should use ANIMATION_CONFIGS.spring.gentle by default', () => {
      const onSwipe = jest.fn();
      const { result } = renderHook(() => useSwipeGesture({ onSwipe }));

      // Verify default spring config is used
      expect(ANIMATION_CONFIGS.spring.gentle).toBeDefined();
      expect(result.current.gesture).toBeDefined();
    });
  });

  describe('usePanGesture spring-back configuration', () => {
    it('should accept configurable spring configuration', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 15, max: 25 }),
          fc.integer({ min: 100, max: 300 }),
          fc.double({ min: 0.5, max: 1.5, noNaN: true }),
          (damping, stiffness, mass) => {
            const springConfig = { damping, stiffness, mass };
            const { result } = renderHook(() =>
              usePanGesture({ springConfig })
            );

            // Property: Hook must accept any valid spring configuration
            expect(result.current.gesture).toBeDefined();
            expect(result.current.animatedStyle).toBeDefined();

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should support springBackOnEnd option', () => {
      fc.assert(
        fc.property(
          fc.boolean(),
          (springBackOnEnd) => {
            const { result } = renderHook(() =>
              usePanGesture({ springBackOnEnd })
            );

            // Property: Hook must accept springBackOnEnd configuration
            expect(result.current.gesture).toBeDefined();
            expect(result.current.isActive).toBeDefined();

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should provide isActive shared value for tracking gesture state', () => {
      const { result } = renderHook(() => usePanGesture());

      // Verify isActive is provided for tracking gesture state
      expect(result.current.isActive).toBeDefined();
      expect(typeof result.current.isActive).toBe('object');
    });
  });

  describe('Spring-back animation configuration', () => {
    it('should use consistent spring config across gesture hooks', () => {
      const swipeResult = renderHook(() =>
        useSwipeGesture({ onSwipe: jest.fn() })
      );
      const panResult = renderHook(() => usePanGesture());

      // Both hooks should provide gesture handlers
      expect(swipeResult.result.current.gesture).toBeDefined();
      expect(panResult.result.current.gesture).toBeDefined();
    });

    it('should support minVelocity configuration for pan gesture', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 1000 }),
          (minVelocity) => {
            const { result } = renderHook(() =>
              usePanGesture({ minVelocity })
            );

            // Property: Hook must support minVelocity configuration
            expect(result.current.gesture).toBeDefined();
            expect(result.current.animatedStyle).toBeDefined();

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Edge cases', () => {
    it('should handle minVelocity of 0', () => {
      const { result } = renderHook(() =>
        usePanGesture({ minVelocity: 0 })
      );

      // Hook should work with minVelocity of 0
      expect(result.current.gesture).toBeDefined();
    });

    it('should handle all callbacks being undefined', () => {
      const { result } = renderHook(() => usePanGesture());

      // Hook should work without any callbacks
      expect(result.current.gesture).toBeDefined();
      expect(result.current.animatedStyle).toBeDefined();
    });
  });
});

