import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * Returns whether the OS reduced-motion preference is enabled.
 */
export const useReducedMotion = (): boolean => {
  const [reducedMotionEnabled, setReducedMotionEnabled] = useState(false);

  useEffect(() => {
    let mounted = true;

    const hasIsReduceMotionEnabled =
      typeof (AccessibilityInfo as any).isReduceMotionEnabled === 'function';
    const hasAddEventListener =
      typeof (AccessibilityInfo as any).addEventListener === 'function';

    if (!hasIsReduceMotionEnabled) {
      setReducedMotionEnabled(false);
      return () => {
        mounted = false;
      };
    }

    (AccessibilityInfo as any).isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) {
          setReducedMotionEnabled(enabled);
        }
      })
      .catch(() => {
        if (mounted) {
          setReducedMotionEnabled(false);
        }
      });

    const subscription = hasAddEventListener
      ? (AccessibilityInfo as any).addEventListener(
          'reduceMotionChanged',
          (enabled: boolean) => {
            setReducedMotionEnabled(enabled);
          },
        )
      : null;

    return () => {
      mounted = false;
      subscription?.remove?.();
    };
  }, []);

  return reducedMotionEnabled;
};
