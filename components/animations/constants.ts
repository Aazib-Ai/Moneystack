/**
 * Animation Constants and Configurations
 * 
 * This file defines standardized animation configurations for the Unified UX System.
 * All animations throughout the app should reference these configurations to ensure
 * consistency in motion design.
 * 
 * @module animations/constants
 */

/**
 * Spring animation configuration interface
 * 
 * @property damping - Controls how quickly the spring settles (higher = less oscillation)
 * @property stiffness - Controls the spring's strength (higher = faster animation)
 * @property mass - Controls the weight of the animated object (higher = slower, more momentum)
 */
export interface SpringConfig {
  damping: number;
  stiffness: number;
  mass: number;
}

/**
 * Timing animation configuration interface
 * 
 * @property duration - Animation duration in milliseconds
 */
export interface TimingConfig {
  duration: number;
}

/**
 * Standardized animation configurations for the UX system
 * 
 * These configurations ensure consistent animation behavior across all components.
 * Use these presets rather than defining custom animation values.
 * 
 * @example
 * ```tsx
 * import { ANIMATION_CONFIGS } from '@/components/animations/constants';
 * 
 * // Use spring animation for button press
 * withSpring(value, ANIMATION_CONFIGS.press);
 * 
 * // Use timing animation for fade
 * withTiming(value, ANIMATION_CONFIGS.timing.fast);
 * ```
 */
export const ANIMATION_CONFIGS = {
  /**
   * Spring animation presets
   * 
   * - gentle: Smooth, soft animations with more oscillation (modals, sheets)
   * - snappy: Quick, responsive animations with minimal oscillation (tabs, toggles)
   * - bouncy: Playful animations with noticeable bounce (success states, celebrations)
   */
  spring: {
    gentle: { damping: 20, stiffness: 150, mass: 0.8 },
    snappy: { damping: 15, stiffness: 250, mass: 0.6 },
    bouncy: { damping: 15, stiffness: 200, mass: 1.0 },
  },
  
  /**
   * Timing animation presets
   * 
   * - fast: Quick transitions (150ms) for immediate feedback
   * - normal: Standard transitions (250ms) for most UI changes
   * - slow: Deliberate transitions (400ms) for emphasis
   */
  timing: {
    fast: { duration: 150 },
    normal: { duration: 250 },
    slow: { duration: 400 },
  },
  
  /**
   * Micro-interaction presets
   * 
   * Optimized configurations for common UI interactions:
   * - press: Button and card press feedback (scale down)
   * - tab: Tab selection and navigation (smooth indicator movement)
   * - card: Card press and selection (subtle scale)
   */
  press: { damping: 15, stiffness: 200, mass: 0.6 },
  tab: { damping: 20, stiffness: 250, mass: 0.8 },
  card: { damping: 15, stiffness: 200, mass: 0.6 },
} as const;

/**
 * Minimum touch target size for accessibility compliance (WCAG 2.1 Level AA)
 * 
 * All interactive elements should have a minimum touch target of 44x44 pixels
 * to ensure they are easily tappable for users with motor impairments.
 * 
 * @constant
 * @see https://www.w3.org/WAI/WCAG21/Understanding/target-size.html
 */
export const TOUCH_TARGET_SIZE = 44;
