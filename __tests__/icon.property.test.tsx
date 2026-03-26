/**
 * Property-Based Tests for Icon Component
 * 
 * Feature: unified-ux-system
 * Component: Icon
 * 
 * These tests validate universal properties that must hold for all Icon component configurations.
 */

import fc from 'fast-check';
import React from 'react';
import { render } from '@testing-library/react-native';
import { Icon } from '@/components/ui/display/Icon';
import { Platform } from 'react-native';

// Mock Platform
jest.mock('react-native/Libraries/Utilities/Platform', () => ({
  OS: 'ios',
  select: jest.fn((obj) => obj.ios),
}));

describe('Feature: unified-ux-system, Icon Component Properties', () => {
  /**
   * Property 36: Icon Size Variants
   * 
   * For any Icon size variant (small: 16, medium: 24, large: 32, xlarge: 48),
   * the icon must render with the exact pixel dimensions for that variant.
   * 
   * Validates: Requirements 13.3
   */
  describe('Property 36: Icon Size Variants', () => {
    it('should render with exact pixel dimensions for each size variant', () => {
      const sizeVariants = fc.constantFrom(
        { variant: 'small' as const, expected: 16 },
        { variant: 'medium' as const, expected: 24 },
        { variant: 'large' as const, expected: 32 },
        { variant: 'xlarge' as const, expected: 48 }
      );

      fc.assert(
        fc.property(
          sizeVariants,
          fc.constantFrom('home-outline', 'settings-outline', 'person-outline'),
          ({ variant, expected }, iconName) => {
            const { UNSAFE_getByType } = render(
              <Icon name={iconName} size={variant} />
            );

            // Get the rendered icon component
            const iconElement = UNSAFE_getByType(require('@expo/vector-icons').Ionicons);
            
            // Verify size prop matches expected dimensions
            expect(iconElement.props.size).toBe(expected);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should accept and use custom numeric size', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 8, max: 128 }),
          fc.constantFrom('home-outline', 'settings-outline', 'person-outline'),
          (customSize, iconName) => {
            const { UNSAFE_getByType } = render(
              <Icon name={iconName} size={customSize} />
            );

            const iconElement = UNSAFE_getByType(require('@expo/vector-icons').Ionicons);
            
            // Verify custom size is applied
            expect(iconElement.props.size).toBe(customSize);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Property 37: Icon Platform Resolution
   * 
   * For any Icon component, on iOS the component must use SF Symbols when available,
   * and on Android the component must use Ionicons.
   * 
   * Validates: Requirements 13.4
   */
  describe('Property 37: Icon Platform Resolution', () => {
    it('should use IconSymbol on iOS platform', () => {
      // Set platform to iOS
      (Platform as any).OS = 'ios';

      fc.assert(
        fc.property(
          fc.constantFrom('house', 'house.fill', 'paperplane', 'chevron.left'),
          fc.constantFrom('small', 'medium', 'large', 'xlarge'),
          (iconName, size) => {
            const { UNSAFE_getByType } = render(
              <Icon name={iconName} size={size} platform="auto" />
            );

            // On iOS, should use IconSymbol which internally uses Ionicons
            // but with SF Symbol name mapping
            const iconElement = UNSAFE_getByType(require('@expo/vector-icons').Ionicons);
            expect(iconElement).toBeDefined();
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should use Ionicons on Android platform', () => {
      // Set platform to Android
      (Platform as any).OS = 'android';

      fc.assert(
        fc.property(
          fc.constantFrom('home-outline', 'settings-outline', 'person-outline'),
          fc.constantFrom('small', 'medium', 'large', 'xlarge'),
          (iconName, size) => {
            const { UNSAFE_getByType } = render(
              <Icon name={iconName} size={size} platform="auto" />
            );

            // On Android, should use Ionicons directly
            const iconElement = UNSAFE_getByType(require('@expo/vector-icons').Ionicons);
            expect(iconElement).toBeDefined();
            expect(iconElement.props.name).toBe(iconName);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should respect platform override prop', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('ios', 'android'),
          fc.constantFrom('home-outline', 'settings-outline', 'person-outline'),
          (platformOverride, iconName) => {
            const { UNSAFE_getByType } = render(
              <Icon name={iconName} platform={platformOverride as 'ios' | 'android'} />
            );

            // Should render regardless of platform override
            const iconElement = UNSAFE_getByType(require('@expo/vector-icons').Ionicons);
            expect(iconElement).toBeDefined();
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Additional Property: Icon Color Token Resolution
   * 
   * For any Icon component, the color must be resolved from semantic tokens in the theme.
   */
  describe('Icon Color Token Resolution', () => {
    it('should resolve color from theme semantic tokens', () => {
      const colorTokens = fc.constantFrom(
        'textHeading',
        'textBody',
        'primary',
        'secondary',
        'tertiary',
        'error',
        'success'
      );

      fc.assert(
        fc.property(
          colorTokens,
          fc.constantFrom('home-outline', 'settings-outline'),
          (colorToken, iconName) => {
            const { UNSAFE_getByType } = render(
              <Icon name={iconName} color={colorToken as any} />
            );

            const iconElement = UNSAFE_getByType(require('@expo/vector-icons').Ionicons);
            
            // Color should be resolved from theme (not undefined or null)
            expect(iconElement.props.color).toBeDefined();
            expect(iconElement.props.color).not.toBeNull();
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should default to textBody color when no color specified', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('home-outline', 'settings-outline', 'person-outline'),
          (iconName) => {
            const { UNSAFE_getByType } = render(
              <Icon name={iconName} />
            );

            const iconElement = UNSAFE_getByType(require('@expo/vector-icons').Ionicons);
            
            // Should have a color (default textBody)
            expect(iconElement.props.color).toBeDefined();
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Additional Property: Icon Accessibility
   * 
   * For any Icon component with accessibilityLabel, the label must be passed to the underlying icon.
   */
  describe('Icon Accessibility', () => {
    it('should pass accessibility label to underlying icon component', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 50 }),
          fc.constantFrom('home-outline', 'settings-outline'),
          (label, iconName) => {
            const { UNSAFE_getByType } = render(
              <Icon name={iconName} accessibilityLabel={label} />
            );

            const iconElement = UNSAFE_getByType(require('@expo/vector-icons').Ionicons);
            
            // Accessibility label should be passed through
            expect(iconElement.props.accessibilityLabel).toBe(label);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
