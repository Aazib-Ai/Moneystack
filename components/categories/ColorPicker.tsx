/**
 * ColorPicker Component
 * 
 * Horizontal palette strip for selecting category colors.
 */

import { Box, Text } from '@/components/ui';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface ColorPickerProps {
    selectedColor: string;
    onSelectColor: (colorKey: string) => void;
}

// Available category colors from palette
const COLOR_OPTIONS = [
    { key: 'categoryPink', label: 'Pink' },
    { key: 'categoryOrange', label: 'Orange' },
    { key: 'categoryBlue', label: 'Blue' },
    { key: 'categoryPurple', label: 'Purple' },
    { key: 'categoryGreen', label: 'Green' },
    { key: 'categoryDeepGreen', label: 'Deep Green' },
    { key: 'categoryDeepPurple', label: 'Deep Purple' },
    { key: 'categoryGrey', label: 'Grey' },
    { key: 'categoryNeutral', label: 'Neutral' },
];

export const ColorPicker: React.FC<ColorPickerProps> = ({ selectedColor, onSelectColor }) => {
    const { theme } = useUnistyles();

    const getColor = (colorKey: string): string => {
        return (theme.colors as any)[colorKey] || theme.colors.textBody;
    };

    return (
        <Box>
            <Text variant="caption" weight="semibold" color="tertiary" style={{ marginBottom: 8 }}>
                Color
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.container}>
                <Box row gap="sm">
                    {COLOR_OPTIONS.map((option) => {
                        const color = getColor(option.key);
                        const isSelected = selectedColor === option.key;

                        return (
                            <Pressable
                                key={option.key}
                                onPress={() => onSelectColor(option.key)}
                                style={styles.colorButton}
                            >
                                <View
                                    style={[
                                        styles.colorSwatch,
                                        {
                                            backgroundColor: color,
                                            borderRadius: theme.radii.small,
                                            borderWidth: isSelected ? 3 : 0,
                                            borderColor: theme.colors.textHeading,
                                        },
                                    ]}
                                />
                                {isSelected && (
                                    <Text variant="caption" color="textBody" style={{ marginTop: 4 }}>
                                        {option.label}
                                    </Text>
                                )}
                            </Pressable>
                        );
                    })}
                </Box>
            </ScrollView>
        </Box>
    );
};

const styles = StyleSheet.create({
    container: {
        flexGrow: 0,
    },
    colorButton: {
        alignItems: 'center',
    },
    colorSwatch: {
        width: 48,
        height: 48,
    },
});
