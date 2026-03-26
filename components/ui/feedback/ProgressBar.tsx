/**
 * ProgressBar Component
 * 
 * Linear progress indicator with animated fill.
 * 
 * Features:
 * - Animate fill with spring physics on progress update
 * - Support color variants based on progress thresholds (default: primary, calm: budgetCalm, warn: budgetWarn, over: budgetOver)
 * - Support configurable height
 * - Support animated prop to enable/disable animation
 * - Support showLabel prop to display percentage
 * - Trigger haptic feedback at 100% progress
 * 
 * Requirements: 15.1, 15.2, 15.3, 15.6, 15.7
 */

import { ANIMATION_CONFIGS } from '@/components/animations/constants';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import { useUnistyles } from 'react-native-unistyles';
import { Box } from '../Box';
import { Text } from '../Text';

type ProgressVariant = 'default' | 'calm' | 'warn' | 'over';

export interface ProgressBarProps {
  /**
   * Progress value (0-100)
   */
  progress: number;
  
  /**
   * Color variant based on progress thresholds
   * - default: primary color
   * - calm: budgetCalm color (under budget)
   * - warn: budgetWarn color (approaching limit)
   * - over: budgetOver color (over budget)
   */
  variant?: ProgressVariant;
  
  /**
   * Bar height in pixels
   * Default: 8
   */
  height?: number;
  
  /**
   * Enable/disable animation
   * Default: true
   */
  animated?: boolean;
  
  /**
   * Show percentage label
   * Default: false
   */
  showLabel?: boolean;
}

/**
 * ProgressBar component for progress visualization
 */
export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  variant = 'default',
  height = 8,
  animated = true,
  showLabel = false,
}) => {
  const { theme } = useUnistyles();
  const progressValue = useSharedValue(0);
  const previousProgress = useRef(0);
  
  // Clamp progress to 0-100 range
  const clampedProgress = Math.max(0, Math.min(100, progress));
  
  // Get color based on variant
  const getColor = () => {
    switch (variant) {
      case 'calm':
        return theme.colors.success; // Using success as budgetCalm equivalent
      case 'warn':
        return theme.colors.tertiary; // Using tertiary as budgetWarn equivalent
      case 'over':
        return theme.colors.error; // Using error as budgetOver equivalent
      default:
        return theme.colors.primary;
    }
  };
  
  const fillColor = getColor();
  
  // Update progress with animation
  useEffect(() => {
    if (animated) {
      // Use spring animation for smooth progress updates
      progressValue.value = withSpring(clampedProgress, ANIMATION_CONFIGS.spring.gentle);
    } else {
      // Use timing for instant update
      progressValue.value = withTiming(clampedProgress, { duration: 0 });
    }
    
    // Trigger haptic feedback at 100%
    if (clampedProgress === 100 && previousProgress.current < 100) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    previousProgress.current = clampedProgress;
  }, [clampedProgress, animated]);
  
  // Animated fill style
  const fillStyle = useAnimatedStyle(() => {
    return {
      width: `${progressValue.value}%`,
    };
  });
  
  return (
    <Box>
      {/* Progress bar track */}
      <Box
        style={[
          styles.track,
          {
            height,
            backgroundColor: theme.colors.border,
            borderRadius: height / 2,
          },
        ]}
      >
        {/* Animated fill */}
        <Animated.View
          style={[
            styles.fill,
            fillStyle,
            {
              height,
              backgroundColor: fillColor,
              borderRadius: height / 2,
            },
          ]}
          testID="progress-fill"
        />
      </Box>
      
      {/* Optional percentage label */}
      {showLabel && (
        <Box mt="xs">
          <Text variant="caption" color="textBody">
            {Math.round(clampedProgress)}%
          </Text>
        </Box>
      )}
    </Box>
  );
};

const styles = StyleSheet.create({
  track: {
    overflow: 'hidden',
    width: '100%',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
});
