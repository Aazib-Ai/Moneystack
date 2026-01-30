/**
 * Unistyles Configuration
 * 
 * The "One Truth" engine. All styling flows through here.
 */

import { StyleSheet } from 'react-native-unistyles';
import { darkTheme, lightTheme } from './tokens';

type AppBreakpoints = typeof breakpoints;
type AppThemes = {
    light: typeof lightTheme;
    dark: typeof darkTheme;
};

// Breakpoints for responsive design
const breakpoints = {
    xs: 0,
    sm: 576,
    md: 768,
    lg: 992,
    xl: 1200,
} as const;

// TypeScript module augmentation for full IntelliSense
declare module 'react-native-unistyles' {
    export interface UnistylesBreakpoints extends AppBreakpoints { }
    export interface UnistylesThemes extends AppThemes { }
}

// Initialize the design system
StyleSheet.configure({
    breakpoints,
    themes: {
        light: lightTheme,
        dark: darkTheme,
    },
    settings: {
        adaptiveThemes: true, // Auto-switch based on system preference
    },
});
