import '@testing-library/jest-native/extend-expect';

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
