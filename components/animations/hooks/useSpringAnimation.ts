/**
 * useSpringAnimation Hook
 * 
 * Provides a reusable spring animation with configurable physics parameters.
 * Used for custom animations that require fine-tuned spring behavior.
 * 
 * @module animations/hooks/useSpringAnimation
 * 
 * **Validates: Requirements 20.4, 20.5, 20.6**
 */

import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useCallback } from 'react';
import { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { SpringConfig } from '../constants';

/**
 * Configuration options for spring animation
 */
export interface UseSpringAnimationConfig {
  /**
   * Spring damping - controls how quickly the spring settles
   * Higher values = less oscillation, faster settling
   * @default 15
   */
  damping?: number;
  
  /**
   * Spring stiffness - controls the spring's strength
   * Higher values = faster, more responsive animation
   * @default 200
   */
  stiffness?: number;
  
  /**
   * Spring mass - controls the weight of the animated object
   * Higher values = slower animation with more momentum
   * @default 0.6
   */
  mass?: number;
  
  /**
   * Spring configuration preset (overrides individual damping/stiffness/mass if provided)
   * @default undefined
   */
  springConfig?: SpringConfig;
  
  /**
   * Initial value for the animated property
   * @default 0
   */
  initialValue?: number;
  
  /**
   * Property to animate ('opacity', 'scale', 'translateX', 'translateY', 'rotate')
   * @default 'opacity'
   */
  property?: 'opacity' | 'scale' | 'translateX' | 'translateY' | 'rotate';

  /**
   * When true (default), honors OS reduced motion preference.
   */
  respectReducedMotion?: boolean;
}

/**
 * Return value from useSpringAnimation hook
 */
export interface UseSpringAnimationReturn {
  /**
   * Animated style object to apply to Animated.View
   */
  animatedStyle: ReturnType<typeof useAnimatedStyle>;
  
  /**
   * Trigger function to animate to a target value
   * @param targetValue - The value to animate to
   */
  trigger: (targetValue: number) => void;
  
  /**
   * Get the current value of the animated property
   */
  getValue: () => number;
}

/**
 * Hook for creating spring animations with configurable physics parameters
 * 
 * @example
 * ```tsx
 * // Basic usage with defaults
 * const { animatedStyle, trigger } = useSpringAnimation();
 * 
 * // Animate to value 1
 * trigger(1);
 * 
 * return (
 *   <Animated.View style={animatedStyle}>
 *     <Text>Animated Content</Text>
 *   </Animated.View>
 * );
 * 
 * // Custom spring parameters for scale animation
 * const { animatedStyle, trigger } = useSpringAnimation({
 *   damping: 20,
 *   stiffness: 250,
 *   mass: 0.8,
 *   property: 'scale',
 *   initialValue: 1
 * });
 * 
 * // Using preset spring configuration
 * const { animatedStyle, trigger } = useSpringAnimation({
 *   springConfig: ANIMATION_CONFIGS.spring.bouncy,
 *   property: 'translateY',
 *   initialValue: 0
 * });
 * 
 * // Animate translateX
 * const { animatedStyle, trigger } = useSpringAnimation({
 *   property: 'translateX',
 *   initialValue: 0,
 *   damping: 15,
 *   stiffness: 150
 * });
 * trigger(100); // Slide 100 pixels to the right
 * ```
 * 
 * @param config - Configuration options for the animation
 * @returns Object containing animated style and trigger function
 */
export function useSpringAnimation(config: UseSpringAnimationConfig = {}): UseSpringAnimationReturn {
  const {
    damping = 15,
    stiffness = 200,
    mass = 0.6,
    springConfig,
    initialValue = 0,
    property = 'opacity',
    respectReducedMotion = true,
  } = config;

  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = respectReducedMotion && prefersReducedMotion;

  // Use provided springConfig or construct from individual parameters
  const finalSpringConfig: SpringConfig = springConfig ?? { damping, stiffness, mass };

  // Shared value for the animated property
  const animatedValue = useSharedValue(initialValue);

  // Animated style that applies the property transform
  const animatedStyle = useAnimatedStyle(() => {
    switch (property) {
      case 'opacity':
        return {
          opacity: animatedValue.value,
        };
      case 'scale':
        return {
          transform: [{ scale: animatedValue.value }],
        };
      case 'translateX':
        return {
          transform: [{ translateX: animatedValue.value }],
        };
      case 'translateY':
        return {
          transform: [{ translateY: animatedValue.value }],
        };
      case 'rotate':
        return {
          transform: [{ rotate: `${animatedValue.value}deg` }],
        };
      default:
        return {
          opacity: animatedValue.value,
        };
    }
  });

  // Trigger function to animate to target value
  const trigger = useCallback((targetValue: number) => {
    if (shouldReduceMotion) {
      animatedValue.value = targetValue;
      return;
    }

    animatedValue.value = withSpring(targetValue, finalSpringConfig);
  }, [finalSpringConfig, shouldReduceMotion]);

  // Get current value function
  const getValue = useCallback(() => {
    return animatedValue.value;
  }, []);

  return {
    animatedStyle,
    trigger,
    getValue,
  };
}
