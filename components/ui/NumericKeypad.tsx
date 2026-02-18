/**
 * NumericKeypad
 *
 * A custom calculator-style keypad for entering transaction amounts.
 * Supports basic math operations (+, -) and haptic feedback.
 *
 * Layout (4x4 grid):
 *   1   2   3   ⌫
 *   4   5   6   +
 *   7   8   9   −
 *   .   0   [Done (2 cols)]
 */

import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PADDING = 16;
const GAP = 12;
const NUM_COLS = 4;
const KEY_SIZE = (SCREEN_WIDTH - PADDING * 2 - GAP * (NUM_COLS - 1)) / NUM_COLS;

interface KeyProps {
    label?: string;
    icon?: keyof typeof Ionicons.glyphMap;
    isAction?: boolean;
    isPrimary?: boolean;
    span?: number;
    onTap: () => void;
}

const Key: React.FC<KeyProps> = ({ label, icon, isAction, isPrimary, span = 1, onTap }) => {
    const { theme } = useUnistyles();

    const width = KEY_SIZE * span + GAP * (span - 1);
    const height = KEY_SIZE * 0.75;

    const handlePress = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onTap();
    };

    const bgColor = isPrimary
        ? theme.colors.primary
        : isAction
            ? theme.colors.background
            : theme.colors.background;

    const textColor = isPrimary
        ? theme.colors.secondary
        : isAction
            ? theme.colors.textHeading
            : theme.colors.textHeading;

    return (
        <Pressable
            onPress={handlePress}
            style={({ pressed }) => [
                styles.key,
                {
                    width,
                    height,
                    backgroundColor: isPrimary ? bgColor : 'transparent',
                    borderRadius: 16, // Semi-rounded for keypad keys
                    opacity: pressed ? 0.5 : 1,
                },
            ]}
        >
            {icon ? (
                <Ionicons name={icon} size={28} color={textColor} />
            ) : (
                <Text style={[styles.keyText, { color: textColor, fontSize: 28, fontWeight: isPrimary ? '700' : '400' }]}>
                    {label}
                </Text>
            )}
        </Pressable>
    );
};

interface NumericKeypadProps {
    onPress: (key: string) => void;
    onDelete: () => void;
    onSubmit: () => void;
}

export const NumericKeypad: React.FC<NumericKeypadProps> = ({
    onPress,
    onDelete,
    onSubmit,
}) => {
    return (
        <View style={styles.container}>
            {/* Row 1: 1 2 3 ⌫ */}
            <View style={styles.row}>
                <Key label="1" onTap={() => onPress('1')} />
                <Key label="2" onTap={() => onPress('2')} />
                <Key label="3" onTap={() => onPress('3')} />
                <Key icon="backspace-outline" isAction onTap={onDelete} />
            </View>

            {/* Row 2: 4 5 6 + */}
            <View style={styles.row}>
                <Key label="4" onTap={() => onPress('4')} />
                <Key label="5" onTap={() => onPress('5')} />
                <Key label="6" onTap={() => onPress('6')} />
                <Key label="+" isAction onTap={() => onPress('+')} />
            </View>

            {/* Row 3: 7 8 9 − */}
            <View style={styles.row}>
                <Key label="7" onTap={() => onPress('7')} />
                <Key label="8" onTap={() => onPress('8')} />
                <Key label="9" onTap={() => onPress('9')} />
                <Key label="−" isAction onTap={() => onPress('-')} />
            </View>

            {/* Row 4: . 0 [Done] */}
            <View style={styles.row}>
                <Key label="." onTap={() => onPress('.')} />
                <Key label="0" onTap={() => onPress('0')} />
                <Key label="Done" isPrimary span={2} onTap={onSubmit} />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        paddingHorizontal: PADDING,
        gap: GAP,
    },
    row: {
        flexDirection: 'row',
        gap: GAP,
        width: '100%',
    },
    key: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    keyText: {
        fontSize: 24,
        fontWeight: '600',
    },
});
