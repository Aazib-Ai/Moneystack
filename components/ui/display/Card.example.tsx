/**
 * Card Component Examples
 * 
 * Demonstrates usage of the Card component with different variants and configurations.
 */

import React from 'react';
import { View } from 'react-native';
import { Text } from '../Text';
import { Card } from './Card';

export const CardExamples = () => {
  return (
    <View style={{ padding: 16, gap: 16 }}>
      {/* Flat variant */}
      <Card variant="flat">
        <Text variant="heading">Flat Card</Text>
        <Text variant="body">No shadow, border only</Text>
      </Card>

      {/* Raised variant (default) */}
      <Card variant="raised">
        <Text variant="heading">Raised Card</Text>
        <Text variant="body">Subtle shadow elevation</Text>
      </Card>

      {/* Elevated variant */}
      <Card variant="elevated">
        <Text variant="heading">Elevated Card</Text>
        <Text variant="body">Prominent shadow elevation</Text>
      </Card>

      {/* Pressable card */}
      <Card 
        variant="raised" 
        pressable 
        onPress={() => console.log('Card pressed')}
      >
        <Text variant="heading">Pressable Card</Text>
        <Text variant="body">Tap me! Scales to 0.98 with haptic feedback</Text>
      </Card>

      {/* Card with header and footer */}
      <Card
        variant="raised"
        header={<Text variant="subheading">Card Header</Text>}
        footer={<Text variant="caption">Card Footer</Text>}
      >
        <Text variant="body">Card body content goes here</Text>
      </Card>

      {/* Card with custom padding */}
      <Card variant="raised" p="lg">
        <Text variant="heading">Large Padding</Text>
        <Text variant="body">This card uses lg padding token (24px)</Text>
      </Card>
    </View>
  );
};
