import { useMemo } from 'react';
import {
    Breakpoint,
    BreakpointMap,
    DEFAULT_BREAKPOINTS,
    getBreakpointForWidth,
    useBreakpoint,
} from './useBreakpoint';

export type ResponsiveValueMap<T> = Partial<Record<Breakpoint, T>> & {
  base?: T;
};

export interface UseResponsiveValueOptions {
  breakpoints?: BreakpointMap;
  breakpoint?: Breakpoint;
  defaultValue?: unknown;
}

const BREAKPOINT_ORDER: Breakpoint[] = ['xs', 'sm', 'md', 'lg', 'xl'];

const getFallbackOrder = (breakpoint: Breakpoint): Breakpoint[] => {
  const currentIndex = BREAKPOINT_ORDER.indexOf(breakpoint);

  return BREAKPOINT_ORDER.slice(0, currentIndex + 1).reverse();
};

/**
 * Returns the value configured for the active breakpoint with graceful fallback.
 */
export const useResponsiveValue = <T>(
  values: ResponsiveValueMap<T>,
  options: UseResponsiveValueOptions = {},
): T | undefined => {
  const breakpoints = options.breakpoints ?? DEFAULT_BREAKPOINTS;
  const { width } = useBreakpoint({ breakpoints });

  return useMemo(() => {
    const activeBreakpoint = options.breakpoint ?? getBreakpointForWidth(width, breakpoints);
    const fallbackOrder = getFallbackOrder(activeBreakpoint);

    for (const key of fallbackOrder) {
      const value = values[key];
      if (value !== undefined) {
        return value;
      }
    }

    if (values.base !== undefined) {
      return values.base;
    }

    return options.defaultValue as T | undefined;
  }, [breakpoints, options.breakpoint, options.defaultValue, values, width]);
};
