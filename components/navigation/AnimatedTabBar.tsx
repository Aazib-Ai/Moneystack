import { IconSymbol } from '@/components/ui/icon-symbol';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import React, { useEffect } from 'react';
import { Dimensions, Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
    useAnimatedProps,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useUnistyles } from 'react-native-unistyles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const TAB_BAR_HEIGHT = Platform.OS === 'ios' ? 85 : 70;
const CIRCLE_SIZE = 50;
const ICON_SIZE = 22;

const AnimatedPath = Animated.createAnimatedComponent(Path);

const SPRING_CONFIG = {
    damping: 20,
    stiffness: 220, // Slightly more responsive
    mass: 1,
};

export function AnimatedTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
    const { theme } = useUnistyles();
    const totalTabs = state.routes.length;
    const tabWidth = SCREEN_WIDTH / totalTabs;

    const selectedIndex = state.index;
    const translateX = useSharedValue(selectedIndex * tabWidth);

    useEffect(() => {
        translateX.value = withSpring(selectedIndex * tabWidth, SPRING_CONFIG);
    }, [selectedIndex, tabWidth]);

    // SVG Path with a wider and deeper cutout to create a perfect "floating" gap
    const animatedProps = useAnimatedProps(() => {
        const center = translateX.value + tabWidth / 2;
        const curveWidth = 75; // Increased width for gentler slope
        const curveDepth = 34; // Slightly deeper to accommodate smoothed curve

        return {
            d: `
        M -2 0 
        L ${center - curveWidth} 0 
        C ${center - curveWidth * 0.6} 0, ${center - curveWidth * 0.3} ${curveDepth}, ${center} ${curveDepth} 
        C ${center + curveWidth * 0.3} ${curveDepth}, ${center + curveWidth * 0.6} 0, ${center + curveWidth} 0 
        L ${SCREEN_WIDTH + 2} 0 
        L ${SCREEN_WIDTH + 2} ${TAB_BAR_HEIGHT + 5} 
        L -2 ${TAB_BAR_HEIGHT + 5} 
        Z
      `,
        };
    });

    const animatedCircleStyle = useAnimatedStyle(() => {
        return {
            transform: [
                { translateX: translateX.value + (tabWidth - CIRCLE_SIZE) / 2 },
            ],
        };
    });

    return (
        <View style={styles.container}>
            {/* Background SVG with dynamic cutout */}
            {/* Background SVG with dynamic cutout */}
            <Svg width={SCREEN_WIDTH + 4} height={TAB_BAR_HEIGHT + 5} style={styles.svgContainer}>
                <AnimatedPath
                    animatedProps={animatedProps}
                    fill={theme.colors.navbarBackground}
                />
            </Svg>

            {/* Circle Indicator (The "Floating" Green Circle) */}
            <Animated.View style={[
                styles.circle,
                {
                    backgroundColor: theme.colors.primary,
                },
                animatedCircleStyle
            ]} />

            <View style={styles.tabItemsContainer}>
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
                            label={options.title || route.name}
                            theme={theme}
                        />
                    );
                })}
            </View>
        </View>
    );
}

function TabItem({ isFocused, onPress, iconName, label, theme }: any) {
    const animatedIconStyle = useAnimatedStyle(() => {
        // Center alignment adjustment
        // iOS: -44 -> -41 (Slightly lower to look more centered)
        // Android: -36 -> -33
        const targetY = Platform.OS === 'ios' ? -41 : -33;

        return {
            transform: [
                {
                    // Icon moves up to be centered in the floating circle
                    translateY: withSpring(isFocused ? targetY : 0, SPRING_CONFIG)
                },
            ],
        };
    });

    const animatedLabelStyle = useAnimatedStyle(() => {
        return {
            opacity: withTiming(isFocused ? 1 : 0.7, { duration: 150 }),
            transform: [
                {
                    // Minimal movement, just a slight bounce
                    translateY: withSpring(isFocused ? 0 : 4, SPRING_CONFIG)
                }
            ],
        };
    });

    // Active: Dark text on Lime circle matches theme
    // Inactive: White text/icon on Dark Navbar
    const iconColor = isFocused ? theme.colors.textOnActiveTab : '#FFFFFF';
    const labelColor = isFocused ? theme.colors.primary : '#FFFFFF';

    return (
        <Pressable
            onPress={onPress}
            style={styles.tabItem}
        >
            <Animated.View style={[styles.iconContainer, animatedIconStyle]}>
                {typeof iconName === 'function' ? (
                    iconName({
                        color: iconColor,
                        focused: isFocused,
                        size: ICON_SIZE
                    })
                ) : (
                    <IconSymbol
                        name={iconName}
                        size={ICON_SIZE}
                        color={iconColor}
                    />
                )}
            </Animated.View>

            <Animated.Text
                numberOfLines={1}
                style={[
                    styles.label,
                    {
                        color: labelColor,
                        fontFamily: theme.typography.fontFamily.medium,
                    },
                    animatedLabelStyle
                ]}
            >
                {label}
            </Animated.Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: TAB_BAR_HEIGHT,
        backgroundColor: 'transparent',
    },
    svgContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        overflow: 'visible', // Ensure shadow is not clipped
        zIndex: 0,
    },
    circle: {
        position: 'absolute',
        top: -26,
        width: CIRCLE_SIZE,
        height: CIRCLE_SIZE,
        borderRadius: CIRCLE_SIZE / 2,
        zIndex: 1,
        // Add shadow for circle
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    tabItemsContainer: {
        flex: 1,
        flexDirection: 'row',
        zIndex: 2,
        paddingBottom: Platform.OS === 'ios' ? 24 : 8,
    },
    tabItem: {
        flex: 1,
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    iconContainer: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    label: {
        position: 'absolute',
        fontSize: 12, // Increased from 10
        textAlign: 'center',
        width: '100%',
        bottom: Platform.OS === 'ios' ? 22 : 8, // Lowered slightly based on feedback
    },
});
