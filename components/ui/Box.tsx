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

import React from 'react';
import { View, ViewProps } from 'react-native';

type SpacingToken = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
type ColorToken = 'background' | 'surface' | 'primary';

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
    gap?: SpacingToken;

    // Background
    bg?: ColorToken;
}

// Spacing values from theme
const spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 40,
};

// Color values from theme
const colors = {
    background: '#F2F3F5',
    surface: '#FFFFFF',
    primary: '#C9F158',
};

export const Box: React.FC<BoxProps> = ({
    // Margin
    m, mt, mb, ml, mr, mx, my,
    // Padding
    p, pt, pb, pl, pr, px, py,
    // Layout
    flex, row, center, gap,
    // Background
    bg,
    // RN props
    style,
    ...props
}) => {
    const computedStyle: any = {};

    // Margin
    if (m) computedStyle.margin = spacing[m];
    if (mt) computedStyle.marginTop = spacing[mt];
    if (mb) computedStyle.marginBottom = spacing[mb];
    if (ml) computedStyle.marginLeft = spacing[ml];
    if (mr) computedStyle.marginRight = spacing[mr];
    if (mx) {
        computedStyle.marginLeft = spacing[mx];
        computedStyle.marginRight = spacing[mx];
    }
    if (my) {
        computedStyle.marginTop = spacing[my];
        computedStyle.marginBottom = spacing[my];
    }

    // Padding
    if (p) computedStyle.padding = spacing[p];
    if (pt) computedStyle.paddingTop = spacing[pt];
    if (pb) computedStyle.paddingBottom = spacing[pb];
    if (pl) computedStyle.paddingLeft = spacing[pl];
    if (pr) computedStyle.paddingRight = spacing[pr];
    if (px) {
        computedStyle.paddingLeft = spacing[px];
        computedStyle.paddingRight = spacing[px];
    }
    if (py) {
        computedStyle.paddingTop = spacing[py];
        computedStyle.paddingBottom = spacing[py];
    }

    // Layout
    if (flex) computedStyle.flex = flex;
    if (row) computedStyle.flexDirection = 'row';
    if (center) {
        computedStyle.alignItems = 'center';
        computedStyle.justifyContent = 'center';
    }
    if (gap) computedStyle.gap = spacing[gap];

    // Background
    if (bg) computedStyle.backgroundColor = colors[bg];

    return <View style={[computedStyle, style]} {...props} />;
};
