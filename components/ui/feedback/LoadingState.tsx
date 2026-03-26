/**
 * LoadingState Component
 * 
 * Asynchronous operation feedback component with activity indicator.
 * 
 * Features:
 * - Use primary color from semantic tokens for activity indicator
 * - Support overlay variant with backdrop that prevents interaction
 * - Support inline variant for partial screen updates
 * - Support optional loading message text
 * - Support size variants (small, medium, large) for activity indicator
 * 
 * Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7
 */

import React from 'react';
import { ActivityIndicator, Modal, StyleSheet } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import { Box } from '../Box';
import { Text } from '../Text';

type LoadingVariant = 'overlay' | 'inline';
type LoadingSize = 'small' | 'medium' | 'large';

export interface LoadingStateProps {
  /**
   * Loading variant
   * - overlay: Full-screen with backdrop, prevents interaction
   * - inline: Inline display for partial updates
   * Default: 'inline'
   */
  variant?: LoadingVariant;
  
  /**
   * Activity indicator size
   * - small: Small spinner
   * - medium: Medium spinner (default)
   * - large: Large spinner
   */
  size?: LoadingSize;
  
  /**
   * Optional loading message text
   */
  message?: string;
}

/**
 * LoadingState component for asynchronous operation feedback
 */
export const LoadingState: React.FC<LoadingStateProps> = ({
  variant = 'inline',
  size = 'medium',
  message,
}) => {
  const { theme } = useUnistyles();
  
  // Map size to ActivityIndicator size
  const getActivityIndicatorSize = (): 'small' | 'large' => {
    // ActivityIndicator only supports 'small' and 'large'
    return size === 'small' ? 'small' : 'large';
  };
  
  // Render loading content
  const renderContent = () => (
    <Box center gap="md">
      <ActivityIndicator
        size={getActivityIndicatorSize()}
        color={theme.colors.primary}
        testID="loading-indicator"
      />
      
      {message && (
        <Text
          variant="body"
          color="textBody"
          center
        >
          {message}
        </Text>
      )}
    </Box>
  );
  
  // Overlay variant with backdrop
  if (variant === 'overlay') {
    return (
      <Modal
        transparent
        visible
        animationType="fade"
        statusBarTranslucent
        testID="loading-overlay"
      >
        <Box
          flex={1}
          center
          style={[
            styles.backdrop,
            { backgroundColor: 'rgba(0, 0, 0, 0.5)' },
          ]}
        >
          <Box
            p="xl"
            style={{
              backgroundColor: theme.colors.surface,
              borderRadius: theme.radii?.card || 16,
            }}
          >
            {renderContent()}
          </Box>
        </Box>
      </Modal>
    );
  }
  
  // Inline variant
  return (
    <Box center py="xl" testID="loading-inline">
      {renderContent()}
    </Box>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
});
