/**
 * Unit tests for useScaleAnimation hook
 * 
 * Tests specific examples and edge cases for the scale animation hook.
 */

import { ANIMATION_CONFIGS } from '@/components/animations/constants';
import { useScaleAnimation } from '@/components/animations/hooks/useScaleAnimation';
import { act, renderHook } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';

// Mock expo-haptics
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: {
    Light: 'light',
    Medium: 'medium',
    Heavy: 'heavy',
  },
}));

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => {
  const actualReanimated = jest.requireActual('react-native-reanimated/mock');
  return {
    ...actualReanimated,
    useSharedValue: jest.fn((initialValue) => ({ value: initialValue })),
    useAnimatedStyle: jest.fn((callback) => callback()),
    withSpring: jest.fn((value, config) => value),
    withTiming: jest.fn((value, config) => value),
  };
});

describe('useScaleAnimation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Hook initialization', () => {
    it('should return animatedStyle and trigger functions', () => {
      const { result } = renderHook(() => useScaleAnimation());

      expect(result.current).toHaveProperty('animatedStyle');
      expect(result.current).toHaveProperty('trigger');
      expect(result.current).toHaveProperty('scaleDown');
      expect(result.current).toHaveProperty('scaleUp');
      expect(typeof result.current.trigger).toBe('function');
      expect(typeof result.current.scaleDown).toBe('function');
      expect(typeof result.current.scaleUp).toBe('function');
    });

    it('should use default configuration when no config provided', () => {
      const { result } = renderHook(() => useScaleAnimation());

      // Should not throw and should have valid return values
      expect(result.current.animatedStyle).toBeDefined();
      expect(result.current.trigger).toBeDefined();
    });
  });

  describe('Scale animation behavior', () => {
    it('should scale down to default 0.95 when scaleDown is called', () => {
      const { result } = renderHook(() => useScaleAnimation());
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.scaleDown();
      });

      expect(withSpring).toHaveBeenCalledWith(0.95, ANIMATION_CONFIGS.press);
    });

    it('should scale up to 1 when scaleUp is called', () => {
      const { result } = renderHook(() => useScaleAnimation());
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.scaleUp();
      });

      expect(withSpring).toHaveBeenCalledWith(1, ANIMATION_CONFIGS.press);
    });

    it('should use custom scale value when provided', () => {
      const { result } = renderHook(() => 
        useScaleAnimation({ scaleValue: 0.98 })
      );
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.scaleDown();
      });

      expect(withSpring).toHaveBeenCalledWith(0.98, ANIMATION_CONFIGS.press);
    });

    it('should use trigger function with boolean parameter', () => {
      const { result } = renderHook(() => useScaleAnimation());
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.trigger(true);
      });

      expect(withSpring).toHaveBeenCalledWith(0.95, ANIMATION_CONFIGS.press);

      act(() => {
        result.current.trigger(false);
      });

      expect(withSpring).toHaveBeenCalledWith(1, ANIMATION_CONFIGS.press);
    });
  });

  describe('Animation type configuration', () => {
    it('should use spring animation by default', () => {
      const { result } = renderHook(() => useScaleAnimation());
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.scaleDown();
      });

      expect(withSpring).toHaveBeenCalled();
    });

    it('should use timing animation when animationType is "timing"', () => {
      const { result } = renderHook(() => 
        useScaleAnimation({ animationType: 'timing', duration: 200 })
      );
      const { withTiming } = require('react-native-reanimated');

      act(() => {
        result.current.scaleDown();
      });

      expect(withTiming).toHaveBeenCalledWith(0.95, { duration: 200 });
    });

    it('should use custom spring configuration when provided', () => {
      const customSpringConfig = { damping: 10, stiffness: 100, mass: 0.5 };
      const { result } = renderHook(() => 
        useScaleAnimation({ springConfig: customSpringConfig })
      );
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.scaleDown();
      });

      expect(withSpring).toHaveBeenCalledWith(0.95, customSpringConfig);
    });
  });

  describe('Haptic feedback integration', () => {
    it('should not trigger haptics by default', () => {
      const { result } = renderHook(() => useScaleAnimation());

      act(() => {
        result.current.scaleDown();
      });

      expect(Haptics.impactAsync).not.toHaveBeenCalled();
    });

    it('should trigger haptics when enableHaptics is true', () => {
      const { result } = renderHook(() => 
        useScaleAnimation({ enableHaptics: true })
      );

      act(() => {
        result.current.scaleDown();
      });

      expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Light);
    });

    it('should use custom haptic style when provided', () => {
      const { result } = renderHook(() => 
        useScaleAnimation({ 
          enableHaptics: true, 
          hapticStyle: Haptics.ImpactFeedbackStyle.Medium 
        })
      );

      act(() => {
        result.current.scaleDown();
      });

      expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Medium);
    });

    it('should only trigger haptics on scale down, not scale up', () => {
      const { result } = renderHook(() => 
        useScaleAnimation({ enableHaptics: true })
      );

      act(() => {
        result.current.scaleUp();
      });

      expect(Haptics.impactAsync).not.toHaveBeenCalled();
    });

    it('should handle haptic errors gracefully', async () => {
      const mockError = new Error('Haptics not available');
      (Haptics.impactAsync as jest.Mock).mockRejectedValueOnce(mockError);

      const { result } = renderHook(() => 
        useScaleAnimation({ enableHaptics: true })
      );

      // Should not throw
      await act(async () => {
        result.current.scaleDown();
      });

      expect(Haptics.impactAsync).toHaveBeenCalled();
    });
  });

  describe('Edge cases', () => {
    it('should handle scale value of 1 (no visual change)', () => {
      const { result } = renderHook(() => 
        useScaleAnimation({ scaleValue: 1 })
      );
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.scaleDown();
      });

      expect(withSpring).toHaveBeenCalledWith(1, ANIMATION_CONFIGS.press);
    });

    it('should handle scale value greater than 1 (scale up)', () => {
      const { result } = renderHook(() => 
        useScaleAnimation({ scaleValue: 1.15 })
      );
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.scaleDown();
      });

      expect(withSpring).toHaveBeenCalledWith(1.15, ANIMATION_CONFIGS.press);
    });

    it('should handle very small scale values', () => {
      const { result } = renderHook(() => 
        useScaleAnimation({ scaleValue: 0.5 })
      );
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.scaleDown();
      });

      expect(withSpring).toHaveBeenCalledWith(0.5, ANIMATION_CONFIGS.press);
    });

    it('should handle zero duration for timing animation', () => {
      const { result } = renderHook(() => 
        useScaleAnimation({ animationType: 'timing', duration: 0 })
      );
      const { withTiming } = require('react-native-reanimated');

      act(() => {
        result.current.scaleDown();
      });

      expect(withTiming).toHaveBeenCalledWith(0.95, { duration: 0 });
    });
  });

  describe('Multiple calls', () => {
    it('should handle rapid successive calls', () => {
      const { result } = renderHook(() => useScaleAnimation());
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.scaleDown();
        result.current.scaleUp();
        result.current.scaleDown();
        result.current.scaleUp();
      });

      expect(withSpring).toHaveBeenCalledTimes(4);
    });

    it('should maintain consistent behavior across multiple triggers', () => {
      const { result } = renderHook(() => 
        useScaleAnimation({ scaleValue: 0.9, enableHaptics: true })
      );

      act(() => {
        result.current.scaleDown();
      });

      expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);

      act(() => {
        result.current.scaleDown();
      });

      expect(Haptics.impactAsync).toHaveBeenCalledTimes(2);
    });
  });
});
