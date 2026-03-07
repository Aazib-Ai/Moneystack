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
        activeTab: palette.limeAcid,  // Active state for tabs/pills
        textOnActiveTab: palette.midnight, // Dark text for contrast on Lime
        textOnPrimary: palette.textOnPrimary, // Dark text for any lime/primary surface

        // Semantic Colors (stable meaning)
        success: palette.lime,         // If brand → blue, success stays lime
        background: palette.grey100,  // App background (adjusted from offWhite)
        surface: palette.white,        // Card/elevated surfaces
        textHeading: palette.midnight, // Headings, important text
        textBody: palette.coolGrey,    // Body copy, secondary text
        inverseText: palette.white,    // Text on dark backgrounds
        border: palette.grey100,       // Subtle borders/dividers
        budgetRuleBg: palette.cloudGrey, // Budget rule segmented control
        secondary: palette.black,     // Secondary brand color
        tertiary: palette.grey600,    // Tertiary/Neutral color
        error: palette.red,            // Error text color
        errorSurface: palette.redLight, // Error background

        // Transaction Amount Colors
        expense: palette.expenseRed,   // Expense amount color
        income: palette.incomeGreen,   // Income amount color

        // Feature Colors
        moneyDial: palette.moneyDial,

        // UI Elements
        shadow: palette.shadow,        // Shadow color
        link: palette.linkBlue,        // Link text color
        navbarBackground: palette.midnight, // Dark, high contrast navbar
        navbarIcon: palette.white,            // Inactive icon color on dark navbar

        // Category Colors
        categoryPink: palette.categoryPink,
        categoryPinkLight: palette.categoryPinkLight,
        categoryOrange: palette.categoryOrange,
        categoryOrangeLight: palette.categoryOrangeLight,
        categoryBlue: palette.categoryBlue,
        categoryBlueLight: palette.categoryBlueLight,
        categoryPurple: palette.categoryPurple,
        categoryPurpleLight: palette.categoryPurpleLight,
        categoryGreen: palette.categoryGreen,
        categoryGreenLight: palette.categoryGreenLight,
        categoryDeepGreen: palette.categoryDeepGreen,
        categoryDeepPurple: palette.categoryDeepPurple,
        categoryDeepPurpleLight: palette.categoryDeepPurpleLight,
        categoryGrey: palette.categoryGrey,
        categoryGreyLight: palette.categoryGreyLight,
        categoryNeutral: palette.categoryNeutral,
        categoryIndigo: palette.categoryIndigo,
        categoryCyan: palette.categoryCyan,
        categoryTeal: palette.categoryTeal,
        categoryAmber: palette.categoryAmber,
        categoryBrown: palette.categoryBrown,
        categoryOther: palette.otherCategory,

        // Loan Feature
        loanAccent: palette.loanPrimary,
        loanAccentLight: palette.loanPrimaryLight,
        loanInterest: palette.loanInterest,
        loanPrincipal: palette.loanPrincipal,
        loanWarning: palette.loanWarning,
        loanPayoff: palette.loanPayoff,

        // Asset Feature
        assetAccent: palette.assetPrimary,
        assetAccentLight: palette.assetPrimaryLight,
        assetGain: palette.assetGain,
        assetLoss: palette.assetLoss,
        assetLiquid: palette.assetLiquid,
        assetPhysical: palette.assetPhysical,

        // Goal Feature
        goalAccent: palette.goalPrimary,
        goalAccentLight: palette.goalPrimaryLight,
        goalAhead: palette.goalAhead,
        goalOnTrack: palette.goalOnTrack,
        goalBehind: palette.goalBehind,
        goalCompleted: palette.goalCompleted,

        // Budget Feature
        budgetCalm: palette.budgetCalm,
        budgetCalmLight: palette.budgetCalmLight,
        budgetWarn: palette.budgetWarn,
        budgetWarnLight: palette.budgetWarnLight,
        budgetOver: palette.budgetOver,
        budgetOverLight: palette.budgetOverLight,
        budgetAccent: palette.budgetAccent,
        budgetAccentLight: palette.budgetAccentLight,
        budgetSaved: palette.budgetSaved,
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
        card: 16,        // Cards (soft, friendly)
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
        activeTab: palette.limeAcid,
        textOnActiveTab: palette.midnight, // Always dark on Lime
        textOnPrimary: palette.textOnPrimary, // Dark text for any lime/primary surface

        // Semantic Colors (inverted for dark mode)
        success: palette.lime,         // Consistent success color
        background: palette.black,     // Dark background
        surface: palette.darkSurface,  // Elevated surfaces (slightly lighter than bg)
        textHeading: palette.white,    // Light headings for contrast
        textBody: palette.darkTextBody, // Lighter grey for body text
        inverseText: palette.black,    // Text on light backgrounds
        border: palette.darkBorder,    // Subtle borders in dark mode
        budgetRuleBg: palette.darkBorder,
        secondary: palette.white,     // Inverted secondary
        tertiary: palette.darkTextBody, // Lighter grey for dark mode
        error: palette.red,            // Error text color
        errorSurface: palette.darkErrorSurface, // Darker error surface for dark mode

        // Transaction Amount Colors
        expense: palette.expenseRed,   // Expense amount color
        income: palette.incomeGreen,   // Income amount color

        // Feature Colors
        moneyDial: palette.moneyDial,

        // UI Elements
        shadow: palette.shadow,        // Shadow color
        link: palette.linkBlue,        // Link text color
        navbarBackground: palette.darkSurface, // Consistent with surface in dark mode
        navbarIcon: palette.white,               // Inactive icon color on dark navbar

        // Category Colors (Same as light for consistent branding)
        categoryPink: palette.categoryPink,
        categoryPinkLight: palette.categoryPinkLight,
        categoryOrange: palette.categoryOrange,
        categoryOrangeLight: palette.categoryOrangeLight,
        categoryBlue: palette.categoryBlue,
        categoryBlueLight: palette.categoryBlueLight,
        categoryPurple: palette.categoryPurple,
        categoryPurpleLight: palette.categoryPurpleLight,
        categoryGreen: palette.categoryGreen,
        categoryGreenLight: palette.categoryGreenLight,
        categoryDeepGreen: palette.categoryDeepGreen,
        categoryDeepPurple: palette.categoryDeepPurple,
        categoryDeepPurpleLight: palette.categoryDeepPurpleLight,
        categoryGrey: palette.categoryGrey,
        categoryGreyLight: palette.categoryGreyLight,
        categoryNeutral: palette.categoryNeutral,
        categoryIndigo: palette.categoryIndigo,
        categoryCyan: palette.categoryCyan,
        categoryTeal: palette.categoryTeal,
        categoryAmber: palette.categoryAmber,
        categoryBrown: palette.categoryBrown,
        categoryOther: palette.otherCategory,

        // Loan Feature
        loanAccent: palette.loanPrimary,
        loanAccentLight: palette.loanPrimaryLight,
        loanInterest: palette.loanInterest,
        loanPrincipal: palette.loanPrincipal,
        loanWarning: palette.loanWarning,
        loanPayoff: palette.loanPayoff,

        // Asset Feature
        assetAccent: palette.assetPrimary,
        assetAccentLight: palette.assetPrimaryLight,
        assetGain: palette.assetGain,
        assetLoss: palette.assetLoss,
        assetLiquid: palette.assetLiquid,
        assetPhysical: palette.assetPhysical,

        // Goal Feature
        goalAccent: palette.goalPrimary,
        goalAccentLight: palette.goalPrimaryLight,
        goalAhead: palette.goalAhead,
        goalOnTrack: palette.goalOnTrack,
        goalBehind: palette.goalBehind,
        goalCompleted: palette.goalCompleted,

        // Budget Feature
        budgetCalm: palette.budgetCalm,
        budgetCalmLight: palette.budgetCalmLight,
        budgetWarn: palette.budgetWarn,
        budgetWarnLight: palette.budgetWarnLight,
        budgetOver: palette.budgetOver,
        budgetOverLight: palette.budgetOverLight,
        budgetAccent: palette.budgetAccent,
        budgetAccentLight: palette.budgetAccentLight,
        budgetSaved: palette.budgetSaved,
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
        card: 16,        // Cards (soft, friendly)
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
