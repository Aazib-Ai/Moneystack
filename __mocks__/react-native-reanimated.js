const React = require('react');
const ReactNative = require('react-native');

const Reanimated = {
  default: {
    View: ReactNative.View,
    Text: ReactNative.Text,
    ScrollView: ReactNative.ScrollView,
    Image: ReactNative.Image,
  },
  View: ReactNative.View,
  Text: ReactNative.Text,
  ScrollView: ReactNative.ScrollView,
  Image: ReactNative.Image,
  useSharedValue: (initialValue) => ({ value: initialValue }),
  useAnimatedStyle: (callback) => callback(),
  withTiming: (value, config) => value,
  withSpring: (value, config) => value,
  withDelay: (delay, animation) => animation,
  withSequence: (...animations) => animations[animations.length - 1],
  withRepeat: (animation, numberOfReps) => animation,
  Easing: {
    linear: (t) => t,
    ease: (t) => t,
    quad: (t) => t * t,
    cubic: (t) => t * t * t,
    bezier: () => (t) => t,
    in: (easing) => easing,
    out: (easing) => easing,
    inOut: (easing) => easing,
  },
  runOnJS: (fn) => fn,
  runOnUI: (fn) => fn,
};

module.exports = Reanimated;
