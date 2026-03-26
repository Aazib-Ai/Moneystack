import '@testing-library/jest-native/extend-expect';

// Set up global Platform mock
global.Platform = {
  OS: 'ios',
  Version: 14,
  select: jest.fn((obj) => obj.ios || obj.default),
  constants: {},
  isTesting: true,
  isTV: false,
};

jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const ReactNative = require('react-native');

  const useSafeAreaInsetsMock = jest.fn(() => ({
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  }));

  const SafeAreaProvider = (props: any) =>
    React.createElement(ReactNative.View, null, props.children);

  const SafeAreaView = (props: any) =>
    React.createElement(ReactNative.View, props, props.children);

  return {
    useSafeAreaInsets: () => useSafeAreaInsetsMock(),
    SafeAreaProvider,
    SafeAreaView,
  };
});

jest.mock('@shopify/flash-list', () => {
  const React = require('react');
  const ReactNative = require('react-native');

  const FlashList = ({
    data,
    renderItem,
    ListEmptyComponent,
    ListFooterComponent,
  }: any) => {
    const children: any[] = [];

    if (Array.isArray(data) && data.length && typeof renderItem === 'function') {
      data.forEach((item, index) => {
        children.push(renderItem({ item, index }));
      });
    } else if (ListEmptyComponent) {
      children.push(React.createElement(ListEmptyComponent, null));
    }

    if (ListFooterComponent) {
      children.push(React.createElement(ListFooterComponent, null));
    }

    return React.createElement(ReactNative.View, null, children);
  };

  return { FlashList };
});

jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const ReactNative = require('react-native');

  const Icon = (props: any) =>
    React.createElement(
      ReactNative.Text,
      { ...props, testID: props.testID || `icon-${props.name || 'ion'}` },
      props.name || 'ion',
    );

  return { Ionicons: Icon };
});

jest.mock('react-native-unistyles', () => {
  const lightTheme = {
    colors: {
      background: '#FFFFFF',
      surface: '#F5F5F5',
      primary: '#007AFF',
      secondary: '#5856D6',
      tertiary: '#8E8E93',
      error: '#FF3B30',
      errorSurface: '#FFE5E5',
      inverseText: '#FFFFFF',
      border: '#C6C6C8',
      textHeading: '#000000',
      textBody: '#3C3C43',
      activeTab: '#007AFF',
      textOnActiveTab: '#FFFFFF',
      textOnPrimary: '#FFFFFF',
      expense: '#FF3B30',
      income: '#34C759',
      success: '#34C759',
      loanAccent: '#FF9500',
      assetAccent: '#5856D6',
      goalAccent: '#30B0C7',
    },
    spacing: {
      xs: 4,
      sm: 8,
      md: 16,
      lg: 24,
      xl: 32,
      xxl: 40,
    },
    radii: {
      small: 8,
      input: 12,
      card: 16,
      button: 999,
    },
    typography: {
      fontFamily: {
        regular: 'SpaceGrotesk_400Regular',
        medium: 'SpaceGrotesk_500Medium',
        semibold: 'SpaceGrotesk_600SemiBold',
        bold: 'SpaceGrotesk_700Bold',
      },
      fontSize: {
        caption: 12,
        body: 14,
        subheading: 16,
        heading: 20,
        title: 28,
        display: 36,
      },
    },
  };

  return {
    useUnistyles: () => ({
      theme: lightTheme,
      breakpoint: 'md',
    }),
    UnistylesRuntime: {
      themeName: 'light',
      setTheme: jest.fn(),
    },
    StyleSheet: {
      create: (styles: any) => styles,
    },
  };
});

jest.mock('expo-symbols', () => {
  const React = require('react');
  const ReactNative = require('react-native');

  const SymbolView = (props: any) =>
    React.createElement(
      ReactNative.Text,
      { ...props, testID: props.testID || `symbol-${props.name || 'symbol'}` },
      props.name || 'symbol',
    );

  return {
    SymbolView,
    SymbolWeight: {
      regular: 'regular',
      medium: 'medium',
      semibold: 'semibold',
      bold: 'bold',
    },
  };
});

jest.mock('react-native-reanimated', () => {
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
    useSharedValue: (initialValue: any) => ({ value: initialValue }),
    useAnimatedStyle: (callback: () => any) => callback(),
    withTiming: (value: any, config?: any) => value,
    withSpring: (value: any, config?: any) => value,
    withDelay: (delay: number, animation: any) => animation,
    withSequence: (...animations: any[]) => animations[animations.length - 1],
    withRepeat: (animation: any, numberOfReps?: number) => animation,
    Easing: {
      linear: (t: number) => t,
      ease: (t: number) => t,
      quad: (t: number) => t * t,
      cubic: (t: number) => t * t * t,
      bezier: () => (t: number) => t,
      in: (easing: any) => easing,
      out: (easing: any) => easing,
      inOut: (easing: any) => easing,
    },
    runOnJS: (fn: any) => fn,
    runOnUI: (fn: any) => fn,
  };

  return Reanimated;
});
