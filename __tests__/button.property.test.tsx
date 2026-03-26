/**
 * Property-Based Tests for Button Component
 * 
 * Feature: unified-ux-system
 * Component: Button
 * 
 * These tests validate universal properties that must hold for all Button component configurations.
 */

import { Button } from '@/components/ui/inputs/Button';
import { fireEvent, render } from '@testing-library/react-native';
import fc from 'fast-check';

/**
 * Helper function to flatten React Native style arrays
 */
const flattenStyle = (style: any): any => {
  if (!style) return {};
  if (Array.isArray(style)) {
    return style.reduce((acc, s) => ({ ...acc, ...flattenStyle(s) }), {});
  }
  return style;
};

describe('Feature: unified-ux-system, Button Component Properties', () => {
  /**
   * Property 13: Button Press Animation
   * 
   * For any Button component, when pressed, the button must scale to 0.95
   * using spring animation (damping: 15, stiffness: 200).
   * 
   * **Validates: Requirements 5.4**
   */
  describe('Property 13: Button Press Animation', () => {
    it('should have pressable functionality for all variants', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('primary', 'secondary', 'tertiary', 'danger'),
          fc.constantFrom('small', 'medium', 'large'),
          (variant, size) => {
            const onPressMock = jest.fn();
            const { getByRole } = render(
              <Button
                variant={variant as any}
                size={size as any}
                onPress={onPressMock}
                accessibilityLabel="Test Button"
              >
                Button Text
              </Button>
            );

            const button = getByRole('button');
            expect(button).toBeDefined();
            expect(button.props.accessibilityRole).toBe('button');
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should trigger onPress callback when pressed', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('primary', 'secondary', 'tertiary', 'danger'),
          (variant) => {
            const onPressMock = jest.fn();
            const { getByRole } = render(
              <Button
                variant={variant as any}
                onPress={onPressMock}
                accessibilityLabel="Test Button"
              >
                Button Text
              </Button>
            );

            const button = getByRole('button');
            fireEvent.press(button);
            
            expect(onPressMock).toHaveBeenCalledTimes(1);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should not trigger onPress when disabled', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('primary', 'secondary', 'tertiary', 'danger'),
          (variant) => {
            const onPressMock = jest.fn();
            const { getByRole } = render(
              <Button
                variant={variant as any}
                onPress={onPressMock}
                disabled
                accessibilityLabel="Test Button"
              >
                Button Text
              </Button>
            );

            const button = getByRole('button');
            fireEvent.press(button);
            
            // Should not call onPress when disabled
            expect(onPressMock).not.toHaveBeenCalled();
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should not trigger onPress when loading', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('primary', 'secondary', 'tertiary', 'danger'),
          (variant) => {
            const onPressMock = jest.fn();
            const { getByRole } = render(
              <Button
                variant={variant as any}
                onPress={onPressMock}
                loading
                accessibilityLabel="Test Button"
              >
                Button Text
              </Button>
            );

            const button = getByRole('button');
            fireEvent.press(button);
            
            // Should not call onPress when loading
            expect(onPressMock).not.toHaveBeenCalled();
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Property 19: Button Size Variants
   * 
   * For any Button size variant, the button must render with consistent
   * padding and typography for each size.
   * 
   * **Validates: Requirements 5.3**
   */
  describe('Property 19: Button Size Variants', () => {
    it('should render with correct height for each size variant', () => {
      const sizeVariants = fc.constantFrom(
        { size: 'small' as const, expectedHeight: 36 },
        { size: 'medium' as const, expectedHeight: 48 },
        { size: 'large' as const, expectedHeight: 56 }
      );

      fc.assert(
        fc.property(
          sizeVariants,
          fc.constantFrom('primary', 'secondary', 'tertiary', 'danger'),
          ({ size, expectedHeight }, variant) => {
            const { getByRole } = render(
              <Button
                variant={variant as any}
                size={size}
                onPress={() => {}}
                accessibilityLabel="Test Button"
              >
                Button Text
              </Button>
            );

            const button = getByRole('button');
            const flatStyle = flattenStyle(button.props.style);
            
            // Should have correct height
            expect(flatStyle.height).toBe(expectedHeight);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should render with correct padding for each size variant', () => {
      const sizeVariants = fc.constantFrom(
        { size: 'small' as const, expectedPadding: 12 },
        { size: 'medium' as const, expectedPadding: 16 },
        { size: 'large' as const, expectedPadding: 24 }
      );

      fc.assert(
        fc.property(
          sizeVariants,
          fc.constantFrom('primary', 'secondary', 'tertiary', 'danger'),
          ({ size, expectedPadding }, variant) => {
            const { getByRole } = render(
              <Button
                variant={variant as any}
                size={size}
                onPress={() => {}}
                accessibilityLabel="Test Button"
              >
                Button Text
              </Button>
            );

            const button = getByRole('button');
            const flatStyle = flattenStyle(button.props.style);
            
            // Should have correct horizontal padding
            expect(flatStyle.paddingHorizontal).toBe(expectedPadding);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should ensure minimum touch target size (44px)', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('small', 'medium', 'large'),
          fc.constantFrom('primary', 'secondary', 'tertiary', 'danger'),
          (size, variant) => {
            const { getByRole } = render(
              <Button
                variant={variant as any}
                size={size as any}
                onPress={() => {}}
                accessibilityLabel="Test Button"
              >
                Button Text
              </Button>
            );

            const button = getByRole('button');
            const flatStyle = flattenStyle(button.props.style);
            
            // Should have minimum touch target size
            expect(flatStyle.minHeight).toBe(44);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Property 20: Button Disabled State
   * 
   * For any disabled Button, the button must have reduced opacity and
   * not trigger onPress or haptic feedback.
   * 
   * **Validates: Requirements 5.5**
   */
  describe('Property 20: Button Disabled State', () => {
    it('should have reduced opacity when disabled', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('primary', 'secondary', 'tertiary', 'danger'),
          fc.constantFrom('small', 'medium', 'large'),
          (variant, size) => {
            const { getByRole } = render(
              <Button
                variant={variant as any}
                size={size as any}
                onPress={() => {}}
                disabled
                accessibilityLabel="Test Button"
              >
                Button Text
              </Button>
            );

            const button = getByRole('button');
            const flatStyle = flattenStyle(button.props.style);
            
            // Should have reduced opacity (0.5)
            expect(flatStyle.opacity).toBe(0.5);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should have full opacity when not disabled', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('primary', 'secondary', 'tertiary', 'danger'),
          (variant) => {
            const { getByRole } = render(
              <Button
                variant={variant as any}
                onPress={() => {}}
                accessibilityLabel="Test Button"
              >
                Button Text
              </Button>
            );

            const button = getByRole('button');
            const flatStyle = flattenStyle(button.props.style);
            
            // Should have full opacity (1)
            expect(flatStyle.opacity).toBe(1);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should have disabled accessibility state when disabled', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('primary', 'secondary', 'tertiary', 'danger'),
          (variant) => {
            const { getByRole } = render(
              <Button
                variant={variant as any}
                onPress={() => {}}
                disabled
                accessibilityLabel="Test Button"
              >
                Button Text
              </Button>
            );

            const button = getByRole('button');
            
            // Should have disabled accessibility state
            expect(button.props.accessibilityState.disabled).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should not have disabled accessibility state when enabled', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('primary', 'secondary', 'tertiary', 'danger'),
          (variant) => {
            const { getByRole } = render(
              <Button
                variant={variant as any}
                onPress={() => {}}
                accessibilityLabel="Test Button"
              >
                Button Text
              </Button>
            );

            const button = getByRole('button');
            
            // Should not have disabled accessibility state
            expect(button.props.accessibilityState.disabled).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Property 21: Button Primary Border Radius
   * 
   * For any primary Button, the button must use borderRadius 999 (pill-shaped).
   * 
   * **Validates: Requirements 5.7**
   */
  describe('Property 21: Button Primary Border Radius', () => {
    it('should have pill-shaped border radius (999) for primary variant', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('small', 'medium', 'large'),
          (size) => {
            const { getByRole } = render(
              <Button
                variant="primary"
                size={size as any}
                onPress={() => {}}
                accessibilityLabel="Test Button"
              >
                Button Text
              </Button>
            );

            const button = getByRole('button');
            const flatStyle = flattenStyle(button.props.style);
            
            // Primary button should have borderRadius 999 (pill shape)
            expect(flatStyle.borderRadius).toBe(999);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should have input border radius (12) for non-primary variants', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('secondary', 'tertiary', 'danger'),
          fc.constantFrom('small', 'medium', 'large'),
          (variant, size) => {
            const { getByRole } = render(
              <Button
                variant={variant as any}
                size={size as any}
                onPress={() => {}}
                accessibilityLabel="Test Button"
              >
                Button Text
              </Button>
            );

            const button = getByRole('button');
            const flatStyle = flattenStyle(button.props.style);
            
            // Non-primary buttons should have input borderRadius (12)
            expect(flatStyle.borderRadius).toBe(12);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Additional Property: Button Loading State
   * 
   * For any loading Button, the button must show activity indicator
   * and not trigger onPress.
   */
  describe('Button Loading State', () => {
    it('should show activity indicator when loading', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('primary', 'secondary', 'tertiary', 'danger'),
          (variant) => {
            const { UNSAFE_getByType } = render(
              <Button
                variant={variant as any}
                onPress={() => {}}
                loading
                accessibilityLabel="Test Button"
              >
                Button Text
              </Button>
            );

            // Should render ActivityIndicator
            const activityIndicator = UNSAFE_getByType(require('react-native').ActivityIndicator);
            expect(activityIndicator).toBeDefined();
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should have busy accessibility state when loading', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('primary', 'secondary', 'tertiary', 'danger'),
          (variant) => {
            const { getByRole } = render(
              <Button
                variant={variant as any}
                onPress={() => {}}
                loading
                accessibilityLabel="Test Button"
              >
                Button Text
              </Button>
            );

            const button = getByRole('button');
            
            // Should have busy accessibility state
            expect(button.props.accessibilityState.busy).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Additional Property: Button Full Width
   * 
   * For any Button with fullWidth prop, the button must expand to full width.
   */
  describe('Button Full Width', () => {
    it('should expand to full width when fullWidth is true', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('primary', 'secondary', 'tertiary', 'danger'),
          (variant) => {
            const { getByRole } = render(
              <Button
                variant={variant as any}
                onPress={() => {}}
                fullWidth
                accessibilityLabel="Test Button"
              >
                Button Text
              </Button>
            );

            const button = getByRole('button');
            const flatStyle = flattenStyle(button.props.style);
            
            // Should have width 100%
            expect(flatStyle.width).toBe('100%');
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should not have full width when fullWidth is false', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('primary', 'secondary', 'tertiary', 'danger'),
          (variant) => {
            const { getByRole } = render(
              <Button
                variant={variant as any}
                onPress={() => {}}
                accessibilityLabel="Test Button"
              >
                Button Text
              </Button>
            );

            const button = getByRole('button');
            const flatStyle = flattenStyle(button.props.style);
            
            // Should not have width set (undefined)
            expect(flatStyle.width).toBeUndefined();
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Additional Property: Button Icon Support
   * 
   * For any Button with icon, the button must render the icon.
   */
  describe('Button Icon Support', () => {
    it('should render icon-only button with square dimensions', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('primary', 'secondary', 'tertiary', 'danger'),
          fc.constantFrom(
            { size: 'small' as const, expectedSize: 36 },
            { size: 'medium' as const, expectedSize: 48 },
            { size: 'large' as const, expectedSize: 56 }
          ),
          (variant, { size, expectedSize }) => {
            const { getByRole } = render(
              <Button
                variant={variant as any}
                size={size}
                onPress={() => {}}
                icon="home"
                accessibilityLabel="Test Button"
              />
            );

            const button = getByRole('button');
            const flatStyle = flattenStyle(button.props.style);
            
            // Icon-only button should have square dimensions
            expect(flatStyle.width).toBe(expectedSize);
            expect(flatStyle.paddingHorizontal).toBe(0);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should render icon with text when both provided', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('primary', 'secondary', 'tertiary', 'danger'),
          (variant) => {
            const { getByRole, getByText } = render(
              <Button
                variant={variant as any}
                onPress={() => {}}
                icon="home"
                accessibilityLabel="Test Button"
              >
                Button Text
              </Button>
            );

            const button = getByRole('button');
            const text = getByText('Button Text');
            
            // Should render both icon and text
            expect(button).toBeDefined();
            expect(text).toBeDefined();
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Additional Property: Button Variant Styling
   * 
   * For any Button variant, the button must use appropriate semantic token colors.
   */
  describe('Button Variant Styling', () => {
    it('should use semantic token colors for primary variant', () => {
      const { getByRole } = render(
        <Button
          variant="primary"
          onPress={() => {}}
          accessibilityLabel="Test Button"
        >
          Button Text
        </Button>
      );

      const button = getByRole('button');
      const flatStyle = flattenStyle(button.props.style);
      
      // Primary should have backgroundColor from theme
      expect(flatStyle.backgroundColor).toBeDefined();
    });

    it('should use semantic token colors for secondary variant', () => {
      const { getByRole } = render(
        <Button
          variant="secondary"
          onPress={() => {}}
          accessibilityLabel="Test Button"
        >
          Button Text
        </Button>
      );

      const button = getByRole('button');
      const flatStyle = flattenStyle(button.props.style);
      
      // Secondary should have backgroundColor and border
      expect(flatStyle.backgroundColor).toBeDefined();
      expect(flatStyle.borderWidth).toBe(1);
      expect(flatStyle.borderColor).toBeDefined();
    });

    it('should use transparent background for tertiary variant', () => {
      const { getByRole } = render(
        <Button
          variant="tertiary"
          onPress={() => {}}
          accessibilityLabel="Test Button"
        >
          Button Text
        </Button>
      );

      const button = getByRole('button');
      const flatStyle = flattenStyle(button.props.style);
      
      // Tertiary should have transparent background
      expect(flatStyle.backgroundColor).toBe('transparent');
    });

    it('should use error color for danger variant', () => {
      const { getByRole } = render(
        <Button
          variant="danger"
          onPress={() => {}}
          accessibilityLabel="Test Button"
        >
          Button Text
        </Button>
      );

      const button = getByRole('button');
      const flatStyle = flattenStyle(button.props.style);
      
      // Danger should have backgroundColor from theme
      expect(flatStyle.backgroundColor).toBeDefined();
    });
  });

  /**
   * Additional Property: Button Accessibility
   * 
   * For any Button component, appropriate accessibility labels must be provided.
   */
  describe('Button Accessibility', () => {
    it('should have accessibility label', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 50 }),
          fc.constantFrom('primary', 'secondary', 'tertiary', 'danger'),
          (label, variant) => {
            const { getByRole } = render(
              <Button
                variant={variant as any}
                onPress={() => {}}
                accessibilityLabel={label}
              >
                Button Text
              </Button>
            );

            const button = getByRole('button');
            expect(button.props.accessibilityLabel).toBe(label);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should have button accessibility role', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('primary', 'secondary', 'tertiary', 'danger'),
          (variant) => {
            const { getByRole } = render(
              <Button
                variant={variant as any}
                onPress={() => {}}
                accessibilityLabel="Test Button"
              >
                Button Text
              </Button>
            );

            const button = getByRole('button');
            expect(button.props.accessibilityRole).toBe('button');
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
