import { useFadeAnimation } from '@/components/animations/hooks/useFadeAnimation';
import { Box } from '@/components/ui/Box';
import { TabOption, TabSelector } from '@/components/ui/inputs/TabSelector';
import {
    ScreenHeader,
    ScreenHeaderAction,
} from '@/components/ui/navigation/ScreenHeader';
import React, { useEffect, useRef } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

export interface TabsContentLayoutProps {
  tabs: TabOption[];
  activeTabId: string;
  onTabChange: (tabId: string) => void;
  renderContent: (activeTabId: string) => React.ReactNode;
  title?: string;
  subtitle?: string;
  headerVariant?: 'stack' | 'modal' | 'tab';
  showBackButton?: boolean;
  onBackPress?: () => void;
  rightActions?: ScreenHeaderAction[];
  leftActions?: ScreenHeaderAction[];
  contentStyle?: StyleProp<ViewStyle>;
}

/**
 * Header + tab selector + animated tab content layout.
 */
export const TabsContentLayout: React.FC<TabsContentLayoutProps> = ({
  tabs,
  activeTabId,
  onTabChange,
  renderContent,
  title,
  subtitle,
  headerVariant = 'tab',
  showBackButton = false,
  onBackPress,
  rightActions,
  leftActions,
  contentStyle,
}) => {
  const { theme } = useUnistyles();
    const baseContentStyle = {
      flex: 1,
      paddingHorizontal: theme.spacing.md,
      paddingBottom: theme.spacing.lg + insets.bottom,
    };

  const insets = useSafeAreaInsets();
  const { animatedStyle, fadeIn, fadeOut } = useFadeAnimation({
    initialOpacity: 1,
    duration: 180,
  });
  const previousTabIdRef = useRef(activeTabId);

  useEffect(() => {
    if (previousTabIdRef.current !== activeTabId) {
      fadeOut();
      const timer = setTimeout(() => {
        fadeIn();
      }, 70);

      previousTabIdRef.current = activeTabId;
      return () => clearTimeout(timer);
    }

    return undefined;
  }, [activeTabId, fadeIn, fadeOut]);

  return (
    <Box flex={1} bg="background" testID="tabs-content-layout-root">
      {title ? (
        <ScreenHeader
          title={title}
          subtitle={subtitle}
          variant={headerVariant}
          showBackButton={showBackButton}
          onBackPress={onBackPress}
          rightActions={rightActions}
          leftActions={leftActions}
        />
      ) : null}

      <Box px="md" pt="md" pb="sm">
        <TabSelector tabs={tabs} activeTabId={activeTabId} onTabChange={onTabChange} />
      </Box>

      <Animated.View
        testID="tabs-content-layout-content"
        style={[baseContentStyle, contentStyle, animatedStyle] as any}
      >
        {renderContent(activeTabId)}
      </Animated.View>
    </Box>
  );
};
