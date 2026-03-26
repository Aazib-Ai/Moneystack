/**
 * TabSelector Component
 * 
 * Standardized tab selector with animated indicator and haptic feedback.
 * Based on AnimatedTabSelector with enhanced features.
 * 
 * Features:
 * - Animated indicator with spring physics (damping: 20, stiffness: 250, mass: 0.8)
 * - Support for 2-5 tabs with equal width distribution
 * - Surface background and border colors from semantic tokens
 * - Haptic feedback on tab press
 * - Custom tab content (text, icons, or both)
 * - Variants (default, pills)
 * 
 * Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7
 * 
 * @example
 * ```tsx
 * <TabSelector
 *   tabs={[
 *     { id: 'overview', label: 'Overview', icon: 'home-outline' },
 *     { id: 'details', label: 'Details', icon: 'list-outline' }
 *   ]}
 *   activeTabId="overview"
 *   onTabChange={(id) => console.log('Tab changed:', id)}
 *   variant="default"
 * />
 * ```
 */

import { useReducedMotion } from '@/hooks/useReducedMotion';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useUnistyles } from 'react-native-unistyles';
import { ANIMATION_CONFIGS, TOUCH_TARGET_SIZE } from '../../animations/constants';
import { Icon } from '../display/Icon';
import { Text } from '../Text';

/**
 * Tab option configuration
 */
export interface TabOption {
  /**
   * Unique identifier for the tab
   */
  id: string;
  
  /**
   * Display label for the tab
   */
  label: string;
  
  /**
   * Optional icon name (Ionicons on Android, SF Symbol on iOS)
   */
  icon?: string;
  
  /**
   * Accessibility label for screen readers
   * If not provided, uses the label
   */
  accessibilityLabel?: string;
}

/**
 * TabSelector component props
 */
export interface TabSelectorProps {
  /**
   * Array of tab options (2-5 tabs supported)
   */
  tabs: TabOption[];
  
  /**
   * Currently active tab ID
   */
  activeTabId: string;
  
  /**
   * Callback when tab changes
   */
  onTabChange: (id: string) => void;
  
  /**
   * Visual variant
   * - default: Rounded rectangle with border
   * - pills: Fully rounded pill shape
   */
  variant?: 'default' | 'pills';
  
  /**
   * Accessibility label for the tab selector
   */
  accessibilityLabel?: string;
}

/**
 * TabSelector component
 */
export const TabSelector: React.FC<TabSelectorProps> = ({
  tabs,
  activeTabId,
  onTabChange,
  variant = 'default',
  accessibilityLabel = 'Tab selector',
}) => {
  const { theme } = useUnistyles();
  const reduceMotion = useReducedMotion();
  const [tabWidths, setTabWidths] = useState<{ [key: string]: number }>({});
  const [containerWidth, setContainerWidth] = useState(0);

  const indicatorOffset = useSharedValue(0);
  const indicatorWidth = useSharedValue(0);

  const activeTabIndex = tabs.findIndex(t => t.id === activeTabId);

  // Validate tab count (2-5 tabs)
  if (tabs.length < 2 || tabs.length > 5) {
    console.warn(`TabSelector: Expected 2-5 tabs, received ${tabs.length}`);
  }

  useEffect(() => {
    // Calculate the offset and width of the active tab
    let offset = 0;
    for (let i = 0; i < activeTabIndex; i++) {
      offset += tabWidths[tabs[i].id] || 0;
    }

    const width = tabWidths[activeTabId] || 0;

    if (width > 0) {
      // Animate indicator with spring physics (damping: 20, stiffness: 250, mass: 0.8)
      if (reduceMotion) {
        indicatorOffset.value = offset;
        indicatorWidth.value = width;
      } else {
        indicatorOffset.value = withSpring(offset, ANIMATION_CONFIGS.tab);
        indicatorWidth.value = withSpring(width, ANIMATION_CONFIGS.tab);
      }
    }
  }, [activeTabId, activeTabIndex, tabWidths, reduceMotion]);

  const handleTabPress = (id: string) => {
    if (id !== activeTabId) {
      // Trigger haptic feedback on tab press
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      onTabChange(id);
    }
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: indicatorOffset.value }],
      width: indicatorWidth.value,
    };
  });

  // Determine border radius based on variant
  const borderRadius = variant === 'pills' ? 999 : 20;
  const indicatorBorderRadius = variant === 'pills' ? 999 : 16;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius,
        }
      ]}
      onLayout={(e: LayoutChangeEvent) => setContainerWidth(e.nativeEvent.layout.width)}
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
    >
      {/* Animated indicator */}
      <Animated.View
        style={[
          styles.indicator,
          {
            backgroundColor: theme.colors.background,
            shadowColor: theme.colors.shadow,
            borderRadius: indicatorBorderRadius,
          },
          animatedStyle,
        ]}
      />
      
      {/* Tab buttons */}
      {tabs.map((tab) => {
        const isActive = tab.id === activeTabId;
        return (
          <Pressable
            key={tab.id}
            style={styles.tab}
            onLayout={(e: LayoutChangeEvent) => {
              const width = e.nativeEvent.layout.width;
              setTabWidths(prev => ({ ...prev, [tab.id]: width }));
            }}
            onPress={() => handleTabPress(tab.id)}
            accessibilityRole="tab"
            accessibilityLabel={tab.accessibilityLabel || tab.label}
            accessibilityHint={`Activates ${tab.label} tab`}
            accessibilityState={{ selected: isActive }}
          >
            {/* Icon (if provided) */}
            {tab.icon && (
              <Icon
                name={tab.icon}
                size="small"
                color={isActive ? 'textHeading' : 'tertiary'}
              />
            )}
            
            {/* Label */}
            <Text
              variant="caption"
              weight={isActive ? "bold" : "medium"}
              style={{
                color: isActive ? theme.colors.textHeading : theme.colors.tertiary,
                marginLeft: tab.icon ? theme.spacing.xs : 0,
              }}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 4,
    borderWidth: 1,
    position: 'relative',
    alignSelf: 'flex-start',
  },
  indicator: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    zIndex: 1,
    minHeight: TOUCH_TARGET_SIZE,
    flex: 1, // Equal width distribution
  },
});
