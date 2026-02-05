/**
 * Semantic Design Tokens
 * 
 * These map palette values to MEANING, not appearance.
 * 
 * Rule: Never use raw hex codes in components. Always reference theme tokens.
 */

import { palette } from './palette';

export const lightTheme = {
    colors: {
        // Brand Identity (can change independently)
        primary: palette.lime,        // Core brand action color

        // Semantic Colors (stable meaning)
        success: palette.lime,         // If brand → blue, success stays lime
        background: palette.grey100,   // App background
        surface: palette.white,        // Card/elevated surfaces
        textHeading: palette.black,    // Headings, important text
        textBody: palette.grey600,     // Body copy, secondary text (darkened v7)
        inverseText: palette.white,    // Text on dark backgrounds
        border: palette.grey100,       // Subtle borders/dividers
        secondary: palette.black,     // Secondary brand color
        tertiary: palette.grey600,    // Tertiary/Neutral color
        error: palette.red,            // Error text color
        errorSurface: palette.redLight, // Error background
    },

    spacing: {
        xs: 4,
        sm: 8,
        md: 16,
        lg: 24,
        xl: 32,
        xxl: 40,
    },

    radii: {
        small: 8,        // Chips, tags
        input: 12,       // Input fields
        card: 24,        // Cards (soft, friendly)
        button: 999,     // Pill-shaped buttons
    },

    typography: {
        fontFamily: {
            regular: 'SpaceGrotesk-Regular',
            medium: 'SpaceGrotesk-Medium',
            semibold: 'SpaceGrotesk-SemiBold',
            bold: 'SpaceGrotesk-Bold',
        },
        fontSize: {
            caption: 12,
            body: 14,
            subheading: 16,
            heading: 20,
            title: 28,
            display: 36,
        },
        lineHeight: {
            tight: 1.2,
            normal: 1.5,
            relaxed: 1.75,
        },
    },
} as const;

export const darkTheme = {
    colors: {
        // Brand Identity (consistent across themes)
        primary: palette.lime,        // Core brand action color

        // Semantic Colors (inverted for dark mode)
        success: palette.lime,         // Consistent success color
        background: palette.black,     // Dark background
        surface: '#2A2A2A',           // Elevated surfaces (slightly lighter than bg)
        textHeading: palette.white,    // Light headings for contrast
        textBody: '#B0B0B0',          // Lighter grey for body text
        inverseText: palette.black,    // Text on light backgrounds
        border: '#3A3A3A',            // Subtle borders in dark mode
        secondary: palette.white,     // Inverted secondary
        tertiary: '#B0B0B0',          // Lighter grey for dark mode
        error: palette.red,            // Error text color
        errorSurface: '#3D1B1B',      // Darker error surface for dark mode
    },

    spacing: {
        xs: 4,
        sm: 8,
        md: 16,
        lg: 24,
        xl: 32,
        xxl: 40,
    },

    radii: {
        small: 8,        // Chips, tags
        input: 12,       // Input fields
        card: 24,        // Cards (soft, friendly)
        button: 999,     // Pill-shaped buttons
    },

    typography: {
        fontFamily: {
            regular: 'SpaceGrotesk-Regular',
            medium: 'SpaceGrotesk-Medium',
            semibold: 'SpaceGrotesk-SemiBold',
            bold: 'SpaceGrotesk-Bold',
        },
        fontSize: {
            caption: 12,
            body: 14,
            subheading: 16,
            heading: 20,
            title: 28,
            display: 36,
        },
        lineHeight: {
            tight: 1.2,
            normal: 1.5,
            relaxed: 1.75,
        },
    },
} as const;

// Type export for use in components
export type Theme = typeof lightTheme;
