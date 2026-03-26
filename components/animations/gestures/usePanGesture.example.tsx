/**
 * usePanGesture Hook Examples
 * 
 * This file demonstrates various usage patterns for the usePanGesture hook.
 * These examples show how to create draggable components with haptic feedback.
 */

import { Text } from '@/components/ui/primitives/Text';
import { StyleSheet, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { usePanGesture } from './usePanGesture';

/**
 * Example 1: Basic Draggable Component
 * 
 * Simple draggable box that springs back to origin when released.
 */
export function BasicDraggableExample() {
  const { gesture, animatedStyle } = usePanGesture({
    onPanComplete: (x, y) => {
      console.log('Dragged to:', x, y);
    },
  });

  return (
    <View style={styles.container}>
      <Text variant="subheading">Basic Draggable</Text>
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.draggableBox, animatedStyle]}>
          <Text variant="body" color="inverseText">
            Drag me!
          </Text>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

/**
 * Example 2: Draggable with Custom Threshold
 * 
 * Requires minimum drag distance before considering gesture active.
 */
export function ThresholdDraggableExample() {
  const { gesture, animatedStyle } = usePanGesture({
    threshold: 30,
    onPanComplete: (x, y) => {
      console.log('Dragged beyond threshold:', x, y);
    },
  });

  return (
    <View style={styles.container}>
      <Text variant="subheading">Threshold Draggable (30px)</Text>
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.draggableBox, animatedStyle]}>
          <Text variant="body" color="inverseText">
            Drag 30px to activate
          </Text>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

/**
 * Example 3: Draggable Without Spring-Back
 * 
 * Component stays at dragged position instead of returning to origin.
 */
export function PersistentDraggableExample() {
  const { gesture, animatedStyle } = usePanGesture({
    springBackOnEnd: false,
    onPanComplete: (x, y) => {
      console.log('Final position:', x, y);
    },
  });

  return (
    <View style={styles.container}>
      <Text variant="subheading">Persistent Position</Text>
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.draggableBox, animatedStyle]}>
          <Text variant="body" color="inverseText">
            Stays where dragged
          </Text>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

/**
 * Example 4: Draggable with Live Updates
 * 
 * Shows real-time position updates during drag.
 */
export function LiveUpdateDraggableExample() {
  const { gesture, animatedStyle, translationX, translationY } = usePanGesture({
    onPanUpdate: (x, y) => {
      console.log('Current position:', x, y);
    },
    onPanComplete: (x, y) => {
      console.log('Final position:', x, y);
    },
  });

  return (
    <View style={styles.container}>
      <Text variant="subheading">Live Position Updates</Text>
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.draggableBox, animatedStyle]}>
          <Text variant="body" color="inverseText">
            Check console for updates
          </Text>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

/**
 * Example 5: Velocity-Based Draggable
 * 
 * Requires minimum velocity to complete gesture.
 */
export function VelocityDraggableExample() {
  const { gesture, animatedStyle } = usePanGesture({
    minVelocity: 500,
    onPanComplete: (x, y) => {
      console.log('Fast drag completed:', x, y);
    },
  });

  return (
    <View style={styles.container}>
      <Text variant="subheading">Velocity-Based (500px/s)</Text>
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.draggableBox, animatedStyle]}>
          <Text variant="body" color="inverseText">
            Drag fast to activate
          </Text>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

/**
 * Example 6: Custom Haptic Feedback
 * 
 * Uses medium haptic feedback on gesture completion.
 */
export function CustomHapticDraggableExample() {
  const { gesture, animatedStyle } = usePanGesture({
    enableHaptics: true,
    hapticStyle: 'medium' as any, // Medium impact
    onPanComplete: (x, y) => {
      console.log('Dragged with medium haptic:', x, y);
    },
  });

  return (
    <View style={styles.container}>
      <Text variant="subheading">Custom Haptic Feedback</Text>
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.draggableBox, animatedStyle]}>
          <Text variant="body" color="inverseText">
            Feel the medium haptic
          </Text>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

/**
 * Example 7: Horizontal-Only Draggable
 * 
 * Custom implementation that restricts dragging to horizontal axis.
 */
export function HorizontalDraggableExample() {
  const { gesture, translationX } = usePanGesture({
    enableAnimatedValues: true,
    onPanComplete: (x, y) => {
      console.log('Horizontal drag:', x);
    },
  });

  const animatedStyle = Animated.useAnimatedStyle(() => ({
    transform: [{ translateX: translationX.value }],
  }));

  return (
    <View style={styles.container}>
      <Text variant="subheading">Horizontal Only</Text>
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.draggableBox, animatedStyle]}>
          <Text variant="body" color="inverseText">
            Drag left/right only
          </Text>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

/**
 * Example 8: Drag-to-Reorder List Item
 * 
 * Simulates a draggable list item with visual feedback.
 */
export function DragToReorderExample() {
  const { gesture, animatedStyle, isActive } = usePanGesture({
    threshold: 15,
    onPanComplete: (x, y) => {
      console.log('Reorder position:', y);
    },
  });

  const scaleStyle = Animated.useAnimatedStyle(() => ({
    transform: [
      { scale: isActive.value ? 1.05 : 1 },
    ],
    opacity: isActive.value ? 0.9 : 1,
  }));

  return (
    <View style={styles.container}>
      <Text variant="subheading">Drag to Reorder</Text>
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.listItem, animatedStyle, scaleStyle]}>
          <Text variant="body">List Item - Hold and drag</Text>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  draggableBox: {
    width: 120,
    height: 120,
    backgroundColor: '#007AFF',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  listItem: {
    padding: 16,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
});
