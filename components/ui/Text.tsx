/**
 * Text Primitive Component
 * 
 * Custom <Text /> that enforces Space Grotesk font family.
 * 
 * Rules:
 * - NEVER use React Native's <Text> directly
 * - Always use theme.colors for text color
 * - Use typography variants for consistency
 */

import { validateColorToken } from '@/theme/validation';
import React from 'react';
import { Text as RNText, TextProps as RNTextProps, StyleSheet } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

type TextVariant = 'display' | 'title' | 'heading' | 'subheading' | 'body' | 'caption' | 'button';

export interface TextProps extends RNTextProps {
    variant?: TextVariant;
    color?: 'textHeading' | 'textBody' | 'inverseText' | 'primary' | 'secondary' | 'tertiary' | 'error' | 'activeTab' | 'textOnActiveTab' | 'textOnPrimary' | 'expense' | 'income' | 'success' | 'surface' | 'loanAccent' | 'assetAccent' | 'goalAccent';
    weight?: 'regular' | 'medium' | 'semibold' | 'bold';
    center?: boolean;
    mt?: number | string;
    mb?: number | string;
    ml?: number | string;
    mr?: number | string;
    flex?: number;
}

export const Text: React.FC<TextProps> = ({
    variant = 'body',
    color = 'textBody',
    weight,
    center,
    mt,
    mb,
    ml,
    mr,
    flex,
    style,
    ...props
}) => {
    const { theme } = useUnistyles();

    // Auto weight based on variant if not specified
    const resolvedWeight = weight ?? getDefaultWeight(variant);

    // Get color from theme
    const colorToken = validateColorToken(theme as any, color, 'textBody');
    const resolvedColor = theme.colors[colorToken];

    return (
        <RNText
            style={[
                styles[variant],
                {
                    fontFamily: getFontFamily(resolvedWeight),
                    color: resolvedColor,
                    textAlign: center ? 'center' : undefined,
                    marginTop: mt ? (typeof mt === 'number' ? mt : (theme.spacing[mt as keyof typeof theme.spacing] ?? 0)) : undefined,
                    marginBottom: mb ? (typeof mb === 'number' ? mb : (theme.spacing[mb as keyof typeof theme.spacing] ?? 0)) : undefined,
                    marginLeft: ml ? (typeof ml === 'number' ? ml : (theme.spacing[ml as keyof typeof theme.spacing] ?? 0)) : undefined,
                    marginRight: mr ? (typeof mr === 'number' ? mr : (theme.spacing[mr as keyof typeof theme.spacing] ?? 0)) : undefined,
                    flex: flex,
                },
                style,
            ]}
            {...props}
        />
    );
};

// Helper: Default font weight per variant
const getDefaultWeight = (variant: TextVariant): 'regular' | 'medium' | 'semibold' | 'bold' => {
    switch (variant) {
        case 'display':
        case 'title':
            return 'bold';
        case 'heading':
            return 'semibold';
        case 'button':
            return 'medium';
        default:
            return 'regular';
    }
};

// Helper: Get font family (Space Grotesk mapping to expo-google-fonts names)
const getFontFamily = (weight: 'regular' | 'medium' | 'semibold' | 'bold'): string => {
    const fontMap = {
        regular: 'SpaceGrotesk_400Regular',
        medium: 'SpaceGrotesk_500Medium',
        semibold: 'SpaceGrotesk_600SemiBold',
        bold: 'SpaceGrotesk_700Bold',
    };
    return fontMap[weight];
};

const styles = StyleSheet.create({
    display: {
        fontSize: 36,
        lineHeight: 48,
    },
    title: {
        fontSize: 28,
        lineHeight: 34,
    },
    heading: {
        fontSize: 20,
        lineHeight: 30,
    },
    subheading: {
        fontSize: 16,
        lineHeight: 24,
    },
    body: {
        fontSize: 14,
        lineHeight: 21,
    },
    caption: {
        fontSize: 12,
        lineHeight: 18,
    },
    button: {
        fontSize: 16,
        lineHeight: 19,
    },
});
