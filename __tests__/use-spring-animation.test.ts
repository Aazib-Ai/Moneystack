/**
 * Unit tests for useSpringAnimation hook
 * 
 * Tests specific examples and edge cases for the spring animation hook.
 */

import { ANIMATION_CONFIGS } from '@/components/animations/constants';
import { useSpringAnimation } from '@/components/animations/hooks/useSpringAnimation';
import { act, renderHook } from '@testing-library/react-native';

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

describe('useSpringAnimation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Hook initialization', () => {
    it('should return animatedStyle, trigger, and getValue functions', () => {
      const { result } = renderHook(() => useSpringAnimation());

      expect(result.current).toHaveProperty('animatedStyle');
      expect(result.current).toHaveProperty('trigger');
      expect(result.current).toHaveProperty('getValue');
      expect(typeof result.current.trigger).toBe('function');
      expect(typeof result.current.getValue).toBe('function');
    });

    it('should use default configuration when no config provided', () => {
      const { result } = renderHook(() => useSpringAnimation());

      // Should not throw and should have valid return values
      expect(result.current.animatedStyle).toBeDefined();
      expect(result.current.trigger).toBeDefined();
      expect(result.current.getValue).toBeDefined();
    });

    it('should initialize with default initial value of 0', () => {
      const { result } = renderHook(() => useSpringAnimation());
      
      expect(result.current.getValue()).toBe(0);
    });

    it('should initialize with custom initial value', () => {
      const { result } = renderHook(() => 
        useSpringAnimation({ initialValue: 100 })
      );
      
      expect(result.current.getValue()).toBe(100);
    });
  });

  describe('Spring configuration', () => {
    it('should use default spring parameters (damping: 15, stiffness: 200, mass: 0.6)', () => {
      const { result } = renderHook(() => useSpringAnimation());
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.trigger(1);
      });

      expect(withSpring).toHaveBeenCalledWith(1, { damping: 15, stiffness: 200, mass: 0.6 });
    });

    it('should use custom damping parameter', () => {
      const { result } = renderHook(() => 
        useSpringAnimation({ damping: 20 })
      );
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.trigger(1);
      });

      expect(withSpring).toHaveBeenCalledWith(1, { damping: 20, stiffness: 200, mass: 0.6 });
    });

    it('should use custom stiffness parameter', () => {
      const { result } = renderHook(() => 
        useSpringAnimation({ stiffness: 250 })
      );
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.trigger(1);
      });

      expect(withSpring).toHaveBeenCalledWith(1, { damping: 15, stiffness: 250, mass: 0.6 });
    });

    it('should use custom mass parameter', () => {
      const { result } = renderHook(() => 
        useSpringAnimation({ mass: 0.8 })
      );
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.trigger(1);
      });

      expect(withSpring).toHaveBeenCalledWith(1, { damping: 15, stiffness: 200, mass: 0.8 });
    });

    it('should use all custom spring parameters together', () => {
      const { result } = renderHook(() => 
        useSpringAnimation({ damping: 20, stiffness: 250, mass: 0.8 })
      );
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.trigger(1);
      });

      expect(withSpring).toHaveBeenCalledWith(1, { damping: 20, stiffness: 250, mass: 0.8 });
    });

    it('should use springConfig preset when provided', () => {
      const { result } = renderHook(() => 
        useSpringAnimation({ springConfig: ANIMATION_CONFIGS.spring.gentle })
      );
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.trigger(1);
      });

      expect(withSpring).toHaveBeenCalledWith(1, ANIMATION_CONFIGS.spring.gentle);
    });

    it('should prioritize springConfig over individual parameters', () => {
      const { result } = renderHook(() => 
        useSpringAnimation({ 
          damping: 10,
          stiffness: 100,
          mass: 0.5,
          springConfig: ANIMATION_CONFIGS.spring.snappy 
        })
      );
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.trigger(1);
      });

      // Should use springConfig, not individual parameters
      expect(withSpring).toHaveBeenCalledWith(1, ANIMATION_CONFIGS.spring.snappy);
    });
  });

  describe('Property animation', () => {
    it('should animate opacity by default', () => {
      const { result } = renderHook(() => useSpringAnimation());
      
      const style = result.current.animatedStyle;
      expect(style).toHaveProperty('opacity');
    });

    it('should animate scale when property is "scale"', () => {
      const { result } = renderHook(() => 
        useSpringAnimation({ property: 'scale' })
      );
      
      const style = result.current.animatedStyle;
      expect(style).toHaveProperty('transform');
      expect(style.transform).toEqual([{ scale: 0 }]);
    });

    it('should animate translateX when property is "translateX"', () => {
      const { result } = renderHook(() => 
        useSpringAnimation({ property: 'translateX' })
      );
      
      const style = result.current.animatedStyle;
      expect(style).toHaveProperty('transform');
      expect(style.transform).toEqual([{ translateX: 0 }]);
    });

    it('should animate translateY when property is "translateY"', () => {
      const { result } = renderHook(() => 
        useSpringAnimation({ property: 'translateY' })
      );
      
      const style = result.current.animatedStyle;
      expect(style).toHaveProperty('transform');
      expect(style.transform).toEqual([{ translateY: 0 }]);
    });

    it('should animate rotate when property is "rotate"', () => {
      const { result } = renderHook(() => 
        useSpringAnimation({ property: 'rotate' })
      );
      
      const style = result.current.animatedStyle;
      expect(style).toHaveProperty('transform');
      expect(style.transform).toEqual([{ rotate: '0deg' }]);
    });
  });

  describe('Trigger function', () => {
    it('should animate to target value when trigger is called', () => {
      const { result } = renderHook(() => useSpringAnimation());
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.trigger(1);
      });

      expect(withSpring).toHaveBeenCalledWith(1, { damping: 15, stiffness: 200, mass: 0.6 });
    });

    it('should handle positive target values', () => {
      const { result } = renderHook(() => useSpringAnimation());
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.trigger(100);
      });

      expect(withSpring).toHaveBeenCalledWith(100, { damping: 15, stiffness: 200, mass: 0.6 });
    });

    it('should handle negative target values', () => {
      const { result } = renderHook(() => useSpringAnimation());
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.trigger(-50);
      });

      expect(withSpring).toHaveBeenCalledWith(-50, { damping: 15, stiffness: 200, mass: 0.6 });
    });

    it('should handle zero target value', () => {
      const { result } = renderHook(() => useSpringAnimation({ initialValue: 100 }));
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.trigger(0);
      });

      expect(withSpring).toHaveBeenCalledWith(0, { damping: 15, stiffness: 200, mass: 0.6 });
    });

    it('should handle decimal target values', () => {
      const { result } = renderHook(() => useSpringAnimation());
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.trigger(0.95);
      });

      expect(withSpring).toHaveBeenCalledWith(0.95, { damping: 15, stiffness: 200, mass: 0.6 });
    });
  });

  describe('Edge cases', () => {
    it('should handle very large target values', () => {
      const { result } = renderHook(() => useSpringAnimation());
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.trigger(10000);
      });

      expect(withSpring).toHaveBeenCalledWith(10000, { damping: 15, stiffness: 200, mass: 0.6 });
    });

    it('should handle very small target values', () => {
      const { result } = renderHook(() => useSpringAnimation());
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.trigger(0.001);
      });

      expect(withSpring).toHaveBeenCalledWith(0.001, { damping: 15, stiffness: 200, mass: 0.6 });
    });

    it('should handle extreme spring parameters', () => {
      const { result } = renderHook(() => 
        useSpringAnimation({ damping: 1, stiffness: 1000, mass: 10 })
      );
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.trigger(1);
      });

      expect(withSpring).toHaveBeenCalledWith(1, { damping: 1, stiffness: 1000, mass: 10 });
    });

    it('should handle zero spring parameters', () => {
      const { result } = renderHook(() => 
        useSpringAnimation({ damping: 0, stiffness: 0, mass: 0 })
      );
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.trigger(1);
      });

      expect(withSpring).toHaveBeenCalledWith(1, { damping: 0, stiffness: 0, mass: 0 });
    });
  });

  describe('Multiple calls', () => {
    it('should handle rapid successive calls', () => {
      const { result } = renderHook(() => useSpringAnimation());
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.trigger(1);
        result.current.trigger(0);
        result.current.trigger(0.5);
        result.current.trigger(1);
      });

      expect(withSpring).toHaveBeenCalledTimes(4);
    });

    it('should maintain consistent spring configuration across multiple triggers', () => {
      const { result } = renderHook(() => 
        useSpringAnimation({ damping: 20, stiffness: 250, mass: 0.8 })
      );
      const { withSpring } = require('react-native-reanimated');

      act(() => {
        result.current.trigger(1);
      });

      expect(withSpring).toHaveBeenCalledWith(1, { damping: 20, stiffness: 250, mass: 0.8 });

      act(() => {
        result.current.trigger(0);
      });

      expect(withSpring).toHaveBeenCalledWith(0, { damping: 20, stiffness: 250, mass: 0.8 });
    });
  });

  describe('Real-world usage scenarios', () => {
    it('should support scale animation for button press', () => {
      const { result } = renderHook(() => 
        useSpringAnimation({ 
          property: 'scale',
          initialValue: 1,
          springConfig: ANIMATION_CONFIGS.press
        })
      );
      const { withSpring } = require('react-native-reanimated');

      // Press down
      act(() => {
        result.current.trigger(0.95);
      });

      expect(withSpring).toHaveBeenCalledWith(0.95, ANIMATION_CONFIGS.press);

      // Release
      act(() => {
        result.current.trigger(1);
      });

      expect(withSpring).toHaveBeenCalledWith(1, ANIMATION_CONFIGS.press);
    });

    it('should support translateY animation for slide effects', () => {
      const { result } = renderHook(() => 
        useSpringAnimation({ 
          property: 'translateY',
          initialValue: 0,
          springConfig: ANIMATION_CONFIGS.spring.gentle
        })
      );
      const { withSpring } = require('react-native-reanimated');

      // Slide down
      act(() => {
        result.current.trigger(100);
      });

      expect(withSpring).toHaveBeenCalledWith(100, ANIMATION_CONFIGS.spring.gentle);

      // Slide back up
      act(() => {
        result.current.trigger(0);
      });

      expect(withSpring).toHaveBeenCalledWith(0, ANIMATION_CONFIGS.spring.gentle);
    });

    it('should support rotate animation for spin effects', () => {
      const { result } = renderHook(() => 
        useSpringAnimation({ 
          property: 'rotate',
          initialValue: 0,
          springConfig: ANIMATION_CONFIGS.spring.bouncy
        })
      );
      const { withSpring } = require('react-native-reanimated');

      // Rotate 180 degrees
      act(() => {
        result.current.trigger(180);
      });

      expect(withSpring).toHaveBeenCalledWith(180, ANIMATION_CONFIGS.spring.bouncy);
    });

    it('should support opacity fade with spring physics', () => {
      const { result } = renderHook(() => 
        useSpringAnimation({ 
          property: 'opacity',
          initialValue: 0,
          springConfig: ANIMATION_CONFIGS.spring.snappy
        })
      );
      const { withSpring } = require('react-native-reanimated');

      // Fade in
      act(() => {
        result.current.trigger(1);
      });

      expect(withSpring).toHaveBeenCalledWith(1, ANIMATION_CONFIGS.spring.snappy);
    });
  });
});
