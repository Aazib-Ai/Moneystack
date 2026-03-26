/**
 * FAB (Floating Action Button) Component
 * 
 * Primary action button with consistent positioning and animation.
 * 
 * Features:
 * - Fixed positioning at bottom-right with 24px offset
 * - Scale animation (0.95) via centralized useScaleAnimation hook
 * - Haptic feedback on press
 * - Extended variant with text label
 * - Avoids bottom tab bar automatically
 * - Optional hide/show animation when scrolling
 * - Uses semantic tokens from theme
 * 
 * Requirements: 14.1, 14.2, 14.3, 14.4, 14.5, 14.6, 14.7
 */

import { useScaleAnimation } from '@/components/animations/hooks/useScaleAnimation';
import * as Haptics from 'expo-haptics';
import React, { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
    SharedValue,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';
import { Box } from '../Box';
import { Icon } from '../display/Icon';
import { Text } from '../Text';

export interface FABProps {
  /**
   * Icon name - Ionicons name or SF Symbol
   */
  icon: string;
  
  /**
   * Callback when FAB is pressed
   */
  onPress: () => void;
  
  /**
   * Optional text label for extended variant
   */
  label?: string;
  
  /**
   * FAB variant
   * - default: Icon only, circular
   * - extended: Icon + label, pill-shaped
   * @default 'default'
   */
  variant?: 'default' | 'extended';
  
  /**
   * FAB position
   * - bottom-right: Bottom right corner (default)
   * - bottom-center: Bottom center
   * @default 'bottom-right'
   */
  position?: 'bottom-right' | 'bottom-center';
  
  /**
   * Whether to hide FAB when scrolling down and show when scrolling up
   * @default false
   */
  hideOnScroll?: boolean;
  
  /**
   * Accessibility label for screen readers
   */
  accessibilityLabel: string;
  
  /**
   * Whether bottom tab bar is present (adjusts bottom offset)
   * @default false
   */
  hasTabBar?: boolean;
  
  /**
   * Scroll offset value (for hideOnScroll feature)
   * Pass a shared value that tracks scroll position
   */
  scrollY?: SharedValue<number>;
}

const FAB_SIZE = 56;
const FAB_OFFSET = 24;
const TAB_BAR_HEIGHT = 60;

/**
 * FAB component that provides primary action button with consistent positioning
 */
export const FAB: React.FC<FABProps> = ({
  icon,
  onPress,
  label,
  variant = 'default',
  position = 'bottom-right',
  hideOnScroll = false,
  accessibilityLabel,
  hasTabBar = false,
  scrollY,
}) => {
  const { theme } = useUnistyles();
  const insets = useSafeAreaInsets();
  
  // Central animation hook handles both scale and reduced-motion automatically
  const { animatedStyle: scaleStyle, scaleDown, scaleUp } = useScaleAnimation({
    scaleValue: 0.95,
    animationType: 'spring',
  });

  // Separate shared value only for the scroll hide/show translate
  const translateY = useSharedValue(0);
  const lastScrollY = useSharedValue(0);

  const handlePressIn = () => scaleDown();
  const handlePressOut = () => scaleUp();

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    onPress();
  };
  
  // Hide/show animation based on scroll
  useEffect(() => {
    if (hideOnScroll && scrollY) {
      const threshold = 50;
      const checkScroll = () => {
        'worklet';
        const currentScrollY = scrollY.value;
        const delta = currentScrollY - lastScrollY.value;
        if (Math.abs(delta) > threshold) {
          translateY.value = delta > 0
            ? withTiming(FAB_SIZE + FAB_OFFSET, { duration: 200 })
            : withTiming(0, { duration: 200 });
          lastScrollY.value = currentScrollY;
        }
      };
    }
  }, [hideOnScroll, scrollY, translateY, lastScrollY]);
  
  // Translate style for scroll-hide behaviour
  const translateStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));
  
  // Calculate bottom offset
  const bottomOffset = FAB_OFFSET + insets.bottom + (hasTabBar ? TAB_BAR_HEIGHT : 0);

  const positionStyle = position === 'bottom-center'
    ? { bottom: bottomOffset, alignSelf: 'center' as const }
    : { bottom: bottomOffset, right: FAB_OFFSET };
  
  const isExtended = variant === 'extended' && label;
  
  return (
    <Animated.View style={[styles.container, positionStyle, scaleStyle, translateStyle] as any}>
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.fab,
          isExtended ? styles.fabExtended : styles.fabDefault,
          {
            backgroundColor: theme.colors.primary,
            shadowColor: theme.colors.shadow,
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint="Triggers primary screen action"
      >
        <Icon name={icon} size="medium" color="textOnPrimary" />
        {isExtended && (
          <Box ml="sm">
            <Text variant="button" color="textOnPrimary">
              {label}
            </Text>
          </Box>
        )}
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    zIndex: 1000,
  },
  fab: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    minWidth: 44,
    minHeight: 44,
  },
  fabDefault: {
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
  },
  fabExtended: {
    height: FAB_SIZE,
    paddingHorizontal: 24,
    borderRadius: FAB_SIZE / 2,
  },
});
