/**
 * Toast Component and ToastManager
 * 
 * A notification system for user feedback with variants (success, error, info, warning).
 * Supports auto-dismiss, swipe-to-dismiss, and queuing multiple toasts.
 * 
 * @example
 * ```tsx
 * // Show a toast
 * ToastManager.show({
 *   variant: 'success',
 *   message: 'Operation completed successfully',
 *   duration: 3000,
 * });
 * 
 * // In your app root
 * <ToastContainer />
 * ```
 * 
 * @module components/ui/overlays/Toast
 */

import { ANIMATION_CONFIGS } from '@/components/animations/constants';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import React, { useCallback, useEffect, useState } from 'react';
import { Dimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';
import { Box } from '../Box';
import { Text } from '../Text';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type ToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface ToastProps {
  /** Toast variant determines background color */
  variant: ToastVariant;
  /** Message to display */
  message: string;
  /** Duration in milliseconds (default: 3000ms) */
  duration?: number;
  /** Callback when toast is dismissed */
  onDismiss?: (id?: string) => void;
}

interface ToastItem extends ToastProps {
  id: string;
}

// Toast queue state
let toastQueue: ToastItem[] = [];
let toastListeners: Array<(toasts: ToastItem[]) => void> = [];

/**
 * ToastManager - Global toast management
 * 
 * Provides methods to show and dismiss toasts from anywhere in the app.
 */
export const ToastManager = {
  /**
   * Show a new toast notification
   * @returns Toast ID for manual dismissal
   */
  show: (props: ToastProps): string => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    const newToast: ToastItem = { ...props, id };
    toastQueue = [...toastQueue, newToast];
    toastListeners.forEach(listener => listener(toastQueue));
    return id;
  },

  /**
   * Dismiss a specific toast by ID
   */
  dismiss: (id: string): void => {
    toastQueue = toastQueue.filter(toast => toast.id !== id);
    toastListeners.forEach(listener => listener(toastQueue));
  },

  /**
   * Subscribe to toast queue changes
   * @returns Unsubscribe function
   */
  subscribe: (listener: (toasts: ToastItem[]) => void): (() => void) => {
    toastListeners.push(listener);
    return () => {
      toastListeners = toastListeners.filter(l => l !== listener);
    };
  },
};

/**
 * Single Toast Component
 * 
 * Renders an individual toast with animations and swipe-to-dismiss.
 */
const Toast: React.FC<ToastItem & { index: number; onDismissById: (id: string) => void }> = ({
  id,
  variant,
  message,
  duration = 3000,
  index,
  onDismissById,
}) => {
  const insets = useSafeAreaInsets();
  const { theme } = useUnistyles();
  const reduceMotion = useReducedMotion();

  // Animation values
  const translateY = useSharedValue(-100);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(0);

  // Resolve variant background color from theme tokens
  const getVariantColor = (): string => {
    switch (variant) {
      case 'success':  return theme.colors.income;   // green
      case 'error':    return theme.colors.expense;  // red
      case 'warning':  return theme.colors.expense;  // amber/orange — fallback to expense color
      case 'info':
      default:         return theme.colors.primary;  // brand color
    }
  };

  const enterDuration = reduceMotion ? 0 : ANIMATION_CONFIGS.timing.normal.duration;
  const exitDuration  = reduceMotion ? 0 : ANIMATION_CONFIGS.timing.fast.duration;

  useEffect(() => {
    // Entry animation
    translateY.value = withTiming(0,  { duration: enterDuration });
    opacity.value    = withTiming(1,  { duration: enterDuration });

    // Auto-dismiss after duration
    const timer = setTimeout(dismissToast, duration);
    return () => clearTimeout(timer);
  }, []);

  const dismissToast = useCallback(() => {
    translateY.value = withTiming(-100, { duration: exitDuration });
    opacity.value    = withTiming(0,    { duration: exitDuration }, () => {
      runOnJS(onDismissById)(id);
    });
  }, [id, onDismissById, exitDuration]);

  // Swipe gesture for dismissal
  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX;
    })
    .onEnd((event) => {
      if (Math.abs(event.translationX) > 100 || Math.abs(event.velocityX) > 500) {
        translateX.value = withTiming(
          event.translationX > 0 ? SCREEN_WIDTH : -SCREEN_WIDTH,
          { duration: exitDuration },
          () => { runOnJS(dismissToast)(); }
        );
      } else {
        translateX.value = withTiming(0, { duration: exitDuration });
      }
    });

  // Animated styles
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { translateX: translateX.value },
    ],
    opacity: opacity.value,
  }));

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[
          {
            position: 'absolute',
            top: insets.top + 8 + (index * (56 + 8)),
            left: 16,
            right: 16,
            zIndex: 1000 + index,
          },
          animatedStyle,
        ]}
      >
        <Box
          px="lg"
          py="md"
          style={{
            backgroundColor: getVariantColor(),
            borderRadius: theme.radii.card,
            shadowColor: theme.colors.shadow,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 4,
            elevation: 5,
          }}
        >
          <Text color="inverseText" variant="body">
            {message}
          </Text>
        </Box>
      </Animated.View>
    </GestureDetector>
  );
};

/**
 * ToastContainer Component
 * 
 * Renders all active toasts. Should be placed at the root of your app.
 */
export const ToastContainer: React.FC = () => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const unsubscribe = ToastManager.subscribe(setToasts);
    return unsubscribe;
  }, []);

  const handleDismiss = useCallback((id: string) => {
    ToastManager.dismiss(id);
  }, []);

  return (
    <>
      {toasts.map((toast, index) => (
        <Toast
          key={toast.id}
          {...toast}
          index={index}
          onDismissById={handleDismiss}
        />
      ))}
    </>
  );
};
