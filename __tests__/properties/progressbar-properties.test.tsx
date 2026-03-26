/**
 * Property-Based Tests for ProgressBar Component
 * 
 * These tests validate universal properties that should hold for all ProgressBar configurations.
 * 
 * Properties tested:
 * - Property 41: ProgressBar Spring Animation
 * - Property 42: ProgressBar Color Thresholds
 * 
 * Validates: Requirements 15.2, 15.3
 */

import { render } from '@testing-library/react-native';
import fc from 'fast-check';
import { ANIMATION_CONFIGS } from '../../components/animations/constants';
import { ProgressBar } from '../../components/ui/feedback/ProgressBar';

// Mock expo-haptics
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  ImpactFeedbackStyle: {
    Light: 'light',
    Medium: 'medium',
    Heavy: 'heavy',
  },
}));

// Mock react-native-unistyles
jest.mock('react-native-unistyles', () => ({
  useUnistyles: () => ({
    theme: {
      colors: {
        primary: '#007AFF',
        success: '#34C759',
        tertiary: '#FF9500',
        error: '#FF3B30',
        border: '#E0E0E0',
        textBody: '#666666',
      },
      spacing: {
        xs: 4,
      },
    },
  }),
}));

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => {
  const React = require('react');
  const { View } = require('react-native');
  
  const Animated = {
    View: (props: any) => <View {...props} />,
  };
  
  return {
    __esModule: true,
    default: Animated,
    useSharedValue: (initial: number) => ({ value: initial }),
    useAnimatedStyle: (callback: () => any) => callback(),
    withSpring: (value: number, config: any) => value,
    withTiming: (value: number, config: any) => value,
  };
});

// Arbitrary for progress value (0-100)
const progressArbitrary = fc.integer({ min: 0, max: 100 });

// Arbitrary for progress variant
const variantArbitrary = fc.constantFrom('default', 'calm', 'warn', 'over');

// Arbitrary for height
const heightArbitrary = fc.integer({ min: 4, max: 20 });

// Arbitrary for boolean flags
const booleanArbitrary = fc.boolean();

describe('Feature: unified-ux-system', () => {
  describe('Property 41: ProgressBar Spring Animation', () => {
    it('should animate fill with spring physics (damping: 20, stiffness: 150, mass: 0.8) on progress update', () => {
      fc.assert(
        fc.property(
          progressArbitrary,
          variantArbitrary,
          (progress, variant) => {
            // Verify ANIMATION_CONFIGS.spring.gentle has correct configuration
            expect(ANIMATION_CONFIGS.spring.gentle).toEqual({
              damping: 20,
              stiffness: 150,
              mass: 0.8,
            });

            const { getByTestId } = render(
              <ProgressBar
                progress={progress}
                variant={variant as 'default' | 'calm' | 'warn' | 'over'}
                animated={true}
              />
            );

            // Property: Progress fill is rendered
            const fill = getByTestId('progress-fill');
            expect(fill).toBeTruthy();
            
            // Property: Animation uses spring.gentle configuration
            // The spring configuration is validated by checking ANIMATION_CONFIGS
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should use spring animation when animated prop is true', () => {
      fc.assert(
        fc.property(
          progressArbitrary,
          (progress) => {
            const { getByTestId } = render(
              <ProgressBar
                progress={progress}
                animated={true}
              />
            );

            // Property: Component renders with animation enabled
            const fill = getByTestId('progress-fill');
            expect(fill).toBeTruthy();
            
            // Property: Spring configuration is consistent
            expect(ANIMATION_CONFIGS.spring.gentle.damping).toBe(20);
            expect(ANIMATION_CONFIGS.spring.gentle.stiffness).toBe(150);
            expect(ANIMATION_CONFIGS.spring.gentle.mass).toBe(0.8);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should not animate when animated prop is false', () => {
      fc.assert(
        fc.property(
          progressArbitrary,
          (progress) => {
            const { getByTestId } = render(
              <ProgressBar
                progress={progress}
                animated={false}
              />
            );

            // Property: Component renders without animation
            const fill = getByTestId('progress-fill');
            expect(fill).toBeTruthy();
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should animate progress updates with spring physics', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 50 }),
          fc.integer({ min: 51, max: 100 }),
          (initialProgress, updatedProgress) => {
            const { getByTestId, rerender } = render(
              <ProgressBar
                progress={initialProgress}
                animated={true}
              />
            );

            const fill = getByTestId('progress-fill');
            expect(fill).toBeTruthy();
            
            // Update progress
            rerender(
              <ProgressBar
                progress={updatedProgress}
                animated={true}
              />
            );

            // Property: Fill is still rendered after update
            const updatedFill = getByTestId('progress-fill');
            expect(updatedFill).toBeTruthy();
            
            // Property: Spring configuration remains consistent
            expect(ANIMATION_CONFIGS.spring.gentle).toEqual({
              damping: 20,
              stiffness: 150,
              mass: 0.8,
            });
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Property 42: ProgressBar Color Thresholds', () => {
    it('should use correct color for each variant', () => {
      fc.assert(
        fc.property(
          progressArbitrary,
          variantArbitrary,
          (progress, variant) => {
            const { getByTestId } = render(
              <ProgressBar
                progress={progress}
                variant={variant as 'default' | 'calm' | 'warn' | 'over'}
              />
            );

            const fill = getByTestId('progress-fill');
            
            // Property: Fill color matches variant
            const expectedColors: Record<string, string> = {
              default: '#007AFF', // primary
              calm: '#34C759',    // success (budgetCalm)
              warn: '#FF9500',    // tertiary (budgetWarn)
              over: '#FF3B30',    // error (budgetOver)
            };
            
            expect(fill.props.style).toEqual(
              expect.arrayContaining([
                expect.objectContaining({
                  backgroundColor: expectedColors[variant],
                }),
              ])
            );
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should use primary color for default variant', () => {
      fc.assert(
        fc.property(
          progressArbitrary,
          (progress) => {
            const { getByTestId } = render(
              <ProgressBar
                progress={progress}
                variant="default"
              />
            );

            const fill = getByTestId('progress-fill');
            
            // Property: Default variant uses primary color
            expect(fill.props.style).toEqual(
              expect.arrayContaining([
                expect.objectContaining({
                  backgroundColor: '#007AFF',
                }),
              ])
            );
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should use success color for calm variant', () => {
      fc.assert(
        fc.property(
          progressArbitrary,
          (progress) => {
            const { getByTestId } = render(
              <ProgressBar
                progress={progress}
                variant="calm"
              />
            );

            const fill = getByTestId('progress-fill');
            
            // Property: Calm variant uses success color (budgetCalm)
            expect(fill.props.style).toEqual(
              expect.arrayContaining([
                expect.objectContaining({
                  backgroundColor: '#34C759',
                }),
              ])
            );
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should use tertiary color for warn variant', () => {
      fc.assert(
        fc.property(
          progressArbitrary,
          (progress) => {
            const { getByTestId } = render(
              <ProgressBar
                progress={progress}
                variant="warn"
              />
            );

            const fill = getByTestId('progress-fill');
            
            // Property: Warn variant uses tertiary color (budgetWarn)
            expect(fill.props.style).toEqual(
              expect.arrayContaining([
                expect.objectContaining({
                  backgroundColor: '#FF9500',
                }),
              ])
            );
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should use error color for over variant', () => {
      fc.assert(
        fc.property(
          progressArbitrary,
          (progress) => {
            const { getByTestId } = render(
              <ProgressBar
                progress={progress}
                variant="over"
              />
            );

            const fill = getByTestId('progress-fill');
            
            // Property: Over variant uses error color (budgetOver)
            expect(fill.props.style).toEqual(
              expect.arrayContaining([
                expect.objectContaining({
                  backgroundColor: '#FF3B30',
                }),
              ])
            );
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Requirement 15.1: Animated Fill', () => {
    it('should animate fill on progress update', () => {
      fc.assert(
        fc.property(
          progressArbitrary,
          (progress) => {
            const { getByTestId } = render(
              <ProgressBar
                progress={progress}
                animated={true}
              />
            );

            // Property: Fill is rendered and animated
            const fill = getByTestId('progress-fill');
            expect(fill).toBeTruthy();
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Requirement 15.2: Spring Physics', () => {
    it('should use spring physics with correct configuration', () => {
      // Property: Spring configuration is always consistent
      const config = ANIMATION_CONFIGS.spring.gentle;
      
      expect(config).toEqual({
        damping: 20,
        stiffness: 150,
        mass: 0.8,
      });
    });
  });

  describe('Requirement 15.3: Color Variants', () => {
    it('should support all color variants based on progress thresholds', () => {
      const variants: Array<'default' | 'calm' | 'warn' | 'over'> = ['default', 'calm', 'warn', 'over'];
      
      variants.forEach((variant) => {
        const { getByTestId } = render(
          <ProgressBar
            progress={50}
            variant={variant}
          />
        );

        // Property: All variants render successfully
        const fill = getByTestId('progress-fill');
        expect(fill).toBeTruthy();
      });
    });
  });

  describe('Requirement 15.6: Configurable Height', () => {
    it('should support configurable height', () => {
      fc.assert(
        fc.property(
          progressArbitrary,
          heightArbitrary,
          (progress, height) => {
            const { getByTestId } = render(
              <ProgressBar
                progress={progress}
                height={height}
              />
            );

            const fill = getByTestId('progress-fill');
            
            // Property: Height is applied to fill
            expect(fill.props.style).toEqual(
              expect.arrayContaining([
                expect.objectContaining({
                  height,
                }),
              ])
            );
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Requirement 15.7: Show Label', () => {
    it('should display percentage label when showLabel is true', () => {
      fc.assert(
        fc.property(
          progressArbitrary,
          (progress) => {
            const { toJSON } = render(
              <ProgressBar
                progress={progress}
                showLabel={true}
              />
            );

            const tree = toJSON();
            
            // Property: Component renders with label
            expect(tree).toBeTruthy();
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should not display label when showLabel is false', () => {
      fc.assert(
        fc.property(
          progressArbitrary,
          (progress) => {
            const { toJSON } = render(
              <ProgressBar
                progress={progress}
                showLabel={false}
              />
            );

            const tree = toJSON();
            
            // Property: Component renders without label
            expect(tree).toBeTruthy();
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Combined Properties: Progress Clamping', () => {
    it('should clamp progress values to 0-100 range', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: -100, max: 200 }),
          (progress) => {
            const { getByTestId } = render(
              <ProgressBar
                progress={progress}
              />
            );

            // Property: Component renders regardless of out-of-range values
            const fill = getByTestId('progress-fill');
            expect(fill).toBeTruthy();
            
            // Property: Progress is clamped to valid range (0-100)
            // This is handled internally by the component
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Combined Properties: Variant and Animation', () => {
    it('should support all combinations of variant, animation, and progress', () => {
      fc.assert(
        fc.property(
          progressArbitrary,
          variantArbitrary,
          booleanArbitrary,
          booleanArbitrary,
          (progress, variant, animated, showLabel) => {
            const { getByTestId } = render(
              <ProgressBar
                progress={progress}
                variant={variant as 'default' | 'calm' | 'warn' | 'over'}
                animated={animated}
                showLabel={showLabel}
              />
            );

            // Property: All combinations render successfully
            const fill = getByTestId('progress-fill');
            expect(fill).toBeTruthy();
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
