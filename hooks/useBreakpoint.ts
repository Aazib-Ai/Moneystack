import { useMemo } from 'react';
import * as ReactNative from 'react-native';

export type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type Orientation = 'portrait' | 'landscape';

export type BreakpointMap = {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
};

export interface UseBreakpointOptions {
  breakpoints?: BreakpointMap;
  dimensions?: {
    width: number;
    height: number;
  };
}

export interface UseBreakpointResult {
  breakpoint: Breakpoint;
  orientation: Orientation;
  isTablet: boolean;
  isPhone: boolean;
  width: number;
  height: number;
}

export const DEFAULT_BREAKPOINTS: BreakpointMap = {
  xs: 0,
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200,
};

export const getBreakpointForWidth = (
  width: number,
  breakpoints: BreakpointMap = DEFAULT_BREAKPOINTS,
): Breakpoint => {
  if (width >= breakpoints.xl) {
    return 'xl';
  }

  if (width >= breakpoints.lg) {
    return 'lg';
  }

  if (width >= breakpoints.md) {
    return 'md';
  }

  if (width >= breakpoints.sm) {
    return 'sm';
  }

  return 'xs';
};

/**
 * Responsive breakpoint hook derived from window dimensions.
 */
export const useBreakpoint = (options: UseBreakpointOptions = {}): UseBreakpointResult => {
  const windowDimensions = ReactNative.useWindowDimensions();
  const width = options.dimensions?.width ?? windowDimensions.width;
  const height = options.dimensions?.height ?? windowDimensions.height;
  const breakpoints = options.breakpoints ?? DEFAULT_BREAKPOINTS;

  return useMemo(() => {
    const breakpoint = getBreakpointForWidth(width, breakpoints);
    const orientation: Orientation = width >= height ? 'landscape' : 'portrait';
    const shortestEdge = Math.min(width, height);
    const isTablet = shortestEdge >= breakpoints.md;

    return {
      breakpoint,
      orientation,
      isTablet,
      isPhone: !isTablet,
      width,
      height,
    };
  }, [breakpoints, height, width]);
};
