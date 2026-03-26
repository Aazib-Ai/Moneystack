/**
 * Card Component
 * 
 * Container component with elevation variants extending Box primitive.
 * 
 * Features:
 * - Extends Box primitive for consistent spacing and layout
 * - Surface background color and card border radius from theme
 * - Elevation variants (flat, raised, elevated) with appropriate shadow styling
 * - Pressable variant with scale animation (0.98) and haptic feedback
 * - Consistent padding tokens (md, lg) from theme
 * - Optional header, body, and footer sections
 * 
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7
 */

import { useScaleAnimation } from '@/components/animations/hooks/useScaleAnimation';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useUnistyles } from 'react-native-unistyles';
import { Box, BoxProps } from '../Box';

type ElevationVariant = 'flat' | 'raised' | 'elevated';

export interface CardProps extends Omit<BoxProps, 'bg'> {
  /**
   * Elevation variant determines shadow styling
   * - flat: no shadow, border only
   * - raised: shadowOffset {0, 1}, shadowOpacity 0.1, shadowRadius 2
   * - elevated: shadowOffset {0, 4}, shadowOpacity 0.15, shadowRadius 8
   */
  variant?: ElevationVariant;
  
  /**
   * Whether the card is pressable
   * When true, applies scale animation (0.98) and haptic feedback on press
   */
  pressable?: boolean;
  
  /**
   * Press handler for pressable cards
   */
  onPress?: () => void;
  
  /**
   * Optional header section
   */
  header?: React.ReactNode;
  
  /**
   * Optional footer section
   */
  footer?: React.ReactNode;
  
  /**
   * Card body content
   */
  children: React.ReactNode;
  
  /**
   * Accessibility label for screen readers
   */
  accessibilityLabel?: string;
}

/**
 * Elevation specifications
 */
const ELEVATION_CONFIG = {
  flat: {
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  raised: {
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  elevated: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
};

/**
 * Card component for content containers with elevation
 */
export const Card: React.FC<CardProps> = ({
  variant = 'raised',
  pressable = false,
  onPress,
  header,
  footer,
  children,
  accessibilityLabel,
  p,
  style,
  ...boxProps
}) => {
  const { theme } = useUnistyles();
  
  // Scale animation for pressable cards
  const { animatedStyle, scaleDown, scaleUp } = useScaleAnimation({
    scaleValue: 0.98,
    enableHaptics: pressable,
    hapticStyle: Haptics.ImpactFeedbackStyle.Light,
  });
  
  // Get elevation styling
  const elevationStyle = ELEVATION_CONFIG[variant];
  
  // Card styling
  const cardStyle = {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.card,
    shadowColor: theme.colors.shadow,
    ...elevationStyle,
    // Add border for flat variant
    ...(variant === 'flat' && {
      borderWidth: 1,
      borderColor: theme.colors.border,
    }),
  };
  
  // Default padding (md if not specified)
  const defaultPadding = p || 'md';
  
  // Render card content
  const renderContent = () => (
    <Box p={defaultPadding} {...boxProps} style={[cardStyle, style] as any}>
      {header && (
        <View style={styles.section}>
          {header}
        </View>
      )}
      <View style={styles.body}>
        {children}
      </View>
      {footer && (
        <View style={styles.section}>
          {footer}
        </View>
      )}
    </Box>
  );
  
  // If pressable, wrap in Animated.View with Pressable
  if (pressable && onPress) {
    return (
      <Animated.View style={animatedStyle as any}>
        <Pressable
          onPress={onPress}
          onPressIn={scaleDown}
          onPressOut={scaleUp}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel || 'Card'}
        >
          {renderContent()}
        </Pressable>
      </Animated.View>
    );
  }
  
  // Non-pressable card
  return (
    <View
      accessibilityRole="none"
      accessibilityLabel={accessibilityLabel}
    >
      {renderContent()}
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: 12,
  },
  body: {
    // Body content
  },
});
