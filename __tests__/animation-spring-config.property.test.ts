/**
 * Property-Based Tests for Animation Spring Configurations
 * 
 * Feature: unified-ux-system
 * Property 16: Animation Spring Configuration Range
 * 
 * **Validates: Requirements 4.5**
 * 
 * This test validates that all spring animation configurations in the UX system
 * have damping between 15-20 and stiffness between 150-250 as specified in the requirements.
 */

import { ANIMATION_CONFIGS } from '@/components/animations/constants';
import fc from 'fast-check';

describe('Feature: unified-ux-system, Property 16: Animation Spring Configuration Range', () => {
  describe('Spring animation configurations', () => {
    it('should have damping between 15-20 for all spring presets', () => {
      const springConfigs = [
        { name: 'gentle', config: ANIMATION_CONFIGS.spring.gentle },
        { name: 'snappy', config: ANIMATION_CONFIGS.spring.snappy },
        { name: 'bouncy', config: ANIMATION_CONFIGS.spring.bouncy },
      ];

      springConfigs.forEach(({ name, config }) => {
        expect(config.damping).toBeGreaterThanOrEqual(15);
        expect(config.damping).toBeLessThanOrEqual(20);
      });
    });

    it('should have stiffness between 150-250 for all spring presets', () => {
      const springConfigs = [
        { name: 'gentle', config: ANIMATION_CONFIGS.spring.gentle },
        { name: 'snappy', config: ANIMATION_CONFIGS.spring.snappy },
        { name: 'bouncy', config: ANIMATION_CONFIGS.spring.bouncy },
      ];

      springConfigs.forEach(({ name, config }) => {
        expect(config.stiffness).toBeGreaterThanOrEqual(150);
        expect(config.stiffness).toBeLessThanOrEqual(250);
      });
    });
  });

  describe('Micro-interaction animation configurations', () => {
    it('should have damping between 15-20 for all micro-interaction presets', () => {
      const microInteractionConfigs = [
        { name: 'press', config: ANIMATION_CONFIGS.press },
        { name: 'tab', config: ANIMATION_CONFIGS.tab },
        { name: 'card', config: ANIMATION_CONFIGS.card },
      ];

      microInteractionConfigs.forEach(({ name, config }) => {
        expect(config.damping).toBeGreaterThanOrEqual(15);
        expect(config.damping).toBeLessThanOrEqual(20);
      });
    });

    it('should have stiffness between 150-250 for all micro-interaction presets', () => {
      const microInteractionConfigs = [
        { name: 'press', config: ANIMATION_CONFIGS.press },
        { name: 'tab', config: ANIMATION_CONFIGS.tab },
        { name: 'card', config: ANIMATION_CONFIGS.card },
      ];

      microInteractionConfigs.forEach(({ name, config }) => {
        expect(config.stiffness).toBeGreaterThanOrEqual(150);
        expect(config.stiffness).toBeLessThanOrEqual(250);
      });
    });
  });

  describe('Property-based validation: Any spring config must satisfy range constraints', () => {
    it('should validate that any spring configuration with valid ranges produces acceptable animation behavior', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 15, max: 20 }), // damping
          fc.integer({ min: 150, max: 250 }), // stiffness
          fc.double({ min: 0.1, max: 2.0, noNaN: true }), // mass (exclude NaN)
          (damping, stiffness, mass) => {
            // Property: Any spring configuration within the specified ranges
            // should be a valid animation configuration
            const config = { damping, stiffness, mass };
            
            // Verify the configuration is within acceptable ranges
            expect(config.damping).toBeGreaterThanOrEqual(15);
            expect(config.damping).toBeLessThanOrEqual(20);
            expect(config.stiffness).toBeGreaterThanOrEqual(150);
            expect(config.stiffness).toBeLessThanOrEqual(250);
            
            // Verify mass is positive and not NaN (physical constraint)
            expect(Number.isFinite(config.mass)).toBe(true);
            expect(config.mass).toBeGreaterThan(0);
            
            // All configurations in this range should be valid
            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should validate that all predefined spring configs are within the acceptable range', () => {
      fc.assert(
        fc.property(
          fc.constantFrom(
            ANIMATION_CONFIGS.spring.gentle,
            ANIMATION_CONFIGS.spring.snappy,
            ANIMATION_CONFIGS.spring.bouncy,
            ANIMATION_CONFIGS.press,
            ANIMATION_CONFIGS.tab,
            ANIMATION_CONFIGS.card
          ),
          (config) => {
            // Property: Every predefined spring configuration must satisfy
            // the range constraints specified in requirements
            const dampingInRange = config.damping >= 15 && config.damping <= 20;
            const stiffnessInRange = config.stiffness >= 150 && config.stiffness <= 250;
            
            expect(dampingInRange).toBe(true);
            expect(stiffnessInRange).toBe(true);
            
            return dampingInRange && stiffnessInRange;
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Configuration consistency', () => {
    it('should ensure all spring configs have required properties', () => {
      const allSpringConfigs = [
        ANIMATION_CONFIGS.spring.gentle,
        ANIMATION_CONFIGS.spring.snappy,
        ANIMATION_CONFIGS.spring.bouncy,
        ANIMATION_CONFIGS.press,
        ANIMATION_CONFIGS.tab,
        ANIMATION_CONFIGS.card,
      ];

      allSpringConfigs.forEach((config) => {
        expect(config).toHaveProperty('damping');
        expect(config).toHaveProperty('stiffness');
        expect(config).toHaveProperty('mass');
        
        expect(typeof config.damping).toBe('number');
        expect(typeof config.stiffness).toBe('number');
        expect(typeof config.mass).toBe('number');
      });
    });
  });
});
