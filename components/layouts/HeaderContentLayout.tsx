import { Box } from '@/components/ui/Box';
import {
    ScreenHeader,
    ScreenHeaderAction,
} from '@/components/ui/navigation/ScreenHeader';
import React from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    RefreshControl,
    ScrollView,
    ScrollViewProps,
    StyleProp,
    ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

export interface HeaderContentLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  headerVariant?: 'stack' | 'modal' | 'tab';
  showBackButton?: boolean;
  onBackPress?: () => void;
  rightActions?: ScreenHeaderAction[];
  leftActions?: ScreenHeaderAction[];
  refreshing?: boolean;
  onRefresh?: () => void;
  keyboardAvoidingEnabled?: boolean;
  scrollViewProps?: Omit<ScrollViewProps, 'contentContainerStyle' | 'refreshControl'>;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

/**
 * Header + scrollable content layout with safe area and keyboard avoidance.
 */
export const HeaderContentLayout: React.FC<HeaderContentLayoutProps> = ({
  children,
  title,
  subtitle,
  headerVariant = 'stack',
  showBackButton = false,
  onBackPress,
  rightActions,
  leftActions,
  refreshing = false,
  onRefresh,
  keyboardAvoidingEnabled = true,
  scrollViewProps,
  contentContainerStyle,
}) => {
  const { theme } = useUnistyles();
  const insets = useSafeAreaInsets();

  return (
    <Box flex={1} bg="background" testID="header-content-layout-root">
      <Box testID="header-content-layout-header">
        <ScreenHeader
          title={title}
          subtitle={subtitle}
          variant={headerVariant}
          showBackButton={showBackButton}
          onBackPress={onBackPress}
          rightActions={rightActions}
          leftActions={leftActions}
        />
      </Box>

      <KeyboardAvoidingView
        testID="header-content-layout-keyboard"
        style={{ flex: 1 }}
        enabled={keyboardAvoidingEnabled}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          testID="header-content-layout-scrollview"
          keyboardShouldPersistTaps="handled"
          contentInsetAdjustmentBehavior="automatic"
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={theme.colors.primary}
              />
            ) : undefined
          }
          contentContainerStyle={[
            {
              flexGrow: 1,
              paddingHorizontal: theme.spacing.md,
              paddingTop: theme.spacing.md,
              paddingBottom: theme.spacing.lg + insets.bottom,
            },
            contentContainerStyle,
          ]}
          {...scrollViewProps}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </Box>
  );
};
