/**
 * useFadeAnimation Hook Examples
 * 
 * This file demonstrates various usage patterns for the useFadeAnimation hook.
 * These examples show how to use the hook in real-world scenarios.
 */

import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { ANIMATION_CONFIGS } from '../constants';
import { useFadeAnimation } from './useFadeAnimation';

// Example 1: Basic Fade In/Out
export function BasicFadeExample() {
  const [isVisible, setIsVisible] = useState(false);
  const { animatedStyle, fadeIn, fadeOut } = useFadeAnimation();

  useEffect(() => {
    if (isVisible) {
      fadeIn();
    } else {
      fadeOut();
    }
  }, [isVisible, fadeIn, fadeOut]);

  return (
    <View style={styles.container}>
      <Pressable onPress={() => setIsVisible(!isVisible)}>
        <View style={styles.button}>
          <Text>{isVisible ? 'Hide' : 'Show'}</Text>
        </View>
      </Pressable>
      
      <Animated.View style={[styles.box, animatedStyle]}>
        <Text>Fading Content</Text>
      </Animated.View>
    </View>
  );
}

// Example 2: Toast Notification with Fast Fade
export function ToastExample() {
  const [showToast, setShowToast] = useState(false);
  const { animatedStyle, fadeIn, fadeOut } = useFadeAnimation({
    duration: 200, // Fast fade for toast
  });

  useEffect(() => {
    if (showToast) {
      fadeIn();
      // Auto-dismiss after 3 seconds
      const timer = setTimeout(() => {
        fadeOut();
        setTimeout(() => setShowToast(false), 200);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showToast, fadeIn, fadeOut]);

  return (
    <View style={styles.container}>
      <Pressable onPress={() => setShowToast(true)}>
        <View style={styles.button}>
          <Text>Show Toast</Text>
        </View>
      </Pressable>
      
      {showToast && (
        <Animated.View style={[styles.toast, animatedStyle]}>
          <Text>Toast Message</Text>
        </Animated.View>
      )}
    </View>
  );
}

// Example 3: Modal Backdrop with Slow Fade
export function ModalBackdropExample() {
  const [isOpen, setIsOpen] = useState(false);
  const { animatedStyle, fadeIn, fadeOut } = useFadeAnimation({
    timingConfig: ANIMATION_CONFIGS.timing.slow, // 400ms for emphasis
  });

  useEffect(() => {
    if (isOpen) {
      fadeIn();
    } else {
      fadeOut();
    }
  }, [isOpen, fadeIn, fadeOut]);

  return (
    <View style={styles.container}>
      <Pressable onPress={() => setIsOpen(!isOpen)}>
        <View style={styles.button}>
          <Text>{isOpen ? 'Close Modal' : 'Open Modal'}</Text>
        </View>
      </Pressable>
      
      {isOpen && (
        <>
          <Animated.View 
            style={[styles.backdrop, animatedStyle]}
          >
            <Pressable 
              style={StyleSheet.absoluteFill} 
              onPress={() => setIsOpen(false)}
            />
          </Animated.View>
          
          <View style={styles.modal}>
            <Text>Modal Content</Text>
          </View>
        </>
      )}
    </View>
  );
}

// Example 4: Using Trigger Function Directly
export function TriggerExample() {
  const { animatedStyle, trigger } = useFadeAnimation();

  return (
    <View style={styles.container}>
      <View style={styles.buttonRow}>
        <Pressable onPress={() => trigger('FadeIn')}>
          <View style={styles.button}>
            <Text>Fade In</Text>
          </View>
        </Pressable>
        
        <Pressable onPress={() => trigger('FadeOut')}>
          <View style={styles.button}>
            <Text>Fade Out</Text>
          </View>
        </Pressable>
      </View>
      
      <Animated.View style={[styles.box, animatedStyle]}>
        <Text>Controlled Fade</Text>
      </Animated.View>
    </View>
  );
}

// Example 5: Custom Initial Opacity
export function CustomInitialOpacityExample() {
  const [isHighlighted, setIsHighlighted] = useState(false);
  const { animatedStyle, fadeIn, fadeOut } = useFadeAnimation({
    initialOpacity: 0.5, // Start at 50% opacity
  });

  useEffect(() => {
    if (isHighlighted) {
      fadeIn(); // Fade to 100%
    } else {
      fadeOut(); // Fade to 0%
    }
  }, [isHighlighted, fadeIn, fadeOut]);

  return (
    <View style={styles.container}>
      <Pressable onPress={() => setIsHighlighted(!isHighlighted)}>
        <View style={styles.button}>
          <Text>{isHighlighted ? 'Unhighlight' : 'Highlight'}</Text>
        </View>
      </Pressable>
      
      <Animated.View style={[styles.box, animatedStyle]}>
        <Text>Semi-transparent Content</Text>
      </Animated.View>
    </View>
  );
}

// Example 6: Multiple Overlays with Different Timings
export function MultipleOverlaysExample() {
  const [showOverlay1, setShowOverlay1] = useState(false);
  const [showOverlay2, setShowOverlay2] = useState(false);
  
  const overlay1 = useFadeAnimation({ duration: 150 });
  const overlay2 = useFadeAnimation({ duration: 300 });

  useEffect(() => {
    if (showOverlay1) {
      overlay1.fadeIn();
    } else {
      overlay1.fadeOut();
    }
  }, [showOverlay1]);

  useEffect(() => {
    if (showOverlay2) {
      overlay2.fadeIn();
    } else {
      overlay2.fadeOut();
    }
  }, [showOverlay2]);

  return (
    <View style={styles.container}>
      <Pressable onPress={() => setShowOverlay1(!showOverlay1)}>
        <View style={styles.button}>
          <Text>Toggle Fast Overlay</Text>
        </View>
      </Pressable>
      
      <Pressable onPress={() => setShowOverlay2(!showOverlay2)}>
        <View style={styles.button}>
          <Text>Toggle Slow Overlay</Text>
        </View>
      </Pressable>
      
      {showOverlay1 && (
        <Animated.View style={[styles.overlay1, overlay1.animatedStyle]}>
          <Text>Fast Fade (150ms)</Text>
        </Animated.View>
      )}
      
      {showOverlay2 && (
        <Animated.View style={[styles.overlay2, overlay2.animatedStyle]}>
          <Text>Slow Fade (300ms)</Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginVertical: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  box: {
    width: 200,
    height: 200,
    backgroundColor: '#34C759',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    marginTop: 20,
  },
  toast: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    backgroundColor: '#1C1C1E',
    padding: 16,
    borderRadius: 12,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modal: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -150 }, { translateY: -100 }],
    width: 300,
    height: 200,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlay1: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
    height: 100,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  overlay2: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
    height: 100,
    backgroundColor: '#5856D6',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
});
