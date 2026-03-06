import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useUnistyles } from 'react-native-unistyles';
import { Text } from './Text';

interface TabOption {
    id: string;
    label: string;
}

interface AnimatedTabSelectorProps {
    tabs: TabOption[];
    activeTabId: string;
    onTabChange: (id: string) => void;
}

export function AnimatedTabSelector({ tabs, activeTabId, onTabChange }: AnimatedTabSelectorProps) {
    const { theme } = useUnistyles();
    const [tabWidths, setTabWidths] = useState<{ [key: string]: number }>({});
    const [containerWidth, setContainerWidth] = useState(0);

    const indicatorOffset = useSharedValue(0);
    const indicatorWidth = useSharedValue(0);

    const activeTabIndex = tabs.findIndex(t => t.id === activeTabId);

    useEffect(() => {
        // Calculate the offset and width of the active tab
        let offset = 0;
        for (let i = 0; i < activeTabIndex; i++) {
            offset += tabWidths[tabs[i].id] || 0;
        }

        const width = tabWidths[activeTabId] || 0;

        if (width > 0) {
            indicatorOffset.value = withSpring(offset, {
                damping: 20,
                stiffness: 250,
                mass: 0.8,
            });
            indicatorWidth.value = withSpring(width, {
                damping: 20,
                stiffness: 250,
                mass: 0.8,
            });
        }
    }, [activeTabId, activeTabIndex, tabWidths]);

    const handleTabPress = (id: string) => {
        if (id !== activeTabId) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onTabChange(id);
        }
    };

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [{ translateX: indicatorOffset.value }],
            width: indicatorWidth.value,
        };
    });

    return (
        <View
            style={[
                styles.container,
                {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                }
            ]}
            onLayout={(e: LayoutChangeEvent) => setContainerWidth(e.nativeEvent.layout.width)}
        >
            <Animated.View
                style={[
                    styles.indicator,
                    {
                        backgroundColor: theme.colors.background,
                        shadowColor: theme.colors.shadow,
                    },
                    animatedStyle,
                ]}
            />
            {tabs.map((tab) => {
                const isActive = tab.id === activeTabId;
                return (
                    <Pressable
                        key={tab.id}
                        style={styles.tab}
                        onLayout={(e: LayoutChangeEvent) => {
                            const width = e.nativeEvent.layout.width;
                            setTabWidths(prev => ({ ...prev, [tab.id]: width }));
                        }}
                        onPress={() => handleTabPress(tab.id)}
                    >
                        <Text
                            variant="caption"
                            weight={isActive ? "bold" : "medium"}
                            style={{
                                color: isActive ? theme.colors.textHeading : theme.colors.tertiary,
                            }}
                        >
                            {tab.label}
                        </Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        padding: 4,
        borderRadius: 20,
        borderWidth: 1,
        position: 'relative',
        alignSelf: 'flex-start',
    },
    indicator: {
        position: 'absolute',
        top: 4,
        bottom: 4,
        left: 4,
        borderRadius: 16,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 1,
    },
    tab: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
    },
});
