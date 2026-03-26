/**
 * Example usage of useSpringAnimation hook
 * 
 * This file demonstrates various use cases for the useSpringAnimation hook.
 */

import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { ANIMATION_CONFIGS } from '../constants';
import { useSpringAnimation } from './useSpringAnimation';

/**
 * Example 1: Basic opacity animation
 */
export function OpacityAnimationExample() {
  const { animatedStyle, trigger } = useSpringAnimation({
    property: 'opacity',
    initialValue: 1,
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.box, animatedStyle]}>
        <Text>Animated Box</Text>
      </Animated.View>
      <Pressable onPress={() => trigger(0)} style={styles.button}>
        <Text>Fade Out</Text>
      </Pressable>
      <Pressable onPress={() => trigger(1)} style={styles.button}>
        <Text>Fade In</Text>
      </Pressable>
    </View>
  );
}

/**
 * Example 2: Scale animation for button press
 */
export function ScaleAnimationExample() {
  const { animatedStyle, trigger } = useSpringAnimation({
    property: 'scale',
    initialValue: 1,
    springConfig: ANIMATION_CONFIGS.press,
  });

  return (
    <View style={styles.container}>
      <Pressable
        onPressIn={() => trigger(0.95)}
        onPressOut={() => trigger(1)}
      >
        <Animated.View style={[styles.button, animatedStyle]}>
          <Text>Press Me</Text>
        </Animated.View>
      </Pressable>
    </View>
  );
}

/**
 * Example 3: Slide animation with translateY
 */
export function SlideAnimationExample() {
  const { animatedStyle, trigger } = useSpringAnimation({
    property: 'translateY',
    initialValue: 0,
    springConfig: ANIMATION_CONFIGS.spring.gentle,
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.box, animatedStyle]}>
        <Text>Sliding Box</Text>
      </Animated.View>
      <Pressable onPress={() => trigger(100)} style={styles.button}>
        <Text>Slide Down</Text>
      </Pressable>
      <Pressable onPress={() => trigger(0)} style={styles.button}>
        <Text>Slide Up</Text>
      </Pressable>
    </View>
  );
}

/**
 * Example 4: Horizontal slide with translateX
 */
export function HorizontalSlideExample() {
  const { animatedStyle, trigger } = useSpringAnimation({
    property: 'translateX',
    initialValue: 0,
    damping: 20,
    stiffness: 150,
    mass: 0.8,
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.box, animatedStyle]}>
        <Text>Sliding Box</Text>
      </Animated.View>
      <Pressable onPress={() => trigger(-100)} style={styles.button}>
        <Text>Slide Left</Text>
      </Pressable>
      <Pressable onPress={() => trigger(100)} style={styles.button}>
        <Text>Slide Right</Text>
      </Pressable>
      <Pressable onPress={() => trigger(0)} style={styles.button}>
        <Text>Center</Text>
      </Pressable>
    </View>
  );
}

/**
 * Example 5: Rotation animation
 */
export function RotateAnimationExample() {
  const { animatedStyle, trigger } = useSpringAnimation({
    property: 'rotate',
    initialValue: 0,
    springConfig: ANIMATION_CONFIGS.spring.bouncy,
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.box, animatedStyle]}>
        <Text>🔄</Text>
      </Animated.View>
      <Pressable onPress={() => trigger(180)} style={styles.button}>
        <Text>Rotate 180°</Text>
      </Pressable>
      <Pressable onPress={() => trigger(360)} style={styles.button}>
        <Text>Rotate 360°</Text>
      </Pressable>
      <Pressable onPress={() => trigger(0)} style={styles.button}>
        <Text>Reset</Text>
      </Pressable>
    </View>
  );
}

/**
 * Example 6: Custom spring parameters
 */
export function CustomSpringExample() {
  const { animatedStyle, trigger } = useSpringAnimation({
    property: 'scale',
    initialValue: 1,
    damping: 10,
    stiffness: 200,
    mass: 1.0,
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.box, animatedStyle]}>
        <Text>Bouncy Box</Text>
      </Animated.View>
      <Pressable onPress={() => trigger(1.2)} style={styles.button}>
        <Text>Scale Up</Text>
      </Pressable>
      <Pressable onPress={() => trigger(1)} style={styles.button}>
        <Text>Reset</Text>
      </Pressable>
    </View>
  );
}

/**
 * Example 7: Using preset spring configurations
 */
export function PresetSpringExample() {
  const gentle = useSpringAnimation({
    property: 'translateY',
    initialValue: 0,
    springConfig: ANIMATION_CONFIGS.spring.gentle,
  });

  const snappy = useSpringAnimation({
    property: 'translateY',
    initialValue: 0,
    springConfig: ANIMATION_CONFIGS.spring.snappy,
  });

  const bouncy = useSpringAnimation({
    property: 'translateY',
    initialValue: 0,
    springConfig: ANIMATION_CONFIGS.spring.bouncy,
  });

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Animated.View style={[styles.smallBox, gentle.animatedStyle]}>
          <Text>Gentle</Text>
        </Animated.View>
        <Animated.View style={[styles.smallBox, snappy.animatedStyle]}>
          <Text>Snappy</Text>
        </Animated.View>
        <Animated.View style={[styles.smallBox, bouncy.animatedStyle]}>
          <Text>Bouncy</Text>
        </Animated.View>
      </View>
      <Pressable
        onPress={() => {
          gentle.trigger(50);
          snappy.trigger(50);
          bouncy.trigger(50);
        }}
        style={styles.button}
      >
        <Text>Animate All</Text>
      </Pressable>
      <Pressable
        onPress={() => {
          gentle.trigger(0);
          snappy.trigger(0);
          bouncy.trigger(0);
        }}
        style={styles.button}
      >
        <Text>Reset All</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  box: {
    width: 100,
    height: 100,
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  smallBox: {
    width: 80,
    height: 80,
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 10,
  },
  button: {
    backgroundColor: '#10b981',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 20,
  },
});
