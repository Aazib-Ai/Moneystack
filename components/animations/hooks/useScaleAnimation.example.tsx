/**
 * Example usage of useScaleAnimation hook
 * 
 * This file demonstrates various ways to use the useScaleAnimation hook
 * in real components.
 */

import { Text } from '@/components/ui/Text';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { useScaleAnimation } from './useScaleAnimation';

/**
 * Example 1: Basic button with scale animation
 */
export function BasicScaleButton() {
  const { animatedStyle, scaleDown, scaleUp } = useScaleAnimation();

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPressIn={scaleDown}
        onPressOut={scaleUp}
        style={styles.button}
      >
        <Text>Press Me</Text>
      </Pressable>
    </Animated.View>
  );
}

/**
 * Example 2: Button with haptic feedback
 */
export function HapticScaleButton() {
  const { animatedStyle, scaleDown, scaleUp } = useScaleAnimation({
    enableHaptics: true,
    hapticStyle: Haptics.ImpactFeedbackStyle.Light,
  });

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPressIn={scaleDown}
        onPressOut={scaleUp}
        style={styles.button}
      >
        <Text>Press Me (with haptics)</Text>
      </Pressable>
    </Animated.View>
  );
}

/**
 * Example 3: Card with subtle scale animation
 */
export function ScaleCard() {
  const { animatedStyle, scaleDown, scaleUp } = useScaleAnimation({
    scaleValue: 0.98, // Subtle scale for cards
    enableHaptics: true,
  });

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPressIn={scaleDown}
        onPressOut={scaleUp}
        style={styles.card}
      >
        <Text>Card Content</Text>
      </Pressable>
    </Animated.View>
  );
}

/**
 * Example 4: Using timing animation instead of spring
 */
export function TimingScaleButton() {
  const { animatedStyle, scaleDown, scaleUp } = useScaleAnimation({
    animationType: 'timing',
    duration: 200,
  });

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPressIn={scaleDown}
        onPressOut={scaleUp}
        style={styles.button}
      >
        <Text>Timing Animation</Text>
      </Pressable>
    </Animated.View>
  );
}

/**
 * Example 5: Custom spring configuration
 */
export function CustomSpringButton() {
  const { animatedStyle, scaleDown, scaleUp } = useScaleAnimation({
    scaleValue: 0.9,
    springConfig: {
      damping: 10,
      stiffness: 300,
      mass: 0.5,
    },
    enableHaptics: true,
  });

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPressIn={scaleDown}
        onPressOut={scaleUp}
        style={styles.button}
      >
        <Text>Custom Spring</Text>
      </Pressable>
    </Animated.View>
  );
}

/**
 * Example 6: Using trigger function directly
 */
export function TriggerScaleButton() {
  const { animatedStyle, trigger } = useScaleAnimation({
    enableHaptics: true,
  });

  const handlePress = () => {
    trigger(true);
    setTimeout(() => trigger(false), 100);
  };

  return (
    <Animated.View style={animatedStyle}>
      <Pressable onPress={handlePress} style={styles.button}>
        <Text>Trigger Animation</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
});
