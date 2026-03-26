/**
 * useScaleAnimation Hook
 * 
 * Provides a reusable scale animation for press feedback and micro-interactions.
 * Used by Button, Card, and other interactive components.
 * 
 * @module animations/hooks/useScaleAnimation
 * 
 * **Validates: Requirements 20.1, 20.5, 20.6, 20.7**
 */

import { useReducedMotion } from '@/hooks/useReducedMotion';
import * as Haptics from 'expo-haptics';
import { useCallback } from 'react';
import { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { ANIMATION_CONFIGS, SpringConfig } from '../constants';

/**
 * Configuration options for scale animation
 */
export interface UseScaleAnimationConfig {
  /**
   * Target scale value (e.g., 0.95 for button press, 0.98 for card press)
   * @default 0.95
   */
  scaleValue?: number;
  
  /**
   * Animation duration in milliseconds (only used for timing-based animations)
   * @default 150
   */
  duration?: number;
  
  /**
   * Animation type: 'spring' for physics-based or 'timing' for duration-based
   * @default 'spring'
   */
  animationType?: 'spring' | 'timing';
  
  /**
   * Spring configuration (only used when animationType is 'spring')
   * @default ANIMATION_CONFIGS.press
   */
  springConfig?: SpringConfig;
  
  /**
   * Whether to trigger haptic feedback when animation is triggered
   * @default false
   */
  enableHaptics?: boolean;
  
  /**
   * Haptic feedback style
   * @default Haptics.ImpactFeedbackStyle.Light
   */
  hapticStyle?: Haptics.ImpactFeedbackStyle;

  /**
   * When true (default), honors OS reduced motion preference.
   */
  respectReducedMotion?: boolean;
}

/**
 * Return value from useScaleAnimation hook
 */
export interface UseScaleAnimationReturn {
  /**
   * Animated style object to apply to Animated.View
   */
  animatedStyle: ReturnType<typeof useAnimatedStyle>;
  
  /**
   * Trigger function to start the scale animation
   * @param scaleDown - If true, scales down. If false, scales back to 1.
   */
  trigger: (scaleDown: boolean) => void;
  
  /**
   * Convenience function to trigger scale down animation
   */
  scaleDown: () => void;
  
  /**
   * Convenience function to trigger scale up (back to normal) animation
   */
  scaleUp: () => void;
}

/**
 * Hook for creating scale animations with haptic feedback support
 * 
 * @example
 * ```tsx
 * // Basic usage with defaults (scale to 0.95)
 * const { animatedStyle, scaleDown, scaleUp } = useScaleAnimation();
 * 
 * return (
 *   <Animated.View style={animatedStyle}>
 *     <Pressable onPressIn={scaleDown} onPressOut={scaleUp}>
 *       <Text>Press Me</Text>
 *     </Pressable>
 *   </Animated.View>
 * );
 * 
 * // Custom scale value with haptics
 * const { animatedStyle, scaleDown, scaleUp } = useScaleAnimation({
 *   scaleValue: 0.98,
 *   enableHaptics: true,
 *   hapticStyle: Haptics.ImpactFeedbackStyle.Medium
 * });
 * 
 * // Using timing animation instead of spring
 * const { animatedStyle, trigger } = useScaleAnimation({
 *   animationType: 'timing',
 *   duration: 200
 * });
 * ```
 * 
 * @param config - Configuration options for the animation
 * @returns Object containing animated style and trigger functions
 */
export function useScaleAnimation(config: UseScaleAnimationConfig = {}): UseScaleAnimationReturn {
  const {
    scaleValue = 0.95,
    duration = 150,
    animationType = 'spring',
    springConfig = ANIMATION_CONFIGS.press,
    enableHaptics = false,
    hapticStyle = Haptics.ImpactFeedbackStyle.Light,
    respectReducedMotion = true,
  } = config;

  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = respectReducedMotion && prefersReducedMotion;

  // Shared value for scale
  const scale = useSharedValue(1);

  // Animated style that applies the scale transform
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  // Trigger function to start the animation
  const trigger = useCallback((scaleDown: boolean) => {
    const targetScale = scaleDown ? scaleValue : 1;
    
    // Trigger haptic feedback if enabled and scaling down
    if (enableHaptics && scaleDown) {
      Haptics.impactAsync(hapticStyle).catch(() => {
        // Silently fail - haptics are enhancement, not requirement
      });
    }

    // Animate based on type
    if (shouldReduceMotion) {
      scale.value = targetScale;
    } else if (animationType === 'spring') {
      scale.value = withSpring(targetScale, springConfig);
    } else {
      scale.value = withTiming(targetScale, { duration });
    }
  }, [scaleValue, duration, animationType, springConfig, enableHaptics, hapticStyle, shouldReduceMotion]);

  // Convenience functions
  const scaleDown = useCallback(() => trigger(true), [trigger]);
  const scaleUp = useCallback(() => trigger(false), [trigger]);

  return {
    animatedStyle,
    trigger,
    scaleDown,
    scaleUp,
  };
}
