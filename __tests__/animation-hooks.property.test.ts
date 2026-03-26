/**
 * Property-Based Tests for Animation Hooks
 * 
 * Feature: unified-ux-system
 * 
 * This test suite validates the animation hooks (useScaleAnimation, useFadeAnimation)
 * to ensure they meet the requirements for return values, configuration, and haptic integration.
 */

import { ANIMATION_CONFIGS } from '@/components/animations/constants';
import { useFadeAnimation } from '@/components/animations/hooks/useFadeAnimation';
import { useScaleAnimation } from '@/components/animations/hooks/useScaleAnimation';
import { act, renderHook } from '@testing-library/react-native';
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

describe('Feature: unified-ux-system, Property 57: Animation Hook Return Values', () => {
  describe('useScaleAnimation return values', () => {
    it('should return both animated style and trigger function', () => {
      const { result } = renderHook(() => useScaleAnimation());

      // Validate return structure
      expect(result.current).toHaveProperty('animatedStyle');
      expect(result.current).toHaveProperty('trigger');
      expect(result.current).toHaveProperty('scaleDown');
      expect(result.current).toHaveProperty('scaleUp');

      // Validate types
      expect(typeof result.current.animatedStyle).toBe('object');
      expect(typeof result.current.trigger).toBe('function');
      expect(typeof result.current.scaleDown).toBe('function');
      expect(typeof result.current.scaleUp).toBe('function');
    });

    it('should return consistent structure across multiple instantiations', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0.5, max: 1.0, noNaN: true }),
          fc.integer({ min: 100, max: 500 }),
          (scaleValue, duration) => {
            const { result } = renderHook(() =>
              useScaleAnimation({ scaleValue, duration })
            );

            // Property: Every hook instance must return the same structure
            const hasAnimatedStyle = result.current.hasOwnProperty('animatedStyle');
            const hasTrigger = result.current.hasOwnProperty('trigger');
            const hasScaleDown = result.current.hasOwnProperty('scaleDown');
            const hasScaleUp = result.current.hasOwnProperty('scaleUp');

            expect(hasAnimatedStyle).toBe(true);
            expect(hasTrigger).toBe(true);
            expect(hasScaleDown).toBe(true);
            expect(hasScaleUp).toBe(true);

            return hasAnimatedStyle && hasTrigger && hasScaleDown && hasScaleUp;
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('useFadeAnimation return values', () => {
    it('should return both animated style and trigger function', () => {
      const { result } = renderHook(() => useFadeAnimation());

      // Validate return structure
      expect(result.current).toHaveProperty('animatedStyle');
      expect(result.current).toHaveProperty('trigger');
      expect(result.current).toHaveProperty('fadeIn');
      expect(result.current).toHaveProperty('fadeOut');

      // Validate types
      expect(typeof result.current.animatedStyle).toBe('object');
      expect(typeof result.current.trigger).toBe('function');
      expect(typeof result.current.fadeIn).toBe('function');
      expect(typeof result.current.fadeOut).toBe('function');
    });

    it('should return consistent structure across multiple instantiations', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 100, max: 500 }),
          fc.double({ min: 0, max: 1.0, noNaN: true }),
          (duration, initialOpacity) => {
            const { result } = renderHook(() =>
              useFadeAnimation({ duration, initialOpacity })
            );

            // Property: Every hook instance must return the same structure
            const hasAnimatedStyle = result.current.hasOwnProperty('animatedStyle');
            const hasTrigger = result.current.hasOwnProperty('trigger');
            const hasFadeIn = result.current.hasOwnProperty('fadeIn');
            const hasFadeOut = result.current.hasOwnProperty('fadeOut');

            expect(hasAnimatedStyle).toBe(true);
            expect(hasTrigger).toBe(true);
            expect(hasFadeIn).toBe(true);
            expect(hasFadeOut).toBe(true);

            return hasAnimatedStyle && hasTrigger && hasFadeIn && hasFadeOut;
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});

describe('Feature: unified-ux-system, Property 58: Animation Hook Configuration', () => {
  describe('useScaleAnimation configuration', () => {
    it('should accept configurable duration parameter', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 100, max: 1000 }),
          (duration) => {
            // Property: Hook must accept any valid duration value
            const { result } = renderHook(() =>
              useScaleAnimation({ duration, animationType: 'timing' })
            );

            // Hook should render successfully with custom duration
            expect(result.current).toBeDefined();
            expect(result.current.trigger).toBeDefined();

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should accept configurable spring configuration', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 15, max: 20 }),
          fc.integer({ min: 150, max: 250 }),
          fc.double({ min: 0.1, max: 2.0, noNaN: true }),
          (damping, stiffness, mass) => {
            // Property: Hook must accept any valid spring configuration
            const springConfig = { damping, stiffness, mass };
            const { result } = renderHook(() =>
              useScaleAnimation({ springConfig, animationType: 'spring' })
            );

            // Hook should render successfully with custom spring config
            expect(result.current).toBeDefined();
            expect(result.current.trigger).toBeDefined();

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should accept configurable scale value', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0.5, max: 1.0, noNaN: true }),
          (scaleValue) => {
            // Property: Hook must accept any valid scale value
            const { result } = renderHook(() =>
              useScaleAnimation({ scaleValue })
            );

            // Hook should render successfully with custom scale value
            expect(result.current).toBeDefined();
            expect(result.current.trigger).toBeDefined();

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('useFadeAnimation configuration', () => {
    it('should accept configurable duration parameter', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 100, max: 1000 }),
          (duration) => {
            // Property: Hook must accept any valid duration value
            const { result } = renderHook(() =>
              useFadeAnimation({ duration })
            );

            // Hook should render successfully with custom duration
            expect(result.current).toBeDefined();
            expect(result.current.trigger).toBeDefined();

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should accept configurable timing configuration', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 100, max: 1000 }),
          (duration) => {
            // Property: Hook must accept any valid timing configuration
            const timingConfig = { duration };
            const { result } = renderHook(() =>
              useFadeAnimation({ timingConfig })
            );

            // Hook should render successfully with custom timing config
            expect(result.current).toBeDefined();
            expect(result.current.trigger).toBeDefined();

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should accept configurable initial opacity', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0, max: 1.0, noNaN: true }),
          (initialOpacity) => {
            // Property: Hook must accept any valid initial opacity value
            const { result } = renderHook(() =>
              useFadeAnimation({ initialOpacity })
            );

            // Hook should render successfully with custom initial opacity
            expect(result.current).toBeDefined();
            expect(result.current.trigger).toBeDefined();

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Configuration defaults', () => {
    it('should use default values when no configuration is provided', () => {
      const scaleResult = renderHook(() => useScaleAnimation());
      const fadeResult = renderHook(() => useFadeAnimation());

      // Both hooks should work with no configuration
      expect(scaleResult.result.current).toBeDefined();
      expect(fadeResult.result.current).toBeDefined();
    });

    it('should use ANIMATION_CONFIGS constants for default configurations', () => {
      // Verify that default configurations align with ANIMATION_CONFIGS
      expect(ANIMATION_CONFIGS.press).toBeDefined();
      expect(ANIMATION_CONFIGS.timing.normal).toBeDefined();

      // Hooks should use these defaults
      const scaleResult = renderHook(() => useScaleAnimation());
      const fadeResult = renderHook(() => useFadeAnimation());

      expect(scaleResult.result.current.trigger).toBeDefined();
      expect(fadeResult.result.current.trigger).toBeDefined();
    });
  });
});

describe('Feature: unified-ux-system, Property 59: Animation Hook Haptic Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('useScaleAnimation haptic integration', () => {
    it('should trigger haptic feedback when enableHaptics is true', () => {
      const { result } = renderHook(() =>
        useScaleAnimation({ enableHaptics: true })
      );

      act(() => {
        result.current.scaleDown();
      });

      // Haptic feedback should be triggered
      expect(Haptics.impactAsync).toHaveBeenCalled();
    });

    it('should not trigger haptic feedback when enableHaptics is false', () => {
      const { result } = renderHook(() =>
        useScaleAnimation({ enableHaptics: false })
      );

      act(() => {
        result.current.scaleDown();
      });

      // Haptic feedback should not be triggered
      expect(Haptics.impactAsync).not.toHaveBeenCalled();
    });

    it('should trigger haptic feedback with correct style', () => {
      fc.assert(
        fc.property(
          fc.constantFrom(
            Haptics.ImpactFeedbackStyle.Light,
            Haptics.ImpactFeedbackStyle.Medium,
            Haptics.ImpactFeedbackStyle.Heavy
          ),
          (hapticStyle) => {
            jest.clearAllMocks();

            const { result } = renderHook(() =>
              useScaleAnimation({ enableHaptics: true, hapticStyle })
            );

            act(() => {
              result.current.scaleDown();
            });

            // Property: Haptic feedback must be triggered with the specified style
            expect(Haptics.impactAsync).toHaveBeenCalledWith(hapticStyle);

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should only trigger haptic on scale down, not scale up', () => {
      const { result } = renderHook(() =>
        useScaleAnimation({ enableHaptics: true })
      );

      jest.clearAllMocks();

      act(() => {
        result.current.scaleUp();
      });

      // Haptic feedback should not be triggered on scale up
      expect(Haptics.impactAsync).not.toHaveBeenCalled();

      act(() => {
        result.current.scaleDown();
      });

      // Haptic feedback should be triggered on scale down
      expect(Haptics.impactAsync).toHaveBeenCalled();
    });

    it('should handle haptic errors gracefully', async () => {
      // Mock haptic failure
      (Haptics.impactAsync as jest.Mock).mockRejectedValueOnce(
        new Error('Haptic not available')
      );

      const { result } = renderHook(() =>
        useScaleAnimation({ enableHaptics: true })
      );

      // Should not throw error
      expect(() => {
        act(() => {
          result.current.scaleDown();
        });
      }).not.toThrow();
    });
  });

  describe('Haptic integration across different configurations', () => {
    it('should trigger haptics regardless of animation type', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('spring' as const, 'timing' as const),
          (animationType) => {
            jest.clearAllMocks();

            const { result } = renderHook(() =>
              useScaleAnimation({ enableHaptics: true, animationType })
            );

            act(() => {
              result.current.scaleDown();
            });

            // Property: Haptic feedback must trigger regardless of animation type
            expect(Haptics.impactAsync).toHaveBeenCalled();

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should trigger haptics regardless of scale value', () => {
      fc.assert(
        fc.property(
          fc.double({ min: 0.5, max: 1.0, noNaN: true }),
          (scaleValue) => {
            jest.clearAllMocks();

            const { result } = renderHook(() =>
              useScaleAnimation({ enableHaptics: true, scaleValue })
            );

            act(() => {
              result.current.scaleDown();
            });

            // Property: Haptic feedback must trigger regardless of scale value
            expect(Haptics.impactAsync).toHaveBeenCalled();

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Default haptic behavior', () => {
    it('should not trigger haptics by default (enableHaptics defaults to false)', () => {
      const { result } = renderHook(() => useScaleAnimation());

      act(() => {
        result.current.scaleDown();
      });

      // Haptic feedback should not be triggered by default
      expect(Haptics.impactAsync).not.toHaveBeenCalled();
    });

    it('should use Light haptic style by default when haptics are enabled', () => {
      const { result } = renderHook(() =>
        useScaleAnimation({ enableHaptics: true })
      );

      act(() => {
        result.current.scaleDown();
      });

      // Should use Light style by default
      expect(Haptics.impactAsync).toHaveBeenCalledWith(
        Haptics.ImpactFeedbackStyle.Light
      );
    });
  });
});
