/**
 * Badge Component
 * 
 * Status indicator and count display component.
 * 
 * Features:
 * - Variants (default, success, warning, error) using semantic tokens
 * - Size variants (small: 16px, medium: 20px, large: 24px)
 * - Numeric count with "99+" formatting for counts > 99
 * - Dot variant for simple status indication
 * - Positioning as overlay (top-right, top-left, bottom-right, bottom-left)
 * - Pill-shaped border radius (999)
 * 
 * Requirements: 16.1, 16.2, 16.3, 16.4, 16.5, 16.6, 16.7
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import { Text } from '../Text';

type BadgeVariant = 'default' | 'success' | 'warning' | 'error';
type BadgeSize = 'small' | 'medium' | 'large';
type BadgePosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';

export interface BadgeProps {
  /**
   * Badge variant determines background color
   * - default: primary color
   * - success: success color
   * - warning: tertiary color
   * - error: error color
   */
  variant?: BadgeVariant;
  
  /**
   * Size variant
   * - small: 16px height
   * - medium: 20px height (default)
   * - large: 24px height
   */
  size?: BadgeSize;
  
  /**
   * Numeric count to display
   * Numbers > 99 display as "99+"
   */
  count?: number;
  
  /**
   * Dot variant for simple status indication
   * When true, displays as a small dot without text
   */
  dot?: boolean;
  
  /**
   * Position as overlay on parent component
   * Only applies when used as a child of another component
   */
  position?: BadgePosition;
  
  /**
   * Children to wrap with badge overlay
   * When provided, badge is positioned as overlay
   */
  children?: React.ReactNode;
  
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
    height: 16,
    fontSize: 10,
    padding: 4,
    dotSize: 8,
  },
  medium: {
    height: 20,
    fontSize: 12,
    padding: 6,
    dotSize: 10,
  },
  large: {
    height: 24,
    fontSize: 14,
    padding: 8,
    dotSize: 12,
  },
};

/**
 * Position offset for overlay badges
 */
const POSITION_OFFSET = 4;

/**
 * Badge component for status indicators and counts
 */
export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  size = 'medium',
  count,
  dot = false,
  position = 'top-right',
  children,
  accessibilityLabel,
}) => {
  const { theme } = useUnistyles();
  
  // Resolve variant color
  const getVariantColor = () => {
    switch (variant) {
      case 'success':
        return theme.colors.success;
      case 'warning':
        return theme.colors.tertiary;
      case 'error':
        return theme.colors.error;
      case 'default':
      default:
        return theme.colors.primary;
    }
  };
  
  const backgroundColor = getVariantColor();
  const sizeConfig = SIZE_CONFIG[size];
  
  // Format count (99+ for numbers > 99)
  const formattedCount = count !== undefined && count > 99 ? '99+' : count?.toString();
  
  // Render badge content
  const renderBadge = () => {
    if (dot) {
      // Dot variant
      return (
        <View
          style={[
            styles.dot,
            {
              width: sizeConfig.dotSize,
              height: sizeConfig.dotSize,
              backgroundColor,
              borderRadius: 999,
            },
          ]}
          accessibilityLabel={accessibilityLabel || `${variant} status indicator`}
          accessibilityRole="text"
        />
      );
    }
    
    // Count or default badge
    return (
      <View
        style={[
          styles.badge,
          {
            minHeight: sizeConfig.height,
            paddingHorizontal: sizeConfig.padding,
            backgroundColor,
            borderRadius: 999, // Pill shape
          },
        ]}
        accessibilityLabel={accessibilityLabel || (count !== undefined ? `${count} items` : `${variant} badge`)}
        accessibilityRole="text"
      >
        {formattedCount && (
          <Text
            variant="caption"
            color="inverseText"
            style={{
              fontSize: sizeConfig.fontSize,
              lineHeight: sizeConfig.height,
            }}
          >
            {formattedCount}
          </Text>
        )}
      </View>
    );
  };
  
  // If children provided, render as overlay
  if (children) {
    const getPositionStyle = () => {
      const offset = -POSITION_OFFSET;
      
      switch (position) {
        case 'top-right':
          return { top: offset, right: offset };
        case 'top-left':
          return { top: offset, left: offset };
        case 'bottom-right':
          return { bottom: offset, right: offset };
        case 'bottom-left':
          return { bottom: offset, left: offset };
      }
    };
    
    return (
      <View style={styles.container}>
        {children}
        <View style={[styles.overlay, getPositionStyle()]}>
          {renderBadge()}
        </View>
      </View>
    );
  }
  
  // Standalone badge
  return renderBadge();
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  overlay: {
    position: 'absolute',
  },
  badge: {
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 20,
  },
  dot: {
    // Dot styles applied inline
  },
});
