/**
 * Unit tests for useFadeAnimation hook
 * 
 * Tests specific examples and edge cases for the fade animation hook.
 */

import { ANIMATION_CONFIGS } from '@/components/animations/constants';
import { useFadeAnimation } from '@/components/animations/hooks/useFadeAnimation';
import { act, renderHook } from '@testing-library/react-native';

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => {
  const actualReanimated = jest.requireActual('react-native-reanimated/mock');
  return {
    ...actualReanimated,
    useSharedValue: jest.fn((initialValue) => ({ value: initialValue })),
    useAnimatedStyle: jest.fn((callback) => callback()),
    withTiming: jest.fn((value, config) => value),
  };
});

describe('useFadeAnimation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Hook initialization', () => {
    it('should return animatedStyle and trigger functions', () => {
      const { result } = renderHook(() => useFadeAnimation());

      expect(result.current).toHaveProperty('animatedStyle');
      expect(result.current).toHaveProperty('trigger');
      expect(result.current).toHaveProperty('fadeIn');
      expect(result.current).toHaveProperty('fadeOut');
      expect(typeof result.current.trigger).toBe('function');
      expect(typeof result.current.fadeIn).toBe('function');
      expect(typeof result.current.fadeOut).toBe('function');
    });

    it('should use default configuration when no config provided', () => {
      const { result } = renderHook(() => useFadeAnimation());

      // Should not throw and should have valid return values
      expect(result.current.animatedStyle).toBeDefined();
      expect(result.current.trigger).toBeDefined();
    });

    it('should initialize with default opacity of 0', () => {
      const { useSharedValue } = require('react-native-reanimated');
      
      renderHook(() => useFadeAnimation());

      expect(useSharedValue).toHaveBeenCalledWith(0);
    });

    it('should initialize with custom initial opacity when provided', () => {
      const { useSharedValue } = require('react-native-reanimated');
      
      renderHook(() => useFadeAnimation({ initialOpacity: 0.5 }));

      expect(useSharedValue).toHaveBeenCalledWith(0.5);
    });
  });

  describe('Fade animation behavior', () => {
    it('should fade in to opacity 1 when fadeIn is called', () => {
      const { result } = renderHook(() => useFadeAnimation());
      const { withTiming } = require('react-native-reanimated');

      act(() => {
        result.current.fadeIn();
      });

      expect(withTiming).toHaveBeenCalledWith(1, { duration: ANIMATION_CONFIGS.timing.normal.duration });
    });

    it('should fade out to opacity 0 when fadeOut is called', () => {
      const { result } = renderHook(() => useFadeAnimation());
      const { withTiming } = require('react-native-reanimated');

      act(() => {
        result.current.fadeOut();
      });

      expect(withTiming).toHaveBeenCalledWith(0, { duration: ANIMATION_CONFIGS.timing.normal.duration });
    });

    it('should use trigger function with FadeIn direction', () => {
      const { result } = renderHook(() => useFadeAnimation());
      const { withTiming } = require('react-native-reanimated');

      act(() => {
        result.current.trigger('FadeIn');
      });

      expect(withTiming).toHaveBeenCalledWith(1, { duration: ANIMATION_CONFIGS.timing.normal.duration });
    });

    it('should use trigger function with FadeOut direction', () => {
      const { result } = renderHook(() => useFadeAnimation());
      const { withTiming } = require('react-native-reanimated');

      act(() => {
        result.current.trigger('FadeOut');
      });

      expect(withTiming).toHaveBeenCalledWith(0, { duration: ANIMATION_CONFIGS.timing.normal.duration });
    });
  });

  describe('Duration configuration', () => {
    it('should use default duration from ANIMATION_CONFIGS.timing.normal', () => {
      const { result } = renderHook(() => useFadeAnimation());
      const { withTiming } = require('react-native-reanimated');

      act(() => {
        result.current.fadeIn();
      });

      expect(withTiming).toHaveBeenCalledWith(1, { duration: 250 });
    });

    it('should use custom duration when provided', () => {
      const { result } = renderHook(() => 
        useFadeAnimation({ duration: 200 })
      );
      const { withTiming } = require('react-native-reanimated');

      act(() => {
        result.current.fadeIn();
      });

      expect(withTiming).toHaveBeenCalledWith(1, { duration: 200 });
    });

    it('should use duration from custom timingConfig', () => {
      const { result } = renderHook(() => 
        useFadeAnimation({ timingConfig: ANIMATION_CONFIGS.timing.fast })
      );
      const { withTiming } = require('react-native-reanimated');

      act(() => {
        result.current.fadeIn();
      });

      expect(withTiming).toHaveBeenCalledWith(1, { duration: 150 });
    });

    it('should prioritize explicit duration over timingConfig duration', () => {
      const { result } = renderHook(() => 
        useFadeAnimation({ 
          duration: 300,
          timingConfig: ANIMATION_CONFIGS.timing.fast 
        })
      );
      const { withTiming } = require('react-native-reanimated');

      act(() => {
        result.current.fadeIn();
      });

      expect(withTiming).toHaveBeenCalledWith(1, { duration: 300 });
    });
  });

  describe('Edge cases', () => {
    it('should handle zero duration', () => {
      const { result } = renderHook(() => 
        useFadeAnimation({ duration: 0 })
      );
      const { withTiming } = require('react-native-reanimated');

      act(() => {
        result.current.fadeIn();
      });

      expect(withTiming).toHaveBeenCalledWith(1, { duration: 0 });
    });

    it('should handle very long duration', () => {
      const { result } = renderHook(() => 
        useFadeAnimation({ duration: 5000 })
      );
      const { withTiming } = require('react-native-reanimated');

      act(() => {
        result.current.fadeIn();
      });

      expect(withTiming).toHaveBeenCalledWith(1, { duration: 5000 });
    });

    it('should handle initial opacity of 1', () => {
      const { useSharedValue } = require('react-native-reanimated');
      
      renderHook(() => useFadeAnimation({ initialOpacity: 1 }));

      expect(useSharedValue).toHaveBeenCalledWith(1);
    });

    it('should handle initial opacity greater than 1', () => {
      const { useSharedValue } = require('react-native-reanimated');
      
      renderHook(() => useFadeAnimation({ initialOpacity: 1.5 }));

      expect(useSharedValue).toHaveBeenCalledWith(1.5);
    });

    it('should handle negative initial opacity', () => {
      const { useSharedValue } = require('react-native-reanimated');
      
      renderHook(() => useFadeAnimation({ initialOpacity: -0.5 }));

      expect(useSharedValue).toHaveBeenCalledWith(-0.5);
    });
  });

  describe('Multiple calls', () => {
    it('should handle rapid successive calls', () => {
      const { result } = renderHook(() => useFadeAnimation());
      const { withTiming } = require('react-native-reanimated');

      act(() => {
        result.current.fadeIn();
        result.current.fadeOut();
        result.current.fadeIn();
        result.current.fadeOut();
      });

      expect(withTiming).toHaveBeenCalledTimes(4);
    });

    it('should maintain consistent behavior across multiple triggers', () => {
      const { result } = renderHook(() => 
        useFadeAnimation({ duration: 200 })
      );
      const { withTiming } = require('react-native-reanimated');

      act(() => {
        result.current.fadeIn();
      });

      expect(withTiming).toHaveBeenCalledWith(1, { duration: 200 });

      act(() => {
        result.current.fadeOut();
      });

      expect(withTiming).toHaveBeenCalledWith(0, { duration: 200 });

      act(() => {
        result.current.fadeIn();
      });

      expect(withTiming).toHaveBeenCalledWith(1, { duration: 200 });
    });

    it('should handle alternating fadeIn and fadeOut', () => {
      const { result } = renderHook(() => useFadeAnimation());
      const { withTiming } = require('react-native-reanimated');

      act(() => {
        result.current.fadeIn();
      });

      expect(withTiming).toHaveBeenLastCalledWith(1, { duration: 250 });

      act(() => {
        result.current.fadeOut();
      });

      expect(withTiming).toHaveBeenLastCalledWith(0, { duration: 250 });
    });
  });

  describe('Animated style', () => {
    it('should return animated style with opacity property', () => {
      const { result } = renderHook(() => useFadeAnimation());

      expect(result.current.animatedStyle).toBeDefined();
      expect(typeof result.current.animatedStyle).toBe('object');
    });

    it('should maintain consistent animated style across re-renders', () => {
      const { result, rerender } = renderHook(() => useFadeAnimation());
      
      const firstStyle = result.current.animatedStyle;
      
      rerender();
      
      const secondStyle = result.current.animatedStyle;
      
      // The style should be consistent (same structure)
      expect(firstStyle).toEqual(secondStyle);
    });
  });

  describe('Timing configurations', () => {
    it('should work with ANIMATION_CONFIGS.timing.fast', () => {
      const { result } = renderHook(() => 
        useFadeAnimation({ timingConfig: ANIMATION_CONFIGS.timing.fast })
      );
      const { withTiming } = require('react-native-reanimated');

      act(() => {
        result.current.fadeIn();
      });

      expect(withTiming).toHaveBeenCalledWith(1, { duration: 150 });
    });

    it('should work with ANIMATION_CONFIGS.timing.slow', () => {
      const { result } = renderHook(() => 
        useFadeAnimation({ timingConfig: ANIMATION_CONFIGS.timing.slow })
      );
      const { withTiming } = require('react-native-reanimated');

      act(() => {
        result.current.fadeIn();
      });

      expect(withTiming).toHaveBeenCalledWith(1, { duration: 400 });
    });

    it('should work with custom timing config', () => {
      const customConfig = { duration: 350 };
      const { result } = renderHook(() => 
        useFadeAnimation({ timingConfig: customConfig })
      );
      const { withTiming } = require('react-native-reanimated');

      act(() => {
        result.current.fadeIn();
      });

      expect(withTiming).toHaveBeenCalledWith(1, { duration: 350 });
    });
  });
});
