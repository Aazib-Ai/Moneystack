/**
 * Icon Component
 * 
 * Unified icon wrapper for IconSymbol (iOS) and Ionicons (Android/cross-platform).
 * 
 * Features:
 * - Size variants (small: 16, medium: 24, large: 32, xlarge: 48) and custom numeric size
 * - Color as semantic token name resolved from theme
 * - Filled and outlined variants
 * - Platform-specific resolution (SF Symbols on iOS, Ionicons on Android)
 * 
 * Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 13.6
 */

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Platform } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import { IconSymbol } from '../icon-symbol';

type SizeVariant = 'small' | 'medium' | 'large' | 'xlarge';
type ColorToken = 
  | 'textHeading' 
  | 'textBody' 
  | 'inverseText' 
  | 'primary' 
  | 'secondary' 
  | 'tertiary' 
  | 'error' 
  | 'activeTab' 
  | 'textOnActiveTab' 
  | 'textOnPrimary' 
  | 'expense' 
  | 'income' 
  | 'success' 
  | 'surface' 
  | 'loanAccent' 
  | 'assetAccent' 
  | 'goalAccent'
  | 'border';

export interface IconProps {
  /**
   * Icon name - SF Symbol name on iOS, Ionicons name on Android
   * For iOS: Use SF Symbol names (e.g., 'house', 'house.fill')
   * For Android: Use Ionicons names (e.g., 'home-outline', 'home')
   */
  name: string;
  
  /**
   * Size variant or custom numeric size
   * - small: 16px
   * - medium: 24px (default)
   * - large: 32px
   * - xlarge: 48px
   * - number: custom size in pixels
   */
  size?: SizeVariant | number;
  
  /**
   * Color as semantic token name from theme
   * Defaults to 'textBody'
   */
  color?: ColorToken;
  
  /**
   * Icon variant - filled or outlined
   * Note: This is a hint for icon selection, actual rendering depends on icon name
   */
  variant?: 'filled' | 'outlined';
  
  /**
   * Platform override - force specific platform rendering
   * - 'ios': Use IconSymbol (SF Symbols)
   * - 'android': Use Ionicons
   * - 'auto': Use platform default (default)
   */
  platform?: 'ios' | 'android' | 'auto';
  
  /**
   * Accessibility label for screen readers
   */
  accessibilityLabel?: string;
}

/**
 * Size mapping for variants
 */
const SIZE_MAP: Record<SizeVariant, number> = {
  small: 16,
  medium: 24,
  large: 32,
  xlarge: 48,
};

/**
 * Icon component that provides unified icon rendering across platforms
 */
export const Icon: React.FC<IconProps> = ({
  name,
  size = 'medium',
  color = 'textBody',
  variant = 'outlined',
  platform = 'auto',
  accessibilityLabel,
}) => {
  const { theme } = useUnistyles();
  
  // Resolve size
  const resolvedSize = typeof size === 'number' ? size : SIZE_MAP[size];
  
  // Resolve color from theme
  const resolvedColor = theme.colors[color] || theme.colors.textBody;
  
  // Determine which platform to use
  const useIOS = platform === 'ios' || (platform === 'auto' && Platform.OS === 'ios');
  
  // Render platform-specific icon
  if (useIOS) {
    // Use IconSymbol for iOS (SF Symbols)
    return (
      <IconSymbol
        name={name}
        size={resolvedSize}
        color={resolvedColor}
        accessibilityLabel={accessibilityLabel}
      />
    );
  }
  
  // Use Ionicons for Android and other platforms
  return (
    <Ionicons
      name={name as any}
      size={resolvedSize}
      color={resolvedColor}
      accessibilityLabel={accessibilityLabel}
    />
  );
};
