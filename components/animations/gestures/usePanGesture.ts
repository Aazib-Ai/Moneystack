/**
 * usePanGesture Hook
 * 
 * Provides pan gesture detection with configurable threshold and haptic feedback.
 * Used for draggable components and interactive drag-to-reorder interfaces.
 * 
 * @module animations/gestures/usePanGesture
 * 
 * **Validates: Requirements 21.2, 21.4, 21.5, 21.6, 21.7**
 */

import { useReducedMotion } from '@/hooks/useReducedMotion';
import * as Haptics from 'expo-haptics';
import { useCallback } from 'react';
import { Gesture } from 'react-native-gesture-handler';
import { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { ANIMATION_CONFIGS, SpringConfig } from '../constants';

/**
 * Configuration options for pan gesture
 */
export interface UsePanGestureConfig {
  /**
   * Callback triggered when pan gesture completes
   * @param translationX - Final X translation in pixels
   * @param translationY - Final Y translation in pixels
   */
  onPanComplete?: (translationX: number, translationY: number) => void;
  
  /**
   * Callback triggered during pan gesture updates
   * @param translationX - Current X translation in pixels
   * @param translationY - Current Y translation in pixels
   */
  onPanUpdate?: (translationX: number, translationY: number) => void;
  
  /**
   * Minimum distance in pixels to consider gesture as active
   * @default 10
   */
  threshold?: number;
  
  /**
   * Whether to trigger haptic feedback on gesture completion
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
  
  /**
   * Whether to automatically spring back to origin on gesture end
   * @default true
   */
  springBackOnEnd?: boolean;
  
  /**
   * Minimum velocity to consider gesture as completed (pixels/second)
   * If velocity is below this threshold, gesture is cancelled
   * @default 0
   */
  minVelocity?: number;
}

/**
 * Return value from usePanGesture hook
 */
export interface UsePanGestureReturn {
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
  
  /**
   * Whether the gesture is currently active
   */
  isActive: ReturnType<typeof useSharedValue<boolean>>;
}

/**
 * Hook for creating pan gesture detection with haptic feedback
 * 
 * @example
 * ```tsx
 * import { GestureDetector } from 'react-native-gesture-handler';
 * import Animated from 'react-native-reanimated';
 * 
 * // Basic draggable component
 * const { gesture, animatedStyle } = usePanGesture({
 *   onPanComplete: (x, y) => {
 *     console.log('Dragged to:', x, y);
 *   }
 * });
 * 
 * return (
 *   <GestureDetector gesture={gesture}>
 *     <Animated.View style={animatedStyle}>
 *       <Text>Drag me!</Text>
 *     </Animated.View>
 *   </GestureDetector>
 * );
 * 
 * // Custom threshold and no spring-back
 * const { gesture, animatedStyle } = usePanGesture({
 *   onPanComplete: (x, y) => savePosition(x, y),
 *   threshold: 20,
 *   springBackOnEnd: false,
 *   enableHaptics: true
 * });
 * 
 * // Access translation values for custom animations
 * const { gesture, translationX, translationY, isActive } = usePanGesture({
 *   onPanUpdate: (x, y) => updatePreview(x, y),
 *   onPanComplete: (x, y) => finalizePosition(x, y),
 *   enableAnimatedValues: true
 * });
 * ```
 * 
 * @param config - Configuration options for the gesture
 * @returns Object containing gesture handler, animated style, and translation values
 */
export function usePanGesture(config: UsePanGestureConfig = {}): UsePanGestureReturn {
  const {
    onPanComplete,
    onPanUpdate,
    threshold = 10,
    enableHaptics = true,
    hapticStyle = Haptics.ImpactFeedbackStyle.Light,
    springConfig = ANIMATION_CONFIGS.spring.gentle,
    enableAnimatedValues = true,
    springBackOnEnd = true,
    minVelocity = 0,
  } = config;

  const shouldReduceMotion = useReducedMotion();

  // Shared values for translation
  const translationX = useSharedValue(0);
  const translationY = useSharedValue(0);
  const isActive = useSharedValue(false);

  // Trigger haptic feedback
  const triggerHaptic = useCallback(() => {
    if (enableHaptics) {
      Haptics.impactAsync(hapticStyle).catch(() => {
        // Silently fail - haptics are enhancement, not requirement
      });
    }
  }, [enableHaptics, hapticStyle]);

  // Handle pan update
  const handlePanUpdate = useCallback((x: number, y: number) => {
    if (onPanUpdate) {
      onPanUpdate(x, y);
    }
  }, [onPanUpdate]);

  // Handle pan completion
  const handlePanComplete = useCallback((x: number, y: number) => {
    // Trigger haptic feedback
    triggerHaptic();
    
    // Trigger callback
    if (onPanComplete) {
      onPanComplete(x, y);
    }
  }, [onPanComplete, triggerHaptic]);

  // Create pan gesture
  const gesture = Gesture.Pan()
    .onBegin(() => {
      'worklet';
      isActive.value = true;
    })
    .onUpdate((event) => {
      'worklet';
      if (enableAnimatedValues) {
        translationX.value = event.translationX;
        translationY.value = event.translationY;
      }
      
      // Trigger update callback on JS thread
      if (onPanUpdate) {
        // Use queueMicrotask for better performance than runOnJS
        queueMicrotask(() => {
          handlePanUpdate(event.translationX, event.translationY);
        });
      }
    })
    .onEnd((event) => {
      'worklet';
      isActive.value = false;
      
      const absX = Math.abs(event.translationX);
      const absY = Math.abs(event.translationY);
      const maxTranslation = Math.max(absX, absY);
      
      // Calculate velocity magnitude
      const velocityX = Math.abs(event.velocityX);
      const velocityY = Math.abs(event.velocityY);
      const maxVelocity = Math.max(velocityX, velocityY);
      
      // Check if pan threshold is met and velocity is sufficient
      if (maxTranslation >= threshold && maxVelocity >= minVelocity) {
        // Pan completed - trigger callback
        queueMicrotask(() => {
          handlePanComplete(event.translationX, event.translationY);
        });
        
        // Spring back if configured
        if (springBackOnEnd && enableAnimatedValues) {
          if (shouldReduceMotion) {
            translationX.value = 0;
            translationY.value = 0;
          } else {
            translationX.value = withSpring(0, springConfig);
            translationY.value = withSpring(0, springConfig);
          }
        }
      } else {
        // Pan cancelled - spring back to original position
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
    })
    .onFinalize(() => {
      'worklet';
      isActive.value = false;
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
    isActive,
  };
}
