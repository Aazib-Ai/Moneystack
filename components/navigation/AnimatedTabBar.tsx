import { ANIMATION_CONFIGS } from '@/components/animations/constants';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    withSpring,
} from 'react-native-reanimated';
import { useUnistyles } from 'react-native-unistyles';

const TAB_BAR_HEIGHT = Platform.OS === 'ios' ? 80 : 64;
const ICON_SIZE = 24;

export function AnimatedTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
    const { theme } = useUnistyles();

    return (
        <View style={[
            styles.container,
            {
                backgroundColor: theme.colors.surface,
                height: TAB_BAR_HEIGHT,
                paddingBottom: Platform.OS === 'ios' ? 20 : 8,
                borderTopWidth: 1,
                borderTopColor: theme.colors.border,
            }
        ]}>
            {state.routes.map((route, index) => {
                const { options } = descriptors[route.key];
                const isFocused = state.index === index;

                const onPress = () => {
                    const event = navigation.emit({
                        type: 'tabPress',
                        target: route.key,
                        canPreventDefault: true,
                    });

                    if (!isFocused && !event.defaultPrevented) {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        navigation.navigate(route.name);
                    }
                };

                return (
                    <TabItem
                        key={route.key}
                        isFocused={isFocused}
                        onPress={onPress}
                        iconName={options.tabBarIcon}
                        theme={theme}
                    />
                );
            })}
        </View>
    );
}

function TabItem({ isFocused, onPress, iconName, theme }: any) {
    const animatedIconStyle = useAnimatedStyle(() => ({
        transform: [
            { scale: withSpring(isFocused ? 1.15 : 1, ANIMATION_CONFIGS.press) },
        ],
    }));

    const iconColor = isFocused ? theme.colors.textHeading : theme.colors.tertiary;

    return (
        <Pressable onPress={onPress} style={styles.tabItem}>
            <Animated.View style={[styles.iconContainer, animatedIconStyle]}>
                {typeof iconName === 'function'
                    ? iconName({ color: iconColor, focused: isFocused, size: ICON_SIZE })
                    : null}
            </Animated.View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        alignItems: 'center',
    },
    tabItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconContainer: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
