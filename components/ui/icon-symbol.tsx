import Ionicons from '@expo/vector-icons/Ionicons';
import { SymbolWeight } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

type IconMapping = Record<string, ComponentProps<typeof Ionicons>['name']>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * Add your SF Symbols to Ionicons mappings here.
 * - see Ionicons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  'house': 'home-outline',
  'house.fill': 'home',
  'paperplane': 'paper-plane-outline',
  'paperplane.fill': 'paper-plane',
  'chevron.left.forwardslash.chevron.right': 'code-slash-outline',
  'chevron.left': 'chevron-back-outline',
  'chevron.right': 'chevron-forward-outline',
  'arrow.right.to.line': 'log-out-outline',
  'arrow.trianglehead.2.clockwise.rotate.90': 'refresh-outline',
  'creditcard': 'card-outline',
  'creditcard.fill': 'card',
  'chart.bar': 'stats-chart-outline',
  'chart.bar.fill': 'stats-chart',
  'person': 'person-outline',
  'person.fill': 'person',
  'gearshape': 'settings-outline',
  'gearshape.fill': 'settings',
  'magnifyingglass': 'search-outline',
  'xmark.circle.fill': 'close-circle',
} as const;

/**
 * An icon component that uses native SF Symbols on iOS, and Ionicons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Ionicons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: string;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  const iconName = MAPPING[name as keyof typeof MAPPING] || 'help-outline';
  return <Ionicons color={color} size={size} name={iconName} style={style} />;
}
