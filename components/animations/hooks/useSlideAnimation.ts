/**
 * useSlideAnimation Hook
 * 
 * Provides a reusable slide animation for directional transitions.
 * Used by BottomSheet, Toast, and other components that slide in/out.
 * 
 * @module animations/hooks/useSlideAnimation
 * 
 * **Validates: Requirements 20.3, 20.5, 20.6**
 */

import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useCallback } from 'react';
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { ANIMATION_CONFIGS, TimingConfig } from '../constants';

/**
 * Slide animation direction
 */
export type SlideDirection = 'up' | 'down' | 'left' | 'right';

/**
 * Configuration options for slide animation
 */
export interface UseSlideAnimationConfig {
  /**
   * Slide direction (up/down/left/right)
   * @default 'up'
   */
  direction?: SlideDirection;
  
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
   * Distance to slide in pixels (positive value)
   * @default 300
   */
  distance?: number;
  
  /**
   * Initial position offset (0 = hidden, 1 = visible)
   * @default 0
   */
  initialPosition?: number;

  /**
   * When true (default), honors OS reduced motion preference.
   */
  respectReducedMotion?: boolean;
}

/**
 * Return value from useSlideAnimation hook
 */
export interface UseSlideAnimationReturn {
  /**
   * Animated style object to apply to Animated.View
   */
  animatedStyle: ReturnType<typeof useAnimatedStyle>;
  
  /**
   * Trigger function to start the slide animation
   * @param slideIn - If true, slides in (visible). If false, slides out (hidden).
   */
  trigger: (slideIn: boolean) => void;
  
  /**
   * Convenience function to trigger slide in animation
   */
  slideIn: () => void;
  
  /**
   * Convenience function to trigger slide out animation
   */
  slideOut: () => void;
}

/**
 * Hook for creating slide animations for directional transitions
 * 
 * @example
 * ```tsx
 * // Basic usage - slide up from bottom
 * const { animatedStyle, slideIn, slideOut } = useSlideAnimation({
 *   direction: 'up'
 * });
 * 
 * return (
 *   <Animated.View style={animatedStyle}>
 *     <Text>Sliding Content</Text>
 *   </Animated.View>
 * );
 * 
 * // Slide down from top with custom duration
 * const { animatedStyle, slideIn, slideOut } = useSlideAnimation({
 *   direction: 'down',
 *   duration: 300
 * });
 * 
 * // Slide left with custom distance
 * const { animatedStyle, trigger } = useSlideAnimation({
 *   direction: 'left',
 *   distance: 400
 * });
 * ```
 * 
 * @param config - Configuration options for the animation
 * @returns Object containing animated style and trigger functions
 */
export function useSlideAnimation(config: UseSlideAnimationConfig = {}): UseSlideAnimationReturn {
  const {
    direction = 'up',
    duration,
    timingConfig = ANIMATION_CONFIGS.timing.normal,
    distance = 300,
    initialPosition = 0,
    respectReducedMotion = true,
  } = config;

  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = respectReducedMotion && prefersReducedMotion;

  // Use provided duration or fall back to timingConfig duration
  const animationDuration = duration ?? timingConfig.duration;

  // Shared value for position (0 = hidden, 1 = visible)
  const position = useSharedValue(initialPosition);

  // Animated style that applies the translation based on direction
  const animatedStyle = useAnimatedStyle(() => {
    // Calculate translation based on direction
    // When position = 0 (hidden), apply full distance offset
    // When position = 1 (visible), apply no offset
    const offset = (1 - position.value) * distance;
    
    switch (direction) {
      case 'up':
        // Slide up from bottom: positive translateY when hidden
        return {
          transform: [{ translateY: offset }],
        };
      case 'down':
        // Slide down from top: negative translateY when hidden
        return {
          transform: [{ translateY: -offset }],
        };
      case 'left':
        // Slide left from right: positive translateX when hidden
        return {
          transform: [{ translateX: offset }],
        };
      case 'right':
        // Slide right from left: negative translateX when hidden
        return {
          transform: [{ translateX: -offset }],
        };
      default:
        return {};
    }
  });

  // Trigger function to start the animation
  const trigger = useCallback((slideIn: boolean) => {
    const targetPosition = slideIn ? 1 : 0;
    
    if (shouldReduceMotion) {
      position.value = targetPosition;
      return;
    }

    // Animate position with timing
    position.value = withTiming(targetPosition, { duration: animationDuration });
  }, [animationDuration, shouldReduceMotion]);

  // Convenience functions
  const slideIn = useCallback(() => trigger(true), [trigger]);
  const slideOut = useCallback(() => trigger(false), [trigger]);

  return {
    animatedStyle,
    trigger,
    slideIn,
    slideOut,
  };
}
