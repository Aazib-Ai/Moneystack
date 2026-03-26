import { getBreakpointForWidth, useBreakpoint } from '@/hooks/useBreakpoint';
import { useResponsiveValue } from '@/hooks/useResponsiveValue';
import { renderHook } from '@testing-library/react-native';
import fc from 'fast-check';

describe('Feature: unified-ux-system, Responsive Utilities Properties', () => {
  describe('Property 65: Responsive Hook Screen Size Updates', () => {
    it('should update returned width, height, and breakpoint as dimensions change', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 320, max: 600 }),
          fc.integer({ min: 600, max: 1100 }),
          (widthA, widthB) => {
            const { result, rerender } = renderHook(
              ({ width, height }) => useBreakpoint({ dimensions: { width, height } }),
              {
                initialProps: { width: widthA, height: 900 },
              },
            );
            const firstBreakpoint = result.current.breakpoint;
            expect(result.current.width).toBe(widthA);
            expect(firstBreakpoint).toBe(getBreakpointForWidth(widthA));

            rerender({ width: widthB, height: 900 });

            expect(result.current.width).toBe(widthB);
            expect(result.current.height).toBe(900);

            const expected = getBreakpointForWidth(widthB);
            expect(result.current.breakpoint).toBe(expected);

            if (widthA !== widthB) {
              expect(result.current.width).not.toBe(widthA);
            }
          },
        ),
        { numRuns: 75 },
      );
    });
  });

  describe('Property 66: Responsive Breakpoint Usage', () => {
    it('should always select the value corresponding to active breakpoint or nearest fallback', () => {
      fc.assert(
        fc.property(fc.integer({ min: 0, max: 1600 }), (width) => {
          const expectedBreakpoint = getBreakpointForWidth(width);

          const { result } = renderHook(() =>
            useResponsiveValue({
              xs: 'xs-value',
              sm: 'sm-value',
              md: 'md-value',
              lg: 'lg-value',
              xl: 'xl-value',
            }, { breakpoint: expectedBreakpoint }),
          );

          expect(result.current).toBe(`${expectedBreakpoint}-value`);
        }),
        { numRuns: 100 },
      );
    });

    it('should fall back downward and then base when active key is missing', () => {
      fc.assert(
        fc.property(fc.integer({ min: 0, max: 1600 }), (width) => {
          const expectedBreakpoint = getBreakpointForWidth(width);

          const { result } = renderHook(() =>
            useResponsiveValue({
              xs: 'small',
              lg: 'large',
              base: 'base',
            }, { breakpoint: expectedBreakpoint }),
          );

          if (expectedBreakpoint === 'xs' || expectedBreakpoint === 'sm' || expectedBreakpoint === 'md') {
            expect(result.current).toBe('small');
          } else if (expectedBreakpoint === 'lg' || expectedBreakpoint === 'xl') {
            expect(result.current).toBe('large');
          }
        }),
        { numRuns: 80 },
      );
    });
  });

  describe('Property 67: Responsive Orientation Detection', () => {
    it('should derive portrait/landscape from width and height', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 240, max: 1600 }),
          fc.integer({ min: 240, max: 1600 }),
          (width, height) => {
            const { result } = renderHook(() => useBreakpoint({ dimensions: { width, height } }));

            const expectedOrientation = width >= height ? 'landscape' : 'portrait';
            expect(result.current.orientation).toBe(expectedOrientation);

            const shortestEdge = Math.min(width, height);
            const expectedIsTablet = shortestEdge >= 768;

            expect(result.current.isTablet).toBe(expectedIsTablet);
            expect(result.current.isPhone).toBe(!expectedIsTablet);
          },
        ),
        { numRuns: 100 },
      );
    });
  });
});
