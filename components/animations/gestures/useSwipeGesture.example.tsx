/**
 * useSwipeGesture Hook Examples
 * 
 * This file demonstrates various usage patterns for the useSwipeGesture hook.
 */

import { Box } from '@/components/ui/primitives/Box';
import { Text } from '@/components/ui/primitives/Text';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { SwipeDirection, useSwipeGesture } from './useSwipeGesture';

/**
 * Example 1: Basic Swipe Detection
 * 
 * Detects swipe in any direction and displays the direction.
 */
export function BasicSwipeExample() {
  const [lastSwipe, setLastSwipe] = useState<SwipeDirection | null>(null);

  const { gesture, animatedStyle } = useSwipeGesture({
    onSwipe: (direction) => {
      setLastSwipe(direction);
    },
  });

  return (
    <Box padding="lg">
      <GestureDetector gesture={gesture}>
        <Animated.View style={animatedStyle}>
          <Box
            backgroundColor="surface"
            padding="xl"
            borderRadius="card"
            alignItems="center"
            justifyContent="center"
            style={{ minHeight: 200 }}
          >
            <Text variant="heading">Swipe in any direction</Text>
            {lastSwipe && (
              <Text variant="body" color="tertiary" style={{ marginTop: 16 }}>
                Last swipe: {lastSwipe}
              </Text>
            )}
          </Box>
        </Animated.View>
      </GestureDetector>
    </Box>
  );
}

/**
 * Example 2: Swipe-to-Dismiss Card
 * 
 * Card that can be dismissed by swiping left or right.
 */
export function SwipeToDismissExample() {
  const [visible, setVisible] = useState(true);

  const { gesture, animatedStyle } = useSwipeGesture({
    onSwipe: (direction) => {
      if (direction === 'left' || direction === 'right') {
        setVisible(false);
      }
    },
    threshold: 100,
    enableHaptics: true,
    hapticStyle: Haptics.ImpactFeedbackStyle.Medium,
  });

  if (!visible) {
    return (
      <Box padding="lg" alignItems="center">
        <Text variant="body" color="tertiary">
          Card dismissed
        </Text>
      </Box>
    );
  }

  return (
    <Box padding="lg">
      <GestureDetector gesture={gesture}>
        <Animated.View style={animatedStyle}>
          <Box
            backgroundColor="surface"
            padding="lg"
            borderRadius="card"
            style={{ shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8 }}
          >
            <Text variant="subheading">Swipe left or right to dismiss</Text>
            <Text variant="body" color="tertiary" style={{ marginTop: 8 }}>
              This card will disappear when you swipe it horizontally.
            </Text>
          </Box>
        </Animated.View>
      </GestureDetector>
    </Box>
  );
}

/**
 * Example 3: Directional Navigation
 * 
 * Uses swipe gestures for navigation between screens or content.
 */
export function DirectionalNavigationExample() {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = 5;

  const { gesture, animatedStyle } = useSwipeGesture({
    onSwipe: (direction) => {
      if (direction === 'left' && currentPage < totalPages) {
        setCurrentPage((prev) => prev + 1);
      } else if (direction === 'right' && currentPage > 1) {
        setCurrentPage((prev) => prev - 1);
      }
    },
    threshold: 75,
    enableHaptics: true,
  });

  return (
    <Box padding="lg">
      <GestureDetector gesture={gesture}>
        <Animated.View style={animatedStyle}>
          <Box
            backgroundColor="surface"
            padding="xl"
            borderRadius="card"
            alignItems="center"
            justifyContent="center"
            style={{ minHeight: 300 }}
          >
            <Text variant="display" style={{ fontSize: 48 }}>
              {currentPage}
            </Text>
            <Text variant="body" color="tertiary" style={{ marginTop: 16 }}>
              Page {currentPage} of {totalPages}
            </Text>
            <Text variant="caption" color="tertiary" style={{ marginTop: 24 }}>
              Swipe left or right to navigate
            </Text>
          </Box>
        </Animated.View>
      </GestureDetector>
    </Box>
  );
}

/**
 * Example 4: Custom Threshold and Spring Configuration
 * 
 * Demonstrates custom threshold and spring-back animation configuration.
 */
export function CustomConfigExample() {
  const [swipeCount, setSwipeCount] = useState(0);

  const { gesture, animatedStyle } = useSwipeGesture({
    onSwipe: (direction) => {
      setSwipeCount((prev) => prev + 1);
    },
    threshold: 150, // Require longer swipe
    enableHaptics: true,
    hapticStyle: Haptics.ImpactFeedbackStyle.Heavy,
    springConfig: {
      damping: 15,
      stiffness: 200,
      mass: 1.0,
    },
  });

  return (
    <Box padding="lg">
      <GestureDetector gesture={gesture}>
        <Animated.View style={animatedStyle}>
          <Box
            backgroundColor="surface"
            padding="xl"
            borderRadius="card"
            alignItems="center"
            justifyContent="center"
            style={{ minHeight: 200 }}
          >
            <Text variant="heading">Custom Configuration</Text>
            <Text variant="body" color="tertiary" style={{ marginTop: 16 }}>
              Threshold: 150px
            </Text>
            <Text variant="body" color="tertiary">
              Heavy haptic feedback
            </Text>
            <Text variant="body" color="tertiary">
              Bouncy spring-back
            </Text>
            <Text variant="subheading" style={{ marginTop: 24 }}>
              Swipes: {swipeCount}
            </Text>
          </Box>
        </Animated.View>
      </GestureDetector>
    </Box>
  );
}

/**
 * Example 5: Swipe-to-Reveal Actions
 * 
 * Reveals action buttons when swiping in a specific direction.
 */
export function SwipeToRevealExample() {
  const [revealed, setRevealed] = useState(false);

  const { gesture, animatedStyle, translationX } = useSwipeGesture({
    onSwipe: (direction) => {
      if (direction === 'left') {
        setRevealed(true);
      } else if (direction === 'right') {
        setRevealed(false);
      }
    },
    threshold: 80,
    enableHaptics: true,
    enableAnimatedValues: true,
  });

  return (
    <Box padding="lg">
      <Box style={{ position: 'relative' }}>
        {revealed && (
          <Box
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              bottom: 0,
              width: 100,
              backgroundColor: '#ff4444',
              justifyContent: 'center',
              alignItems: 'center',
              borderRadius: 16,
            }}
          >
            <Text variant="body" style={{ color: '#fff' }}>
              Delete
            </Text>
          </Box>
        )}
        <GestureDetector gesture={gesture}>
          <Animated.View style={animatedStyle}>
            <Box
              backgroundColor="surface"
              padding="lg"
              borderRadius="card"
              style={{ shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4 }}
            >
              <Text variant="subheading">Swipe left to reveal actions</Text>
              <Text variant="body" color="tertiary" style={{ marginTop: 8 }}>
                Swipe right to hide them again.
              </Text>
            </Box>
          </Animated.View>
        </GestureDetector>
      </Box>
    </Box>
  );
}
