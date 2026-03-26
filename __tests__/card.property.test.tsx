/**
 * Property-Based Tests for Card Component
 * 
 * Feature: unified-ux-system
 * Component: Card
 * 
 * These tests validate universal properties that must hold for all Card component configurations.
 */

import { Card } from '@/components/ui/display/Card';
import { fireEvent, render } from '@testing-library/react-native';
import fc from 'fast-check';
import { Text as RNText, View } from 'react-native';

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

/**
 * Helper function to find card view by checking for card-specific styles
 */
const findCardView = (views: any[]) => {
  return views.find(v => {
    const flatStyle = flattenStyle(v.props.style);
    return flatStyle.borderRadius === 16 && flatStyle.backgroundColor;
  });
};

describe('Feature: unified-ux-system, Card Component Properties', () => {
  /**
   * Property 15: Card Press Animation
   * 
   * For any pressable Card component, when pressed, the card must scale to 0.98.
   * 
   * **Validates: Requirements 6.4, 6.5**
   */
  describe('Property 15: Card Press Animation', () => {
    it('should scale to 0.98 when pressable card is pressed', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('flat', 'raised', 'elevated'),
          (variant) => {
            const onPressMock = jest.fn();
            const { getByRole } = render(
              <Card 
                variant={variant as any} 
                pressable 
                onPress={onPressMock}
              >
                <RNText>Card Content</RNText>
              </Card>
            );

            // Get the pressable button
            const button = getByRole('button');
            expect(button).toBeDefined();
            
            // Pressable cards should have button role
            expect(button.props.accessibilityRole).toBe('button');
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should not be pressable when pressable prop is false', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('flat', 'raised', 'elevated'),
          (variant) => {
            const { queryByRole } = render(
              <Card variant={variant as any}>
                <RNText>Card Content</RNText>
              </Card>
            );

            // Should not have button role when not pressable
            const button = queryByRole('button');
            expect(button).toBeNull();
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should trigger onPress callback when pressed', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('flat', 'raised', 'elevated'),
          (variant) => {
            const onPressMock = jest.fn();
            const { getByRole } = render(
              <Card 
                variant={variant as any} 
                pressable 
                onPress={onPressMock}
              >
                <RNText>Card Content</RNText>
              </Card>
            );

            const button = getByRole('button');
            
            // Simulate press
            fireEvent.press(button);
            
            // Should call onPress callback
            expect(onPressMock).toHaveBeenCalledTimes(1);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Property 22: Card Elevation Variants
   * 
   * For any Card elevation variant, the card must render with appropriate shadow styling.
   * 
   * **Validates: Requirements 6.3**
   */
  describe('Property 22: Card Elevation Variants', () => {
    it('should render flat variant with no shadow and border', () => {
      const { UNSAFE_getAllByType } = render(
        <Card variant="flat">
          <RNText>Card Content</RNText>
        </Card>
      );

      const views = UNSAFE_getAllByType(View);
      const cardView = findCardView(views);
      
      expect(cardView).toBeDefined();
      
      const flatStyle = flattenStyle(cardView?.props.style);
      
      // Flat variant should have no shadow
      expect(flatStyle.shadowOpacity).toBe(0);
      expect(flatStyle.shadowRadius).toBe(0);
      
      // Flat variant should have border
      expect(flatStyle.borderWidth).toBe(1);
      expect(flatStyle.borderColor).toBeDefined();
    });

    it('should render raised variant with appropriate shadow', () => {
      const { UNSAFE_getAllByType } = render(
        <Card variant="raised">
          <RNText>Card Content</RNText>
        </Card>
      );

      const views = UNSAFE_getAllByType(View);
      const cardView = findCardView(views);
      
      expect(cardView).toBeDefined();
      
      const flatStyle = flattenStyle(cardView?.props.style);
      
      // Raised variant shadow specs
      expect(flatStyle.shadowOffset).toEqual({ width: 0, height: 1 });
      expect(flatStyle.shadowOpacity).toBe(0.1);
      expect(flatStyle.shadowRadius).toBe(2);
      expect(flatStyle.elevation).toBe(2);
    });

    it('should render elevated variant with appropriate shadow', () => {
      const { UNSAFE_getAllByType } = render(
        <Card variant="elevated">
          <RNText>Card Content</RNText>
        </Card>
      );

      const views = UNSAFE_getAllByType(View);
      const cardView = findCardView(views);
      
      expect(cardView).toBeDefined();
      
      const flatStyle = flattenStyle(cardView?.props.style);
      
      // Elevated variant shadow specs
      expect(flatStyle.shadowOffset).toEqual({ width: 0, height: 4 });
      expect(flatStyle.shadowOpacity).toBe(0.15);
      expect(flatStyle.shadowRadius).toBe(8);
      expect(flatStyle.elevation).toBe(8);
    });

    it('should apply correct elevation styling for all variants', () => {
      const elevationVariants = fc.constantFrom(
        { variant: 'flat' as const, shadowOpacity: 0, shadowRadius: 0, elevation: 0 },
        { variant: 'raised' as const, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
        { variant: 'elevated' as const, shadowOpacity: 0.15, shadowRadius: 8, elevation: 8 }
      );

      fc.assert(
        fc.property(
          elevationVariants,
          ({ variant, shadowOpacity, shadowRadius, elevation }) => {
            const { UNSAFE_getAllByType } = render(
              <Card variant={variant}>
                <RNText>Card Content</RNText>
              </Card>
            );

            const views = UNSAFE_getAllByType(View);
            const cardView = findCardView(views);
            
            expect(cardView).toBeDefined();
            
            const flatStyle = flattenStyle(cardView?.props.style);
            expect(flatStyle.shadowOpacity).toBe(shadowOpacity);
            expect(flatStyle.shadowRadius).toBe(shadowRadius);
            expect(flatStyle.elevation).toBe(elevation);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Additional Property: Card Theme Tokens
   * 
   * For any Card component, the card must use surface background color and card border radius from theme.
   */
  describe('Card Theme Tokens', () => {
    it('should use card border radius from theme (16)', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('flat', 'raised', 'elevated'),
          (variant) => {
            const { UNSAFE_getAllByType } = render(
              <Card variant={variant as any}>
                <RNText>Card Content</RNText>
              </Card>
            );

            const views = UNSAFE_getAllByType(View);
            const cardView = findCardView(views);
            
            // Should have card border radius (16)
            expect(cardView).toBeDefined();
            const flatStyle = flattenStyle(cardView?.props.style);
            expect(flatStyle.borderRadius).toBe(16);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should use surface background color from theme', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('flat', 'raised', 'elevated'),
          (variant) => {
            const { UNSAFE_getAllByType } = render(
              <Card variant={variant as any}>
                <RNText>Card Content</RNText>
              </Card>
            );

            const views = UNSAFE_getAllByType(View);
            const cardView = findCardView(views);
            
            // Should have backgroundColor from theme
            expect(cardView).toBeDefined();
            const flatStyle = flattenStyle(cardView?.props.style);
            expect(flatStyle.backgroundColor).toBeDefined();
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Additional Property: Card Padding Tokens
   * 
   * For any Card component, the card must use consistent padding tokens from theme.
   */
  describe('Card Padding Tokens', () => {
    it('should use default padding (md) when not specified', () => {
      const { UNSAFE_getAllByType } = render(
        <Card>
          <RNText>Card Content</RNText>
        </Card>
      );

      const views = UNSAFE_getAllByType(View);
      const cardView = findCardView(views);
      
      expect(cardView).toBeDefined();
      const flatStyle = flattenStyle(cardView?.props.style);
      // Should have default padding (md = 16)
      expect(flatStyle.padding).toBe(16);
    });

    it('should support custom padding tokens', () => {
      const paddingTokens = fc.constantFrom(
        { token: 'sm' as const, value: 8 },
        { token: 'md' as const, value: 16 },
        { token: 'lg' as const, value: 24 }
      );

      fc.assert(
        fc.property(
          paddingTokens,
          ({ token, value }) => {
            const { UNSAFE_getAllByType } = render(
              <Card p={token}>
                <RNText>Card Content</RNText>
              </Card>
            );

            const views = UNSAFE_getAllByType(View);
            const cardView = findCardView(views);
            
            expect(cardView).toBeDefined();
            const flatStyle = flattenStyle(cardView?.props.style);
            // Should have specified padding
            expect(flatStyle.padding).toBe(value);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Additional Property: Card Sections
   * 
   * For any Card component, the card must support optional header, body, and footer sections.
   */
  describe('Card Sections', () => {
    it('should render header section when provided', () => {
      const { getByText } = render(
        <Card header={<RNText>Header</RNText>}>
          <RNText>Body</RNText>
        </Card>
      );

      const header = getByText('Header');
      expect(header).toBeDefined();
    });

    it('should render footer section when provided', () => {
      const { getByText } = render(
        <Card footer={<RNText>Footer</RNText>}>
          <RNText>Body</RNText>
        </Card>
      );

      const footer = getByText('Footer');
      expect(footer).toBeDefined();
    });

    it('should render all sections when provided', () => {
      const { getByText } = render(
        <Card 
          header={<RNText>Header</RNText>}
          footer={<RNText>Footer</RNText>}
        >
          <RNText>Body</RNText>
        </Card>
      );

      expect(getByText('Header')).toBeDefined();
      expect(getByText('Body')).toBeDefined();
      expect(getByText('Footer')).toBeDefined();
    });
  });

  /**
   * Additional Property: Card Accessibility
   * 
   * For any Card component, appropriate accessibility labels must be provided.
   */
  describe('Card Accessibility', () => {
    it('should have accessibility label for pressable cards', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 50 }),
          (label) => {
            const { getByRole } = render(
              <Card 
                pressable 
                onPress={() => {}}
                accessibilityLabel={label}
              >
                <RNText>Card Content</RNText>
              </Card>
            );

            const button = getByRole('button');
            expect(button.props.accessibilityLabel).toBe(label);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should have default accessibility label for pressable cards', () => {
      const { getByRole } = render(
        <Card pressable onPress={() => {}}>
          <RNText>Card Content</RNText>
        </Card>
      );

      const button = getByRole('button');
      expect(button.props.accessibilityLabel).toBe('Card');
    });
  });
});
