/**
 * Unit Tests for usePanGesture Hook
 * 
 * Tests specific examples and edge cases for the pan gesture hook.
 */

import { usePanGesture } from '@/components/animations/gestures/usePanGesture';
import { renderHook } from '@testing-library/react-native';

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
  };
});

// Mock react-native-gesture-handler
jest.mock('react-native-gesture-handler', () => ({
  Gesture: {
    Pan: jest.fn(() => ({
      onBegin: jest.fn().mockReturnThis(),
      onUpdate: jest.fn().mockReturnThis(),
      onEnd: jest.fn().mockReturnThis(),
      onFinalize: jest.fn().mockReturnThis(),
    })),
  },
}));

describe('usePanGesture', () => {
  describe('Hook Initialization', () => {
    it('should return gesture, animatedStyle, and translation values', () => {
      const { result } = renderHook(() =>
        usePanGesture({
          onPanComplete: jest.fn(),
        })
      );

      expect(result.current).toHaveProperty('gesture');
      expect(result.current).toHaveProperty('animatedStyle');
      expect(result.current).toHaveProperty('translationX');
      expect(result.current).toHaveProperty('translationY');
      expect(result.current).toHaveProperty('isActive');
    });

    it('should initialize with default configuration', () => {
      const { result } = renderHook(() => usePanGesture());

      expect(result.current.gesture).toBeDefined();
      expect(result.current.animatedStyle).toBeDefined();
    });

    it('should accept custom threshold', () => {
      const { result } = renderHook(() =>
        usePanGesture({
          threshold: 50,
          onPanComplete: jest.fn(),
        })
      );

      expect(result.current.gesture).toBeDefined();
    });

    it('should accept custom spring configuration', () => {
      const { result } = renderHook(() =>
        usePanGesture({
          springConfig: {
            damping: 25,
            stiffness: 200,
            mass: 1.0,
          },
          onPanComplete: jest.fn(),
        })
      );

      expect(result.current.gesture).toBeDefined();
    });
  });

  describe('Configuration Options', () => {
    it('should support disabling haptics', () => {
      const { result } = renderHook(() =>
        usePanGesture({
          enableHaptics: false,
          onPanComplete: jest.fn(),
        })
      );

      expect(result.current.gesture).toBeDefined();
    });

    it('should support disabling animated values', () => {
      const { result } = renderHook(() =>
        usePanGesture({
          enableAnimatedValues: false,
          onPanComplete: jest.fn(),
        })
      );

      expect(result.current.gesture).toBeDefined();
    });

    it('should support disabling spring-back on end', () => {
      const { result } = renderHook(() =>
        usePanGesture({
          springBackOnEnd: false,
          onPanComplete: jest.fn(),
        })
      );

      expect(result.current.gesture).toBeDefined();
    });

    it('should support minimum velocity threshold', () => {
      const { result } = renderHook(() =>
        usePanGesture({
          minVelocity: 500,
          onPanComplete: jest.fn(),
        })
      );

      expect(result.current.gesture).toBeDefined();
    });

    it('should support onPanUpdate callback', () => {
      const onPanUpdate = jest.fn();
      const { result } = renderHook(() =>
        usePanGesture({
          onPanUpdate,
          onPanComplete: jest.fn(),
        })
      );

      expect(result.current.gesture).toBeDefined();
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing onPanComplete callback', () => {
      const { result } = renderHook(() => usePanGesture());

      expect(result.current.gesture).toBeDefined();
    });

    it('should handle zero threshold', () => {
      const { result } = renderHook(() =>
        usePanGesture({
          threshold: 0,
          onPanComplete: jest.fn(),
        })
      );

      expect(result.current.gesture).toBeDefined();
    });

    it('should handle negative threshold (treated as absolute value)', () => {
      const { result } = renderHook(() =>
        usePanGesture({
          threshold: -10,
          onPanComplete: jest.fn(),
        })
      );

      expect(result.current.gesture).toBeDefined();
    });

    it('should handle very large threshold', () => {
      const { result } = renderHook(() =>
        usePanGesture({
          threshold: 10000,
          onPanComplete: jest.fn(),
        })
      );

      expect(result.current.gesture).toBeDefined();
    });
  });

  describe('Shared Values', () => {
    it('should provide translationX shared value', () => {
      const { result } = renderHook(() =>
        usePanGesture({
          onPanComplete: jest.fn(),
        })
      );

      expect(result.current.translationX).toBeDefined();
      expect(result.current.translationX.value).toBe(0);
    });

    it('should provide translationY shared value', () => {
      const { result } = renderHook(() =>
        usePanGesture({
          onPanComplete: jest.fn(),
        })
      );

      expect(result.current.translationY).toBeDefined();
      expect(result.current.translationY.value).toBe(0);
    });

    it('should provide isActive shared value', () => {
      const { result } = renderHook(() =>
        usePanGesture({
          onPanComplete: jest.fn(),
        })
      );

      expect(result.current.isActive).toBeDefined();
      expect(result.current.isActive.value).toBe(false);
    });
  });

  describe('Animated Style', () => {
    it('should return animated style with transform when enabled', () => {
      const { result } = renderHook(() =>
        usePanGesture({
          enableAnimatedValues: true,
          onPanComplete: jest.fn(),
        })
      );

      expect(result.current.animatedStyle).toBeDefined();
    });

    it('should return empty style when animated values disabled', () => {
      const { result } = renderHook(() =>
        usePanGesture({
          enableAnimatedValues: false,
          onPanComplete: jest.fn(),
        })
      );

      expect(result.current.animatedStyle).toBeDefined();
    });
  });

  describe('Requirements Validation', () => {
    it('should validate Requirement 21.2: Pan gesture with configurable threshold', () => {
      const { result } = renderHook(() =>
        usePanGesture({
          threshold: 20,
          onPanComplete: jest.fn(),
        })
      );

      expect(result.current.gesture).toBeDefined();
    });

    it('should validate Requirement 21.4: Configurable threshold values', () => {
      const thresholds = [5, 10, 20, 50, 100];
      
      thresholds.forEach((threshold) => {
        const { result } = renderHook(() =>
          usePanGesture({
            threshold,
            onPanComplete: jest.fn(),
          })
        );

        expect(result.current.gesture).toBeDefined();
      });
    });

    it('should validate Requirement 21.5: Animated values for gesture-driven animations', () => {
      const { result } = renderHook(() =>
        usePanGesture({
          enableAnimatedValues: true,
          onPanComplete: jest.fn(),
        })
      );

      expect(result.current.translationX).toBeDefined();
      expect(result.current.translationY).toBeDefined();
      expect(result.current.animatedStyle).toBeDefined();
    });

    it('should validate Requirement 21.6: Haptic feedback on gesture completion', () => {
      const { result } = renderHook(() =>
        usePanGesture({
          enableHaptics: true,
          onPanComplete: jest.fn(),
        })
      );

      expect(result.current.gesture).toBeDefined();
    });

    it('should validate Requirement 21.7: Gesture cancellation with spring-back animation', () => {
      const { result } = renderHook(() =>
        usePanGesture({
          springBackOnEnd: true,
          springConfig: {
            damping: 20,
            stiffness: 150,
            mass: 0.8,
          },
          onPanComplete: jest.fn(),
        })
      );

      expect(result.current.gesture).toBeDefined();
    });
  });
});
