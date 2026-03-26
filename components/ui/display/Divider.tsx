/**
 * Divider Component
 * 
 * Content separator component with horizontal and vertical orientations.
 * 
 * Features:
 * - Horizontal and vertical orientations
 * - Thickness variants (thin: 1px, medium: 2px, thick: 4px)
 * - Spacing variants using theme spacing tokens
 * - Optional label text with centered layout
 * - Border color from semantic tokens with 0.5 opacity
 * 
 * Requirements: 17.1, 17.2, 17.3, 17.4, 17.5, 17.6, 17.7
 */

import React from 'react';
import { View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import { Box } from '../Box';
import { Text } from '../Text';

type ThicknessVariant = 'thin' | 'medium' | 'thick';
type SpacingToken = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';

export interface DividerProps {
  /**
   * Orientation of the divider
   * - horizontal: Divides content vertically (default)
   * - vertical: Divides content horizontally
   */
  orientation?: 'horizontal' | 'vertical';
  
  /**
   * Thickness variant
   * - thin: 1px
   * - medium: 2px (default)
   * - thick: 4px
   */
  thickness?: ThicknessVariant;
  
  /**
   * Spacing token for margin
   * Applies margin based on orientation:
   * - horizontal: marginVertical
   * - vertical: marginHorizontal
   */
  spacing?: SpacingToken;
  
  /**
   * Optional label text for section separation
   * When provided, text is centered with line segments on sides
   */
  label?: string;
  
  /**
   * Accessibility label for screen readers
   */
  accessibilityLabel?: string;
}

/**
 * Thickness mapping in pixels
 */
const THICKNESS_MAP: Record<ThicknessVariant, number> = {
  thin: 1,
  medium: 2,
  thick: 4,
};

/**
 * Divider component for content separation
 */
export const Divider: React.FC<DividerProps> = ({
  orientation = 'horizontal',
  thickness = 'medium',
  spacing,
  label,
  accessibilityLabel,
}) => {
  const { theme } = useUnistyles();
  
  // Resolve thickness
  const resolvedThickness = THICKNESS_MAP[thickness];
  
  // Resolve spacing
  const resolvedSpacing = spacing ? theme.spacing[spacing] : 0;
  
  // Resolve border color with 0.5 opacity
  const borderColor = theme.colors.border;
  
  // Horizontal divider (default)
  if (orientation === 'horizontal') {
    if (label) {
      // Horizontal divider with label
      return (
        <Box
          row
          align="center"
          gap="sm"
          style={{
            marginVertical: resolvedSpacing,
          }}
          accessibilityLabel={accessibilityLabel || `Divider: ${label}`}
          accessibilityRole="none"
        >
          <View
            style={{
              flex: 1,
              height: resolvedThickness,
              backgroundColor: borderColor,
              opacity: 0.5,
            }}
          />
          <Text variant="caption" color="tertiary">
            {label}
          </Text>
          <View
            style={{
              flex: 1,
              height: resolvedThickness,
              backgroundColor: borderColor,
              opacity: 0.5,
            }}
          />
        </Box>
      );
    }
    
    // Horizontal divider without label
    return (
      <View
        style={{
          height: resolvedThickness,
          backgroundColor: borderColor,
          opacity: 0.5,
          marginVertical: resolvedSpacing,
        }}
        accessibilityLabel={accessibilityLabel || 'Divider'}
        accessibilityRole="none"
      />
    );
  }
  
  // Vertical divider
  if (label) {
    // Vertical divider with label (rotated layout)
    return (
      <Box
        align="center"
        justify="center"
        gap="sm"
        style={{
          marginHorizontal: resolvedSpacing,
        }}
        accessibilityLabel={accessibilityLabel || `Divider: ${label}`}
        accessibilityRole="none"
      >
        <View
          style={{
            flex: 1,
            width: resolvedThickness,
            backgroundColor: borderColor,
            opacity: 0.5,
          }}
        />
        <Text variant="caption" color="tertiary">
          {label}
        </Text>
        <View
          style={{
            flex: 1,
            width: resolvedThickness,
            backgroundColor: borderColor,
            opacity: 0.5,
          }}
        />
      </Box>
    );
  }
  
  // Vertical divider without label
  return (
    <View
      style={{
        width: resolvedThickness,
        backgroundColor: borderColor,
        opacity: 0.5,
        marginHorizontal: resolvedSpacing,
        alignSelf: 'stretch',
      }}
      accessibilityLabel={accessibilityLabel || 'Divider'}
      accessibilityRole="none"
    />
  );
};
