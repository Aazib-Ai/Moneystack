/**
 * Button Component
 * 
 * Interactive button with variants, sizes, and animations.
 * 
 * Features:
 * - Variants (primary, secondary, tertiary, danger) using semantic tokens
 * - Size variants (small: 36px, medium: 48px, large: 56px)
 * - Scale animation (0.95) and haptic feedback on press
 * - Disabled state with reduced opacity
 * - Loading state with activity indicator
 * - Pill-shaped border radius (999) for primary actions
 * - Icon-only, text-only, and icon+text configurations
 * - Full width support
 * 
 * Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8
 */

import { ANIMATION_CONFIGS, TOUCH_TARGET_SIZE } from '@/components/animations/constants';
import { useScaleAnimation } from '@/components/animations/hooks/useScaleAnimation';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { useUnistyles } from 'react-native-unistyles';
import { Box } from '../Box';
import { Text } from '../Text';
import { Icon } from '../display/Icon';

type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger';
type ButtonSize = 'small' | 'medium' | 'large';
type IconPosition = 'left' | 'right';

export interface ButtonProps {
  /**
   * Button variant determines styling
   * - primary: bg=primary, text=textOnPrimary, borderRadius=button (pill)
   * - secondary: bg=surface, text=textHeading, border=border
   * - tertiary: bg=transparent, text=primary
   * - danger: bg=error, text=inverseText
   */
  variant: ButtonVariant;
  
  /**
   * Button size determines height, padding, and typography
   * - small: height 36px, padding 12px horizontal, fontSize caption
   * - medium: height 48px, padding 16px horizontal, fontSize body
   * - large: height 56px, padding 24px horizontal, fontSize subheading
   */
  size?: ButtonSize;
  
  /**
   * Press handler
   */
  onPress: () => void;
  
  /**
   * Disabled state - reduced opacity, no onPress or haptic
   */
  disabled?: boolean;
  
  /**
   * Loading state - shows activity indicator
   */
  loading?: boolean;
  
  /**
   * Icon name (SF Symbol on iOS, Ionicons on Android)
   */
  icon?: string;
  
  /**
   * Icon position relative to text
   */
  iconPosition?: IconPosition;
  
  /**
   * Button text content
   */
  children?: React.ReactNode;
  
  /**
   * Full width button
   */
  fullWidth?: boolean;
  
  /**
   * Accessibility label for screen readers
   */
  accessibilityLabel: string;
}

/**
 * Size specifications
 */
const SIZE_CONFIG = {
  small: {
    height: 36,
    paddingHorizontal: 12,
    fontSize: 'caption' as const,
    iconSize: 'small' as const,
  },
  medium: {
    height: 48,
    paddingHorizontal: 16,
    fontSize: 'body' as const,
    iconSize: 'medium' as const,
  },
  large: {
    height: 56,
    paddingHorizontal: 24,
    fontSize: 'subheading' as const,
    iconSize: 'medium' as const,
  },
};

/**
 * Button component for interactive actions
 */
export const Button: React.FC<ButtonProps> = ({
  variant,
  size = 'medium',
  onPress,
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  children,
  fullWidth = false,
  accessibilityLabel,
}) => {
  const { theme } = useUnistyles();
  
  // Scale animation with haptic feedback (disabled when button is disabled)
  const { animatedStyle, scaleDown, scaleUp } = useScaleAnimation({
    scaleValue: 0.95,
    springConfig: ANIMATION_CONFIGS.press,
    enableHaptics: !disabled && !loading,
    hapticStyle: Haptics.ImpactFeedbackStyle.Light,
  });
  
  // Get size configuration
  const sizeConfig = SIZE_CONFIG[size];
  
  // Get variant styling
  const variantStyle = getVariantStyle(variant, theme);
  
  // Determine if icon-only button
  const isIconOnly = icon && !children;
  
  // Button container style
  const buttonStyle: any = {
    height: sizeConfig.height,
    minHeight: TOUCH_TARGET_SIZE, // Ensure minimum touch target
    paddingHorizontal: isIconOnly ? 0 : sizeConfig.paddingHorizontal,
    width: isIconOnly ? sizeConfig.height : (fullWidth ? '100%' as const : undefined),
    borderRadius: variant === 'primary' ? theme.radii.button : theme.radii.input,
    ...variantStyle,
    opacity: disabled ? 0.5 : 1,
  };
  
  // Handle press
  const handlePress = () => {
    if (!disabled && !loading) {
      onPress();
    }
  };
  
  // Render icon
  const renderIcon = () => {
    if (!icon) return null;
    
    return (
      <Icon
        name={icon}
        size={sizeConfig.iconSize}
        color={variantStyle.textColor}
      />
    );
  };
  
  // Render content
  const renderContent = () => {
    if (loading) {
      return (
        <ActivityIndicator
          color={variantStyle.textColorValue}
          size={size === 'small' ? 'small' : 'large'}
        />
      );
    }
    
    return (
      <Box row center gap="sm">
        {icon && iconPosition === 'left' && renderIcon()}
        {children && (
          <Text
            variant={sizeConfig.fontSize === 'caption' ? 'caption' : 'body'}
            color={variantStyle.textColor}
            weight="medium"
          >
            {children}
          </Text>
        )}
        {icon && iconPosition === 'right' && renderIcon()}
      </Box>
    );
  };
  
  return (
    <Animated.View style={[animatedStyle as any, fullWidth && styles.fullWidth]}>
      <Pressable
        onPress={handlePress}
        onPressIn={!disabled && !loading ? scaleDown : undefined}
        onPressOut={!disabled && !loading ? scaleUp : undefined}
        disabled={disabled || loading}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{
          disabled: disabled || loading,
          busy: loading,
        }}
        style={[buttonStyle, styles.button]}
      >
        {renderContent()}
      </Pressable>
    </Animated.View>
  );
};

/**
 * Get variant styling based on button variant
 */
function getVariantStyle(variant: ButtonVariant, theme: any) {
  switch (variant) {
    case 'primary':
      return {
        backgroundColor: theme.colors.primary,
        textColor: 'textOnPrimary' as const,
        textColorValue: theme.colors.textOnPrimary,
      };
    case 'secondary':
      return {
        backgroundColor: theme.colors.surface,
        textColor: 'textHeading' as const,
        textColorValue: theme.colors.textHeading,
        borderWidth: 1,
        borderColor: theme.colors.border,
      };
    case 'tertiary':
      return {
        backgroundColor: 'transparent',
        textColor: 'primary' as const,
        textColorValue: theme.colors.primary,
      };
    case 'danger':
      return {
        backgroundColor: theme.colors.error,
        textColor: 'inverseText' as const,
        textColorValue: theme.colors.inverseText,
      };
  }
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
});
