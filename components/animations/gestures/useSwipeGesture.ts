/**
 * useSwipeGesture Hook
 * 
 * Provides swipe gesture detection with configurable threshold and haptic feedback.
 * Used for swipe-to-dismiss actions and directional navigation.
 * 
 * @module animations/gestures/useSwipeGesture
 * 
 * **Validates: Requirements 21.1, 21.3, 21.4, 21.5, 21.6, 21.7**
 */

import { useReducedMotion } from '@/hooks/useReducedMotion';
import * as Haptics from 'expo-haptics';
import { useCallback } from 'react';
import { Gesture } from 'react-native-gesture-handler';
import { runOnJS, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { ANIMATION_CONFIGS, SpringConfig } from '../constants';

/**
 * Swipe direction
 */
export type SwipeDirection = 'up' | 'down' | 'left' | 'right';

/**
 * Configuration options for swipe gesture
 */
export interface UseSwipeGestureConfig {
  /**
   * Callback triggered when swipe is detected
   * @param direction - The direction of the swipe
   */
  onSwipe: (direction: SwipeDirection) => void;
  
  /**
   * Minimum distance in pixels to trigger swipe
   * @default 50
   */
  threshold?: number;
  
  /**
   * Whether to trigger haptic feedback on swipe completion
   * @default true
   */
  enableHaptics?: boolean;
  
  /**
   * Haptic feedback style
   * @default Haptics.ImpactFeedbackStyle.Light
   */
  hapticStyle?: Haptics.ImpactFeedbackStyle;
  
  /**
   * Spring configuration for spring-back animation on cancellation
   * @default ANIMATION_CONFIGS.spring.gentle
   */
  springConfig?: SpringConfig;
  
  /**
   * Whether to enable animated values for gesture-driven animations
   * @default true
   */
  enableAnimatedValues?: boolean;
}

/**
 * Return value from useSwipeGesture hook
 */
export interface UseSwipeGestureReturn {
  /**
   * Gesture handler to attach to GestureDetector
   */
  gesture: ReturnType<typeof Gesture.Pan>;
  
  /**
   * Animated style object for gesture-driven animations
   */
  animatedStyle: ReturnType<typeof useAnimatedStyle>;
  
  /**
   * Shared values for custom animations
   */
  translationX: ReturnType<typeof useSharedValue<number>>;
  translationY: ReturnType<typeof useSharedValue<number>>;
}

/**
 * Hook for creating swipe gesture detection with haptic feedback
 * 
 * @example
 * ```tsx
 * import { GestureDetector } from 'react-native-gesture-handler';
 * import Animated from 'react-native-reanimated';
 * 
 * // Basic usage
 * const { gesture, animatedStyle } = useSwipeGesture({
 *   onSwipe: (direction) => {
 *     console.log('Swiped:', direction);
 *   }
 * });
 * 
 * return (
 *   <GestureDetector gesture={gesture}>
 *     <Animated.View style={animatedStyle}>
 *       <Text>Swipe me!</Text>
 *     </Animated.View>
 *   </GestureDetector>
 * );
 * 
 * // Custom threshold and haptics
 * const { gesture, animatedStyle } = useSwipeGesture({
 *   onSwipe: (direction) => dismissItem(direction),
 *   threshold: 100,
 *   enableHaptics: true,
 *   hapticStyle: Haptics.ImpactFeedbackStyle.Medium
 * });
 * 
 * // Access translation values for custom animations
 * const { gesture, translationX, translationY } = useSwipeGesture({
 *   onSwipe: handleSwipe,
 *   enableAnimatedValues: true
 * });
 * ```
 * 
 * @param config - Configuration options for the gesture
 * @returns Object containing gesture handler, animated style, and translation values
 */
export function useSwipeGesture(config: UseSwipeGestureConfig): UseSwipeGestureReturn {
  const {
    onSwipe,
    threshold = 50,
    enableHaptics = true,
    hapticStyle = Haptics.ImpactFeedbackStyle.Light,
    springConfig = ANIMATION_CONFIGS.spring.gentle,
    enableAnimatedValues = true,
  } = config;

  const shouldReduceMotion = useReducedMotion();

  // Shared values for translation
  const translationX = useSharedValue(0);
  const translationY = useSharedValue(0);

  // Trigger haptic feedback
  const triggerHaptic = useCallback(() => {
    if (enableHaptics) {
      Haptics.impactAsync(hapticStyle).catch(() => {
        // Silently fail - haptics are enhancement, not requirement
      });
    }
  }, [enableHaptics, hapticStyle]);

  // Determine swipe direction and trigger callback
  const handleSwipeComplete = useCallback((deltaX: number, deltaY: number) => {
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);
    
    let direction: SwipeDirection;
    
    // Determine primary direction based on larger delta
    if (absX > absY) {
      direction = deltaX > 0 ? 'right' : 'left';
    } else {
      direction = deltaY > 0 ? 'down' : 'up';
    }
    
    // Trigger haptic feedback
    triggerHaptic();
    
    // Trigger callback
    onSwipe(direction);
  }, [onSwipe, triggerHaptic]);

  // Create pan gesture
  const gesture = Gesture.Pan()
    .onUpdate((event) => {
      'worklet';
      if (enableAnimatedValues) {
        translationX.value = event.translationX;
        translationY.value = event.translationY;
      }
    })
    .onEnd((event) => {
      'worklet';
      const absX = Math.abs(event.translationX);
      const absY = Math.abs(event.translationY);
      const maxTranslation = Math.max(absX, absY);
      
      // Check if swipe threshold is met
      if (maxTranslation >= threshold) {
        // Swipe completed - trigger callback
        runOnJS(handleSwipeComplete)(event.translationX, event.translationY);
      } else {
        // Swipe cancelled - spring back to original position
        if (enableAnimatedValues) {
          if (shouldReduceMotion) {
            translationX.value = 0;
            translationY.value = 0;
          } else {
            translationX.value = withSpring(0, springConfig);
            translationY.value = withSpring(0, springConfig);
          }
        }
      }
    });

  // Animated style for gesture-driven animations
  const animatedStyle = useAnimatedStyle(() => {
    if (!enableAnimatedValues) {
      return {};
    }
    
    return {
      transform: [
        { translateX: translationX.value },
        { translateY: translationY.value },
      ],
    };
  });

  return {
    gesture,
    animatedStyle,
    translationX,
    translationY,
  };
}
