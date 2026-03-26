import { Box } from '@/components/ui/Box';
import {
    ScreenHeader,
    ScreenHeaderAction,
} from '@/components/ui/navigation/ScreenHeader';
import { BottomSheet } from '@/components/ui/overlays/BottomSheet';
import React, { useMemo, useState } from 'react';
import { FlatList, ListRenderItemInfo, Pressable, StyleProp, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

export interface ListDetailLayoutProps<T> {
  data: T[];
  keyExtractor: (item: T, index: number) => string;
  renderItem: (info: { item: T; index: number; selected: boolean }) => React.ReactNode;
  renderDetail: (item: T, close: () => void) => React.ReactNode;
  title?: string;
  subtitle?: string;
  headerVariant?: 'stack' | 'modal' | 'tab';
  showBackButton?: boolean;
  onBackPress?: () => void;
  rightActions?: ScreenHeaderAction[];
  leftActions?: ScreenHeaderAction[];
  detailHeader?: React.ReactNode;
  detailFooter?: React.ReactNode;
  listContainerStyle?: StyleProp<ViewStyle>;
  itemPressAccessibilityLabel?: (item: T, index: number) => string;
}

/**
 * List + detail bottom-sheet layout that opens detail on item selection.
 */
export function ListDetailLayout<T>({
  data,
  keyExtractor,
  renderItem,
  renderDetail,
  title,
  subtitle,
  headerVariant = 'stack',
  showBackButton = false,
  onBackPress,
  rightActions,
  leftActions,
  detailHeader,
  detailFooter,
  listContainerStyle,
  itemPressAccessibilityLabel,
}: ListDetailLayoutProps<T>) {
  const { theme } = useUnistyles();
  const insets = useSafeAreaInsets();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const selectedItem = useMemo(() => {
    if (selectedIndex === null) {
      return null;
    }

    return data[selectedIndex] ?? null;
  }, [data, selectedIndex]);

  const closeDetail = () => setSelectedIndex(null);

  const handleItemPress = (index: number) => {
    setSelectedIndex(index);
  };

  const renderListItem = ({ item, index }: ListRenderItemInfo<T>) => {
    const selected = index === selectedIndex;

    return (
      <Pressable
        onPress={() => handleItemPress(index)}
        accessibilityRole="button"
        accessibilityLabel={
          itemPressAccessibilityLabel
            ? itemPressAccessibilityLabel(item, index)
            : `Open details for item ${index + 1}`
        }
      >
        {renderItem({ item, index, selected })}
      </Pressable>
    );
  };

  return (
    <Box flex={1} bg="background" testID="list-detail-layout-root">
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

      <FlatList
        testID="list-detail-layout-list"
        data={data}
        keyExtractor={keyExtractor}
        renderItem={renderListItem}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[
          {
            paddingHorizontal: theme.spacing.md,
            paddingTop: theme.spacing.md,
            paddingBottom: theme.spacing.lg + insets.bottom,
          },
          listContainerStyle,
        ]}
      />

      <BottomSheet
        visible={selectedItem !== null}
        onClose={closeDetail}
        header={detailHeader}
        footer={detailFooter}
      >
        {selectedItem !== null ? renderDetail(selectedItem, closeDetail) : null}
      </BottomSheet>
    </Box>
  );
}
