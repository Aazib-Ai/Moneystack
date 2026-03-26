/**
 * useSlideAnimation Hook - Usage Examples
 * 
 * This file demonstrates various usage patterns for the useSlideAnimation hook.
 */

import React, { useState } from 'react';
import { Button, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSlideAnimation } from './useSlideAnimation';

/**
 * Example 1: Basic slide up animation (like BottomSheet)
 */
export function SlideUpExample() {
  const [visible, setVisible] = useState(false);
  const { animatedStyle, slideIn, slideOut } = useSlideAnimation({
    direction: 'up',
  });

  const handleToggle = () => {
    if (visible) {
      slideOut();
    } else {
      slideIn();
    }
    setVisible(!visible);
  };

  return (
    <View style={styles.container}>
      <Button title="Toggle Slide Up" onPress={handleToggle} />
      <Animated.View style={[styles.box, animatedStyle]}>
        {/* Content slides up from bottom */}
      </Animated.View>
    </View>
  );
}

/**
 * Example 2: Slide down from top (like Toast notification)
 */
export function SlideDownExample() {
  const [visible, setVisible] = useState(false);
  const { animatedStyle, slideIn, slideOut } = useSlideAnimation({
    direction: 'down',
    duration: 300,
  });

  const handleToggle = () => {
    if (visible) {
      slideOut();
    } else {
      slideIn();
    }
    setVisible(!visible);
  };

  return (
    <View style={styles.container}>
      <Button title="Toggle Slide Down" onPress={handleToggle} />
      <Animated.View style={[styles.box, animatedStyle]}>
        {/* Content slides down from top */}
      </Animated.View>
    </View>
  );
}

/**
 * Example 3: Slide left/right (like drawer navigation)
 */
export function SlideHorizontalExample() {
  const [visible, setVisible] = useState(false);
  const { animatedStyle, slideIn, slideOut } = useSlideAnimation({
    direction: 'left',
    distance: 400,
  });

  const handleToggle = () => {
    if (visible) {
      slideOut();
    } else {
      slideIn();
    }
    setVisible(!visible);
  };

  return (
    <View style={styles.container}>
      <Button title="Toggle Slide Left" onPress={handleToggle} />
      <Animated.View style={[styles.box, animatedStyle]}>
        {/* Content slides left from right */}
      </Animated.View>
    </View>
  );
}

/**
 * Example 4: Custom timing configuration
 */
export function CustomTimingExample() {
  const [visible, setVisible] = useState(false);
  const { animatedStyle, trigger } = useSlideAnimation({
    direction: 'up',
    duration: 500, // Slower animation
    distance: 250,
  });

  const handleToggle = () => {
    trigger(!visible);
    setVisible(!visible);
  };

  return (
    <View style={styles.container}>
      <Button title="Toggle (Slow)" onPress={handleToggle} />
      <Animated.View style={[styles.box, animatedStyle]}>
        {/* Content with custom timing */}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  box: {
    width: 200,
    height: 100,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    marginTop: 20,
  },
});
