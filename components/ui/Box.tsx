/**
 * Box Layout Primitive Component
 * 
 * Enforces the "One Truth" rule for spacing and layout.
 * 
 * Rules:
 * - NEVER write `style={{ marginTop: 20 }}` in screens/components
 * - Use Box with spacing tokens: <Box mt="lg" />
 * - No hardcoded values allowed
 */

import { validateColorToken, validateSpacingToken } from '@/theme/validation';
import React from 'react';
import { View, ViewProps } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

type SpacingToken = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
type ColorToken = 'background' | 'surface' | 'primary' | 'secondary' | 'tertiary' | 'error' | 'errorSurface' | 'inverseText' | 'border' | 'textHeading' | 'textBody' | 'activeTab' | 'textOnActiveTab' | 'expense' | 'income' | 'success';

export interface BoxProps extends ViewProps {
    // Margin
    m?: SpacingToken;
    mt?: SpacingToken;
    mb?: SpacingToken;
    ml?: SpacingToken;
    mr?: SpacingToken;
    mx?: SpacingToken;
    my?: SpacingToken;

    // Padding
    p?: SpacingToken;
    pt?: SpacingToken;
    pb?: SpacingToken;
    pl?: SpacingToken;
    pr?: SpacingToken;
    px?: SpacingToken;
    py?: SpacingToken;

    // Layout
    flex?: number;
    row?: boolean;      // flexDirection: row
    center?: boolean;   // alignItems + justifyContent center
    align?: 'flex-start' | 'center' | 'flex-end' | 'stretch';
    justify?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around' | 'space-evenly';
    gap?: SpacingToken;

    // Dimensions
    width?: number | string;
    height?: number | string;

    // Background
    bg?: ColorToken;
}

export const Box: React.FC<BoxProps> = ({
    // Margin
    m, mt, mb, ml, mr, mx, my,
    // Padding
    p, pt, pb, pl, pr, px, py,
    // Layout
    flex, row, center, align, justify, gap,
    // Dimensions
    width, height,
    // Background
    bg,
    // RN props
    style,
    ...props
}) => {
    // 1. Get the current theme from Unistyles
    // We don't strictly *need* useUnistyles for static logic if we just access the object,
    // but useUnistyles ensures we re-render if theme changes (e.g. light/dark)
    const { theme } = useUnistyles();

    const computedStyle: any = {};

    // Helper to get spacing value
    const getSpacing = (token?: SpacingToken) => {
        if (!token) {
            return undefined;
        }

        const validatedToken = validateSpacingToken(theme as any, token, 'md');
        return theme.spacing[validatedToken];
    };

    // Margin
    if (m) computedStyle.margin = getSpacing(m);
    if (mt) computedStyle.marginTop = getSpacing(mt);
    if (mb) computedStyle.marginBottom = getSpacing(mb);
    if (ml) computedStyle.marginLeft = getSpacing(ml);
    if (mr) computedStyle.marginRight = getSpacing(mr);
    if (mx) {
        const val = getSpacing(mx);
        computedStyle.marginLeft = val;
        computedStyle.marginRight = val;
    }
    if (my) {
        const val = getSpacing(my);
        computedStyle.marginTop = val;
        computedStyle.marginBottom = val;
    }

    // Padding
    if (p) computedStyle.padding = getSpacing(p);
    if (pt) computedStyle.paddingTop = getSpacing(pt);
    if (pb) computedStyle.paddingBottom = getSpacing(pb);
    if (pl) computedStyle.paddingLeft = getSpacing(pl);
    if (pr) computedStyle.paddingRight = getSpacing(pr);
    if (px) {
        const val = getSpacing(px);
        computedStyle.paddingLeft = val;
        computedStyle.paddingRight = val;
    }
    if (py) {
        const val = getSpacing(py);
        computedStyle.paddingTop = val;
        computedStyle.paddingBottom = val;
    }

    // Layout
    if (flex) computedStyle.flex = flex;
    if (row) computedStyle.flexDirection = 'row';
    if (center) {
        computedStyle.alignItems = 'center';
        computedStyle.justifyContent = 'center';
    }
    if (align) computedStyle.alignItems = align;
    if (justify) computedStyle.justifyContent = justify;
    if (gap) computedStyle.gap = getSpacing(gap);

    // Dimensions
    if (width) computedStyle.width = width;
    if (height) computedStyle.height = height;

    // Background
    if (bg) {
        const validatedColor = validateColorToken(theme as any, bg, 'background');
        computedStyle.backgroundColor = theme.colors[validatedColor];
    }

    return <View style={[computedStyle, style]} {...props} />;
};
