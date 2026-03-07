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
    limeAcid: '#C0E835',  // Active state for Budget Rule
    textOnPrimary: '#1A1A1A', // Dark text for contrast on Lime primary backgrounds

    // Neutrals
    grey100: '#F2F3F5',   // Pale Grey (app background)
    grey200: '#E4E4E7',   // Darker Grey (navbar background)
    grey300: '#D1D5DB',   // Even Darker Grey (navbar contrast)
    grey600: '#666666',   // Accessible Dark Grey (v7 contrast)
    black: '#202020',     // Off-Black (headings, primary text)
    white: '#FFFFFF',     // Pure White (cards, surfaces)
    offWhite: '#F9FAFB',  // Canvas background
    midnight: '#202020',  // Primary Text (adjusted from #111827)
    coolGrey: '#6B7280',  // Secondary Text
    cloudGrey: '#F3F4F6', // Budget Rule BG

    red: '#FF4C4C',       // Danger/Error Red
    redLight: '#FFF0F0',  // Very light red for background surfaces

    // Semantic Amount Colors
    expenseRed: '#d32f2f',
    incomeGreen: '#388e3c',

    // Feature Colors
    moneyDial: '#F472B6', // Hot Pink for Money Dial

    // Category Colors
    categoryPink: '#E91E63',
    categoryPinkLight: '#FCE4EC',
    categoryOrange: '#FF9800',
    categoryOrangeLight: '#FFF3E0',
    categoryBlue: '#2196F3',
    categoryBlueLight: '#E3F2FD',
    categoryPurple: '#9C27B0',
    categoryPurpleLight: '#F3E5F5',
    categoryGreen: '#4CAF50',
    categoryGreenLight: '#E8F5E9',
    categoryDeepGreen: '#2E7D32',
    categoryDeepPurple: '#673AB7',
    categoryDeepPurpleLight: '#EDE7F6',
    categoryRedLight: '#FFEBEE',
    categoryGrey: '#607D8B',
    categoryGreyLight: '#ECEFF1',
    categoryNeutral: '#9E9E9E',
    categoryNeutralLight: '#F5F5F5',
    categoryIndigo: '#3F51B5',
    categoryIndigoLight: '#E8EAF6',
    categoryCyan: '#00BCD4',
    categoryCyanLight: '#E0F7FA',
    categoryTeal: '#009688',
    categoryTealLight: '#E0F2F1',
    categoryAmber: '#FFC107',
    categoryAmberLight: '#FFF8E1',
    categoryBrown: '#795548',
    categoryBrownLight: '#EFEBE9',
    otherCategory: '#9E9E9E', // Added for expense breakdown

    // Loan Feature Colors
    loanPrimary: '#5B8DEF',      // Calm blue for loan badges/accents
    loanPrimaryLight: '#E8F0FE', // Light blue for loan card backgrounds
    loanInterest: '#FF6B6B',     // Red-ish for interest portions in charts
    loanPrincipal: '#4CAF50',    // Green for principal portions in charts
    loanWarning: '#FFB74D',      // Amber for overdue/high-APR warnings
    loanPayoff: '#66BB6A',       // Green for payoff milestone celebrations

    // Asset Feature Colors
    assetPrimary: '#10B981',       // Emerald green for asset accents
    assetPrimaryLight: '#ECFDF5',  // Light emerald for card backgrounds
    assetGain: '#16A34A',          // Green for unrealized gains
    assetLoss: '#DC2626',          // Red for unrealized losses
    assetLiquid: '#3B82F6',        // Blue for liquid assets
    assetPhysical: '#F59E0B',      // Amber for physical assets

    // Goal Feature Colors
    goalPrimary: '#8B5CF6',        // Purple for goal accents
    goalPrimaryLight: '#EDE9FE',   // Light purple for goal card backgrounds
    goalAhead: '#16A34A',          // Green for "Ahead" badge
    goalOnTrack: '#3B82F6',        // Blue for "On Track" badge
    goalBehind: '#F59E0B',         // Amber for "Behind" badge
    goalCompleted: '#10B981',      // Emerald for completed goals

    // Budget Feature Colors
    budgetCalm: '#3B82F6',           // Blue — under budget, safe
    budgetCalmLight: '#EFF6FF',      // Light blue background
    budgetWarn: '#F59E0B',           // Amber — approaching limit
    budgetWarnLight: '#FFFBEB',      // Light amber background
    budgetOver: '#EF4444',           // Muted red — over budget (not alarming)
    budgetOverLight: '#FEF2F2',      // Light red background
    budgetAccent: '#8B5CF6',         // Purple accent for budget hub
    budgetAccentLight: '#EDE9FE',    // Light purple budget surfaces
    budgetSaved: '#10B981',          // Emerald for rollover celebrations

    // UI Colors
    shadow: '#000000',
    linkBlue: '#0a7ea4',

    // Dark Mode Specific
    darkSurface: '#2A2A2A',
    darkBorder: '#3A3A3A',
    darkTextBody: '#B0B0B0',
    darkErrorSurface: '#3D1B1B',

    // Future-proof: Add new colors here without touching theme tokens
} as const;
