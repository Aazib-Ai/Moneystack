/**
 * Avatar Component
 * 
 * User representation component with image, initials, or emoji fallback.
 * 
 * Features:
 * - Size variants (small: 32, medium: 48, large: 64, xlarge: 96)
 * - Image display with circular mask (borderRadius: 50%)
 * - Initials fallback with background color
 * - Emoji fallback
 * - Status indicator dot overlay
 * - Pressable variant with scale animation
 * 
 * Requirements: 18.1, 18.2, 18.3, 18.4, 18.5, 18.6, 18.7
 */

import { useScaleAnimation } from '@/components/animations/hooks/useScaleAnimation';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useUnistyles } from 'react-native-unistyles';
import { Text } from '../Text';

type AvatarSize = 'small' | 'medium' | 'large' | 'xlarge';
type ColorToken = 
  | 'primary' 
  | 'secondary' 
  | 'tertiary' 
  | 'surface' 
  | 'error' 
  | 'success' 
  | 'expense' 
  | 'income' 
  | 'loanAccent' 
  | 'assetAccent' 
  | 'goalAccent';

export interface AvatarProps {
  /**
   * Size variant
   * - small: 32px
   * - medium: 48px (default)
   * - large: 64px
   * - xlarge: 96px
   */
  size?: AvatarSize;
  
  /**
   * Image URI to display
   * Takes priority over emoji and initials
   */
  imageUri?: string;
  
  /**
   * Initials to display as fallback
   * Used when imageUri is not provided
   */
  initials?: string;
  
  /**
   * Emoji to display as fallback
   * Takes priority over initials, but not over imageUri
   */
  emoji?: string;
  
  /**
   * Background color as semantic token name
   * Used for initials and emoji backgrounds
   * Defaults to 'primary'
   */
  backgroundColor?: ColorToken;
  
  /**
   * Show status indicator dot overlay
   */
  showStatus?: boolean;
  
  /**
   * Status indicator color as semantic token name
   * Defaults to 'success'
   */
  statusColor?: ColorToken;
  
  /**
   * Make avatar pressable with scale animation
   */
  pressable?: boolean;
  
  /**
   * Callback when avatar is pressed
   * Only applies when pressable is true
   */
  onPress?: () => void;
  
  /**
   * Accessibility label for screen readers
   */
  accessibilityLabel?: string;
}

/**
 * Size specifications
 */
const SIZE_CONFIG = {
  small: {
    size: 32,
    fontSize: 14,
    statusSize: 10,
  },
  medium: {
    size: 48,
    fontSize: 18,
    statusSize: 12,
  },
  large: {
    size: 64,
    fontSize: 24,
    statusSize: 16,
  },
  xlarge: {
    size: 96,
    fontSize: 36,
    statusSize: 20,
  },
};

/**
 * Avatar component for user representation
 */
export const Avatar: React.FC<AvatarProps> = ({
  size = 'medium',
  imageUri,
  initials,
  emoji,
  backgroundColor = 'primary',
  showStatus = false,
  statusColor = 'success',
  pressable = false,
  onPress,
  accessibilityLabel,
}) => {
  const { theme } = useUnistyles();
  const { animatedStyle, scaleDown, scaleUp } = useScaleAnimation({
    scaleValue: 0.95,
    animationType: 'spring',
  });
  
  const sizeConfig = SIZE_CONFIG[size];
  const resolvedBackgroundColor = theme.colors[backgroundColor];
  const resolvedStatusColor = theme.colors[statusColor];
  
  // Handle press
  const handlePressIn = () => {
    if (pressable) scaleDown();
  };
  
  const handlePressOut = () => {
    if (pressable) scaleUp();
  };
  
  const handlePress = async () => {
    if (pressable && onPress) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };
  
  // Render avatar content
  const renderContent = () => {
    // Priority 1: Image
    if (imageUri) {
      return (
        <Image
          source={{ uri: imageUri }}
          style={[
            styles.image,
            {
              width: sizeConfig.size,
              height: sizeConfig.size,
              borderRadius: sizeConfig.size * 0.5, // 50% for circular
            },
          ]}
          accessibilityLabel={accessibilityLabel || 'User avatar'}
        />
      );
    }
    
    // Priority 2: Emoji
    if (emoji) {
      return (
        <View
          style={[
            styles.fallback,
            {
              width: sizeConfig.size,
              height: sizeConfig.size,
              borderRadius: sizeConfig.size * 0.5, // 50% for circular
              backgroundColor: resolvedBackgroundColor,
            },
          ]}
        >
          <Text
            style={{
              fontSize: sizeConfig.fontSize,
            }}
          >
            {emoji}
          </Text>
        </View>
      );
    }
    
    // Priority 3: Initials
    if (initials) {
      return (
        <View
          style={[
            styles.fallback,
            {
              width: sizeConfig.size,
              height: sizeConfig.size,
              borderRadius: sizeConfig.size * 0.5, // 50% for circular
              backgroundColor: resolvedBackgroundColor,
            },
          ]}
        >
          <Text
            variant="body"
            color="inverseText"
            weight="semibold"
            style={{
              fontSize: sizeConfig.fontSize,
            }}
          >
            {initials.toUpperCase().slice(0, 2)}
          </Text>
        </View>
      );
    }
    
    // Default: Empty avatar with background
    return (
      <View
        style={[
          styles.fallback,
          {
            width: sizeConfig.size,
            height: sizeConfig.size,
            borderRadius: sizeConfig.size * 0.5, // 50% for circular
            backgroundColor: resolvedBackgroundColor,
          },
        ]}
      />
    );
  };
  
  // Render status indicator
  const renderStatus = () => {
    if (!showStatus) return null;
    
    return (
      <View
        style={[
          styles.statusIndicator,
          {
            width: sizeConfig.statusSize,
            height: sizeConfig.statusSize,
            borderRadius: sizeConfig.statusSize * 0.5,
            backgroundColor: resolvedStatusColor,
            borderWidth: 2,
            borderColor: theme.colors.surface,
          },
        ]}
      />
    );
  };
  
  // Wrap content in Animated.View for scale only, avoiding style type conflict
  const content = (
    <Animated.View style={animatedStyle as any}>
      <View style={styles.container}>
        {renderContent()}
        {renderStatus()}
      </View>
    </Animated.View>
  );
  
  // Wrap in Pressable if pressable
  if (pressable) {
    return (
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || 'Avatar button'}
      >
        {content}
      </Pressable>
    );
  }
  
  return content;
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  image: {
    // Image styles applied inline
  },
  fallback: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusIndicator: {
    position: 'absolute',
    bottom: 0,
    right: 0,
  },
});
