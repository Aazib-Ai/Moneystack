/**
 * Chip Component
 * 
 * Tag and filter component with variants and dismissible option.
 * 
 * Features:
 * - Variants (default, selected, outlined)
 * - Primary background color for selected state
 * - Small border radius from theme
 * - Dismissible variant with close icon
 * - Scale animation (0.95) and haptic feedback on press
 * - Prefix icon with consistent spacing
 * - Caption typography variant
 * 
 * Requirements: 19.1, 19.2, 19.3, 19.4, 19.5, 19.6, 19.7
 */

import { useScaleAnimation } from '@/components/animations/hooks/useScaleAnimation';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useUnistyles } from 'react-native-unistyles';
import { Text } from '../Text';
import { Icon } from './Icon';

type ChipVariant = 'default' | 'selected' | 'outlined';
type ChipSize = 'small' | 'medium';

export interface ChipProps {
  /**
   * Chip variant
   * - default: surface background with border
   * - selected: primary background
   * - outlined: transparent background with border
   */
  variant?: ChipVariant;
  
  /**
   * Label text to display
   */
  label: string;
  
  /**
   * Prefix icon name (Ionicons)
   * Displayed before the label with consistent spacing
   */
  icon?: string;
  
  /**
   * Make chip dismissible with close icon
   */
  dismissible?: boolean;
  
  /**
   * Callback when chip is pressed
   */
  onPress?: () => void;
  
  /**
   * Callback when dismiss icon is pressed
   * Only applies when dismissible is true
   */
  onDismiss?: () => void;
  
  /**
   * Size variant
   * - small: compact padding
   * - medium: standard padding (default)
   */
  size?: ChipSize;
  
  /**
   * Accessibility label for screen readers
   */
  accessibilityLabel?: string;
}

/**
 * Size specifications
 */
const SIZE_CONFIG = {
  small: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    iconSize: 14,
    gap: 4,
  },
  medium: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    iconSize: 16,
    gap: 6,
  },
};

/**
 * Chip component for tags and filters
 */
export const Chip: React.FC<ChipProps> = ({
  variant = 'default',
  label,
  icon,
  dismissible = false,
  onPress,
  onDismiss,
  size = 'medium',
  accessibilityLabel,
}) => {
  const { theme } = useUnistyles();
  const { animatedStyle, scaleDown, scaleUp } = useScaleAnimation({
    scaleValue: 0.95,
    animationType: 'spring',
  });
  
  const sizeConfig = SIZE_CONFIG[size];
  
  // Get variant styles
  const getVariantStyles = () => {
    switch (variant) {
      case 'selected':
        return {
          backgroundColor: theme.colors.primary,
          borderColor: theme.colors.primary,
          textColor: 'inverseText' as const,
        };
      case 'outlined':
        return {
          backgroundColor: 'transparent',
          borderColor: theme.colors.border,
          textColor: 'textBody' as const,
        };
      case 'default':
      default:
        return {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          textColor: 'textBody' as const,
        };
    }
  };
  
  const variantStyles = getVariantStyles();
  
  // Handle press
  const handlePressIn = () => {
    if (onPress) scaleDown();
  };
  
  const handlePressOut = () => {
    if (onPress) scaleUp();
  };
  
  const handlePress = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.();
  };
  
  const handleDismiss = async (e: any) => {
    e.stopPropagation();
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onDismiss?.();
  };
  
  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress ? handlePress : undefined}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
    >
      {/* Animated.View handles only the scale to avoid Reanimated v4 style type conflict */}
      <Animated.View style={animatedStyle as any}>
        <View
          style={[
            styles.chip,
            {
              paddingVertical: sizeConfig.paddingVertical,
              paddingHorizontal: sizeConfig.paddingHorizontal,
              backgroundColor: variantStyles.backgroundColor,
              borderColor: variantStyles.borderColor,
              borderRadius: theme.radii.small,
              gap: sizeConfig.gap,
            },
          ]}
        >
          {/* Prefix Icon */}
          {icon && (
            <Icon
              name={icon}
              size={sizeConfig.iconSize}
              color={variantStyles.textColor}
            />
          )}
          
          {/* Label */}
          <Text
            variant="caption"
            color={variantStyles.textColor}
          >
            {label}
          </Text>
        
          {/* Dismiss Icon */}
          {dismissible && (
            <Pressable
              onPress={handleDismiss}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Dismiss"
            >
              <Ionicons
                name="close"
                size={sizeConfig.iconSize}
                color={theme.colors[variantStyles.textColor]}
              />
            </Pressable>
          )}
        </View>
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
});
