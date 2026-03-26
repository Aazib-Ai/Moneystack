/**
 * EmptyState Component
 * 
 * Zero-data scenario component with icon, title, description, and optional action.
 * 
 * Features:
 * - Center content vertically and horizontally
 * - Support optional action button with primary styling and press animation
 * - Use tertiary text color for icon and description
 * - Support custom icon (emoji or Ionicons) with xlarge size
 * - Use consistent spacing tokens from theme
 * 
 * Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7
 */

import React from 'react';
import { Box } from '../Box';
import { Text } from '../Text';
import { Icon } from '../display/Icon';
import { Button } from '../inputs/Button';

export interface EmptyStateProps {
  /**
   * Icon name (Ionicons or SF Symbol)
   * Mutually exclusive with emoji
   */
  icon?: string;
  
  /**
   * Emoji character for icon
   * Mutually exclusive with icon
   */
  emoji?: string;
  
  /**
   * Title text (heading variant)
   */
  title: string;
  
  /**
   * Description text (body variant, tertiary color)
   */
  description?: string;
  
  /**
   * Action button label
   */
  actionLabel?: string;
  
  /**
   * Action button press handler
   */
  onAction?: () => void;
  
  /**
   * Accessibility label for the action button
   */
  actionAccessibilityLabel?: string;
}

/**
 * EmptyState component for zero-data scenarios
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  emoji,
  title,
  description,
  actionLabel,
  onAction,
  actionAccessibilityLabel,
}) => {
  // Render icon or emoji
  const renderIcon = () => {
    if (emoji) {
      return (
        <Text variant="display" center>
          {emoji}
        </Text>
      );
    }
    
    if (icon) {
      return (
        <Icon
          name={icon}
          size="xlarge"
          color="tertiary"
        />
      );
    }
    
    return null;
  };
  
  return (
    <Box
      flex={1}
      center
      px="lg"
      py="xl"
    >
      <Box center gap="md">
        {/* Icon or emoji */}
        {renderIcon()}
        
        {/* Title */}
        <Text
          variant="heading"
          color="textHeading"
          center
        >
          {title}
        </Text>
        
        {/* Description */}
        {description && (
          <Text
            variant="body"
            color="tertiary"
            center
          >
            {description}
          </Text>
        )}
        
        {/* Action button */}
        {actionLabel && onAction && (
          <Box mt="md">
            <Button
              variant="primary"
              size="medium"
              onPress={onAction}
              accessibilityLabel={actionAccessibilityLabel || actionLabel}
            >
              {actionLabel}
            </Button>
          </Box>
        )}
      </Box>
    </Box>
  );
};
