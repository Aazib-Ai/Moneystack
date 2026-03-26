import fc from 'fast-check';
import { darkTheme, lightTheme } from '../theme/tokens';
import {
    detectHardcodedStyleValues,
    validateColorToken,
    validateRadiiToken,
    validateSpacingToken,
    validateTypographyToken,
} from '../theme/validation';

let warnSpy: jest.SpyInstance;

beforeAll(() => {
  warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
});

afterAll(() => {
  warnSpy.mockRestore();
});

describe('Feature: unified-ux-system, Theme Integration Properties', () => {
  describe('Property 1: Theme Color Token Usage', () => {
    it('should resolve valid color tokens and fallback invalid tokens', () => {
      fc.assert(
        fc.property(fc.string({ minLength: 1, maxLength: 30 }), (token) => {
          const resolved = validateColorToken(lightTheme, token, 'textBody');
          expect(lightTheme.colors[resolved]).toBeDefined();
        }),
        { numRuns: 120 },
      );
    });
  });

  describe('Property 2: Theme Spacing Token Usage', () => {
    it('should resolve valid spacing tokens and fallback invalid tokens', () => {
      fc.assert(
        fc.property(fc.string({ minLength: 1, maxLength: 20 }), (token) => {
          const resolved = validateSpacingToken(lightTheme, token, 'md');
          expect(lightTheme.spacing[resolved]).toBeDefined();
          expect(typeof lightTheme.spacing[resolved]).toBe('number');
        }),
        { numRuns: 100 },
      );
    });
  });

  describe('Property 3: Theme Typography Token Usage', () => {
    it('should resolve typography tokens to existing font sizes', () => {
      fc.assert(
        fc.property(fc.string({ minLength: 1, maxLength: 20 }), (token) => {
          const resolved = validateTypographyToken(lightTheme, token, 'body');
          expect(lightTheme.typography.fontSize[resolved]).toBeDefined();
        }),
        { numRuns: 100 },
      );
    });
  });

  describe('Property 4: Theme Radii Token Usage', () => {
    it('should resolve radii tokens to existing radius values', () => {
      fc.assert(
        fc.property(fc.string({ minLength: 1, maxLength: 20 }), (token) => {
          const resolved = validateRadiiToken(lightTheme, token, 'card');
          expect(lightTheme.radii[resolved]).toBeDefined();
        }),
        { numRuns: 100 },
      );
    });
  });

  describe('Property 5: Theme Reactivity', () => {
    it('should expose same semantic tokens across light/dark themes', () => {
      const lightKeys = Object.keys(lightTheme.colors).sort();
      const darkKeys = Object.keys(darkTheme.colors).sort();
      expect(lightKeys).toEqual(darkKeys);

      expect(lightTheme.colors.background).not.toBe(darkTheme.colors.background);
      expect(lightTheme.colors.textHeading).not.toBe(darkTheme.colors.textHeading);
    });
  });

  describe('Property 6: No Hardcoded Values', () => {
    it('should detect raw style literals that bypass tokens', () => {
      fc.assert(
        fc.property(
          fc.record({
            color: fc.constantFrom('#ffffff', '#000000', 'rgba(0,0,0,0.5)'),
            borderRadius: fc.integer({ min: 1, max: 100 }),
            marginTop: fc.integer({ min: 1, max: 40 }),
          }),
          (style) => {
            const detection = detectHardcodedStyleValues(style);
            expect(detection.hasHardcodedColor || detection.hasHardcodedRadius || detection.hasHardcodedSpacing).toBe(true);
          },
        ),
        { numRuns: 60 },
      );
    });
  });
});
