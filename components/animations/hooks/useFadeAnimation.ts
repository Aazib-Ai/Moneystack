/**
 * useFadeAnimation Hook
 * 
 * Provides a reusable fade animation for visibility transitions.
 * Used by Toast, BottomSheet backdrop, and other overlay components.
 * 
 * @module animations/hooks/useFadeAnimation
 * 
 * **Validates: Requirements 20.2, 20.5, 20.6**
 */

import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useCallback } from 'react';
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { ANIMATION_CONFIGS, TimingConfig } from '../constants';

/**
 * Fade animation direction
 */
export type FadeDirection = 'FadeIn' | 'FadeOut';

/**
 * Configuration options for fade animation
 */
export interface UseFadeAnimationConfig {
  /**
   * Animation duration in milliseconds
   * @default 250 (ANIMATION_CONFIGS.timing.normal)
   */
  duration?: number;
  
  /**
   * Timing configuration for the animation
   * @default ANIMATION_CONFIGS.timing.normal
   */
  timingConfig?: TimingConfig;
  
  /**
   * Initial opacity value
   * @default 0
   */
  initialOpacity?: number;

  /**
   * When true (default), honors OS reduced motion preference.
   */
  respectReducedMotion?: boolean;
}

/**
 * Return value from useFadeAnimation hook
 */
export interface UseFadeAnimationReturn {
  /**
   * Animated style object to apply to Animated.View
   */
  animatedStyle: ReturnType<typeof useAnimatedStyle>;
  
  /**
   * Trigger function to start the fade animation
   * @param direction - 'FadeIn' to fade in (opacity 0 -> 1), 'FadeOut' to fade out (opacity 1 -> 0)
   */
  trigger: (direction: FadeDirection) => void;
  
  /**
   * Convenience function to trigger fade in animation
   */
  fadeIn: () => void;
  
  /**
   * Convenience function to trigger fade out animation
   */
  fadeOut: () => void;
}

/**
 * Hook for creating fade animations for visibility transitions
 * 
 * @example
 * ```tsx
 * // Basic usage with defaults (250ms duration)
 * const { animatedStyle, fadeIn, fadeOut } = useFadeAnimation();
 * 
 * return (
 *   <Animated.View style={animatedStyle}>
 *     <Text>Fading Content</Text>
 *   </Animated.View>
 * );
 * 
 * // Custom duration
 * const { animatedStyle, fadeIn, fadeOut } = useFadeAnimation({
 *   duration: 200
 * });
 * 
 * // Custom initial opacity
 * const { animatedStyle, trigger } = useFadeAnimation({
 *   initialOpacity: 0.5
 * });
 * ```
 * 
 * @param config - Configuration options for the animation
 * @returns Object containing animated style and trigger functions
 */
export function useFadeAnimation(config: UseFadeAnimationConfig = {}): UseFadeAnimationReturn {
  const {
    duration,
    timingConfig = ANIMATION_CONFIGS.timing.normal,
    initialOpacity = 0,
    respectReducedMotion = true,
  } = config;

  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = respectReducedMotion && prefersReducedMotion;

  // Use provided duration or fall back to timingConfig duration
  const animationDuration = duration ?? timingConfig.duration;

  // Shared value for opacity
  const opacity = useSharedValue(initialOpacity);

  // Animated style that applies the opacity
  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
    };
  });

  // Trigger function to start the animation
  const trigger = useCallback((direction: FadeDirection) => {
    const targetOpacity = direction === 'FadeIn' ? 1 : 0;
    
    if (shouldReduceMotion) {
      opacity.value = targetOpacity;
      return;
    }

    // Animate opacity with timing
    opacity.value = withTiming(targetOpacity, { duration: animationDuration });
  }, [animationDuration, shouldReduceMotion]);

  // Convenience functions
  const fadeIn = useCallback(() => trigger('FadeIn'), [trigger]);
  const fadeOut = useCallback(() => trigger('FadeOut'), [trigger]);

  return {
    animatedStyle,
    trigger,
    fadeIn,
    fadeOut,
  };
}
