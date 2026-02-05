/**
 * Raw Color Palette
 * 
 * The single source of truth for all hex values used in the app.
 * These are agnostic—they don't know if they're "primary" or "success".
 * 
 * Rule: If you need a new color, add it here first.
 */

export const palette = {
    // Neo-Grotesk Brand Colors
    lime: '#C9F158',      // Neon Lime (signature accent)

    // Neutrals
    grey100: '#F2F3F5',   // Pale Grey (app background)
    grey600: '#666666',   // Accessible Dark Grey (v7 contrast)
    black: '#202020',     // Off-Black (headings, primary text)
    white: '#FFFFFF',     // Pure White (cards, surfaces)
    red: '#FF4C4C',       // Danger/Error Red
    redLight: '#FFF0F0',  // Very light red for background surfaces

    // Future-proof: Add new colors here without touching theme tokens
} as const;
