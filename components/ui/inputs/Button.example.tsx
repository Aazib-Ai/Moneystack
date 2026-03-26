/**
 * Button Component Examples
 * 
 * Demonstrates various Button configurations and use cases.
 */

import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { Box } from '../Box';
import { Text } from '../Text';
import { Button } from './Button';

export default function ButtonExample() {
  const [loading, setLoading] = useState(false);

  const handlePress = () => {
    console.log('Button pressed');
  };

  const handleLoadingPress = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  return (
    <ScrollView>
      <Box p="lg" gap="lg">
        {/* Variants */}
        <Box gap="md">
          <Text variant="heading" weight="semibold">Variants</Text>
          
          <Button
            variant="primary"
            onPress={handlePress}
            accessibilityLabel="Primary Button"
          >
            Primary Button
          </Button>
          
          <Button
            variant="secondary"
            onPress={handlePress}
            accessibilityLabel="Secondary Button"
          >
            Secondary Button
          </Button>
          
          <Button
            variant="tertiary"
            onPress={handlePress}
            accessibilityLabel="Tertiary Button"
          >
            Tertiary Button
          </Button>
          
          <Button
            variant="danger"
            onPress={handlePress}
            accessibilityLabel="Danger Button"
          >
            Danger Button
          </Button>
        </Box>

        {/* Sizes */}
        <Box gap="md">
          <Text variant="heading" weight="semibold">Sizes</Text>
          
          <Button
            variant="primary"
            size="small"
            onPress={handlePress}
            accessibilityLabel="Small Button"
          >
            Small Button
          </Button>
          
          <Button
            variant="primary"
            size="medium"
            onPress={handlePress}
            accessibilityLabel="Medium Button"
          >
            Medium Button
          </Button>
          
          <Button
            variant="primary"
            size="large"
            onPress={handlePress}
            accessibilityLabel="Large Button"
          >
            Large Button
          </Button>
        </Box>

        {/* States */}
        <Box gap="md">
          <Text variant="heading" weight="semibold">States</Text>
          
          <Button
            variant="primary"
            onPress={handlePress}
            disabled
            accessibilityLabel="Disabled Button"
          >
            Disabled Button
          </Button>
          
          <Button
            variant="primary"
            onPress={handleLoadingPress}
            loading={loading}
            accessibilityLabel="Loading Button"
          >
            Loading Button
          </Button>
        </Box>

        {/* With Icons */}
        <Box gap="md">
          <Text variant="heading" weight="semibold">With Icons</Text>
          
          <Button
            variant="primary"
            onPress={handlePress}
            icon="home"
            iconPosition="left"
            accessibilityLabel="Button with Left Icon"
          >
            Left Icon
          </Button>
          
          <Button
            variant="primary"
            onPress={handlePress}
            icon="arrow-forward"
            iconPosition="right"
            accessibilityLabel="Button with Right Icon"
          >
            Right Icon
          </Button>
          
          <Button
            variant="primary"
            onPress={handlePress}
            icon="add"
            accessibilityLabel="Icon Only Button"
          />
        </Box>

        {/* Full Width */}
        <Box gap="md">
          <Text variant="heading" weight="semibold">Full Width</Text>
          
          <Button
            variant="primary"
            onPress={handlePress}
            fullWidth
            accessibilityLabel="Full Width Button"
          >
            Full Width Button
          </Button>
        </Box>

        {/* Combined Examples */}
        <Box gap="md">
          <Text variant="heading" weight="semibold">Combined</Text>
          
          <Button
            variant="secondary"
            size="large"
            onPress={handlePress}
            icon="settings"
            iconPosition="left"
            fullWidth
            accessibilityLabel="Large Secondary Button with Icon"
          >
            Settings
          </Button>
          
          <Button
            variant="danger"
            size="small"
            onPress={handlePress}
            icon="trash"
            iconPosition="left"
            accessibilityLabel="Delete Button"
          >
            Delete
          </Button>
        </Box>
      </Box>
    </ScrollView>
  );
}
