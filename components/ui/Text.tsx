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

import React from 'react';
import { Text as RNText, TextProps as RNTextProps } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

type TextVariant = 'display' | 'title' | 'heading' | 'subheading' | 'body' | 'caption' | 'button';

export interface TextProps extends RNTextProps {
    variant?: TextVariant;
    color?: 'textHeading' | 'textBody' | 'inverseText' | 'primary';
    weight?: 'regular' | 'medium' | 'semibold' | 'bold';
}

export const Text: React.FC<TextProps> = ({
    variant = 'body',
    color = 'textBody',
    weight,
    style,
    ...props
}) => {
    // Auto weight based on variant if not specified
    const resolvedWeight = weight ?? getDefaultWeight(variant);

    return (
        <RNText
            style={[
                styles[variant],
                {
                    fontFamily: getFontFamily(resolvedWeight),
                    color: getColorValue(color),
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

// Helper: Get color from theme (simplified for now)
const getColorValue = (colorKey: TextProps['color']): string => {
    const colorMap: Record<string, string> = {
        textHeading: '#202020',
        textBody: '#8A8A8A',
        inverseText: '#FFFFFF',
        primary: '#C9F158',
    };
    return colorMap[colorKey || 'textBody'];
};

const styles = StyleSheet.create({
    display: {
        fontSize: 36,
        lineHeight: 43,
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
