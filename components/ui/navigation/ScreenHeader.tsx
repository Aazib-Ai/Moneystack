/**
 * ScreenHeader Component
 * 
 * Standardized header component for consistent navigation patterns.
 * 
 * Features:
 * - Title and optional subtitle with typography hierarchy
 * - Variants for different contexts (stack, modal, tab)
 * - Back button with haptic feedback
 * - Custom left and right action buttons
 * - Safe area insets automatically applied
 * - Uses semantic tokens from theme
 * 
 * Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6
 */

import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';
import { Box } from '../Box';
import { Icon } from '../display/Icon';
import { Text } from '../Text';

export interface ScreenHeaderAction {
  /**
   * Icon name - Ionicons name or SF Symbol
   */
  icon: string;
  
  /**
   * Callback when action button is pressed
   */
  onPress: () => void;
  
  /**
   * Accessibility label for screen readers
   */
  accessibilityLabel: string;
}

export interface ScreenHeaderProps {
  /**
   * Header title text
   */
  title: string;
  
  /**
   * Optional subtitle text with typography hierarchy
   */
  subtitle?: string;
  
  /**
   * Header variant for different contexts
   * - stack: Standard navigation stack header
   * - modal: Modal presentation header
   * - tab: Tab screen header
   * @default 'stack'
   */
  variant?: 'stack' | 'modal' | 'tab';
  
  /**
   * Whether to show back button
   * @default false
   */
  showBackButton?: boolean;
  
  /**
   * Callback when back button is pressed
   */
  onBackPress?: () => void;
  
  /**
   * Custom action buttons on the right side
   */
  rightActions?: ScreenHeaderAction[];
  
  /**
   * Custom action buttons on the left side
   * Note: If showBackButton is true, leftActions will be ignored
   */
  leftActions?: ScreenHeaderAction[];
}

/**
 * ScreenHeader component that provides consistent navigation patterns
 * 
 * @example
 * ```tsx
 * // Stack navigation header with back button
 * <ScreenHeader
 *   title="Settings"
 *   variant="stack"
 *   showBackButton
 *   onBackPress={() => navigation.goBack()}
 * />
 * 
 * // Modal header with close action
 * <ScreenHeader
 *   title="Add Transaction"
 *   subtitle="Enter transaction details"
 *   variant="modal"
 *   rightActions={[
 *     {
 *       icon: 'close-outline',
 *       onPress: () => navigation.goBack(),
 *       accessibilityLabel: 'Close modal'
 *     }
 *   ]}
 * />
 * 
 * // Tab header with actions
 * <ScreenHeader
 *   title="Dashboard"
 *   variant="tab"
 *   rightActions={[
 *     {
 *       icon: 'notifications-outline',
 *       onPress: () => navigation.navigate('Notifications'),
 *       accessibilityLabel: 'View notifications'
 *     }
 *   ]}
 * />
 * ```
 */
export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  variant = 'stack',
  showBackButton = false,
  onBackPress,
  rightActions = [],
  leftActions = [],
}) => {
  const { theme } = useUnistyles();
  const insets = useSafeAreaInsets();
  
  // Handle back button press with haptic feedback
  const handleBackPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {
      // Silently fail - haptics are enhancement, not requirement
    });
    onBackPress?.();
  };
  
  // Handle action button press with haptic feedback
  const handleActionPress = (action: ScreenHeaderAction) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {
      // Silently fail - haptics are enhancement, not requirement
    });
    action.onPress();
  };
  
  // Determine spacing based on variant
  const getVariantSpacing = () => {
    switch (variant) {
      case 'modal':
        return { paddingTop: theme.spacing.md, paddingBottom: theme.spacing.md };
      case 'tab':
        return { paddingTop: theme.spacing.sm, paddingBottom: theme.spacing.sm };
      case 'stack':
      default:
        return { paddingTop: theme.spacing.sm, paddingBottom: theme.spacing.sm };
    }
  };
  
  const variantSpacing = getVariantSpacing();
  
  return (
    <Box
      bg="surface"
      style={[
        styles.container,
        {
          paddingTop: insets.top + variantSpacing.paddingTop,
          paddingBottom: variantSpacing.paddingBottom,
          borderBottomWidth: variant === 'tab' ? 0 : 1,
          borderBottomColor: theme.colors.border,
        },
      ]}
      accessibilityRole="header"
    >
      <Box row align="center" px="md" style={styles.content}>
        {/* Left section: Back button or custom actions */}
        <Box style={styles.leftSection}>
          {showBackButton && onBackPress ? (
            <Pressable
              onPress={handleBackPress}
              style={styles.actionButton}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Icon name="chevron-back-outline" size="medium" color="textHeading" />
            </Pressable>
          ) : (
            leftActions.map((action, index) => (
              <Pressable
                key={index}
                onPress={() => handleActionPress(action)}
                style={styles.actionButton}
                accessibilityRole="button"
                accessibilityLabel={action.accessibilityLabel}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Icon name={action.icon} size="medium" color="textHeading" />
              </Pressable>
            ))
          )}
        </Box>
        
        {/* Center section: Title and subtitle */}
        <Box flex={1} style={styles.titleSection}>
          <Text
            variant="heading"
            color="textHeading"
            numberOfLines={1}
            style={styles.title}
          >
            {title}
          </Text>
          {subtitle && (
            <Text
              variant="caption"
              color="tertiary"
              numberOfLines={1}
              style={styles.subtitle}
            >
              {subtitle}
            </Text>
          )}
        </Box>
        
        {/* Right section: Custom actions */}
        <Box row style={styles.rightSection}>
          {rightActions.map((action, index) => (
            <Pressable
              key={index}
              onPress={() => handleActionPress(action)}
              style={[styles.actionButton, index > 0 && styles.actionButtonSpacing]}
              accessibilityRole="button"
              accessibilityLabel={action.accessibilityLabel}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Icon name={action.icon} size="medium" color="textHeading" />
            </Pressable>
          ))}
        </Box>
      </Box>
    </Box>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  content: {
    minHeight: 44, // Minimum touch target size
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 44, // Reserve space for back button
  },
  titleSection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    marginTop: 2,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 44, // Reserve space for actions
  },
  actionButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonSpacing: {
    marginLeft: 8,
  },
});
