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
    { key: 'categoryTeal', label: 'Teal' },
    { key: 'categoryCyan', label: 'Cyan' },
    { key: 'categoryIndigo', label: 'Indigo' },
    { key: 'categoryDeepGreen', label: 'D-Green' },
    { key: 'categoryDeepPurple', label: 'D-Purple' },
    { key: 'categoryAmber', label: 'Amber' },
    { key: 'categoryBrown', label: 'Brown' },
    { key: 'categoryGrey', label: 'Grey' },
];

export const ColorPicker: React.FC<ColorPickerProps> = ({ selectedColor, onSelectColor }) => {
    const { theme } = useUnistyles();

    const getColor = (colorKey: string): string => {
        return (theme.colors as any)[colorKey] || theme.colors.textBody;
    };

    return (
        <Box>
            <Text variant="caption" weight="bold" color="tertiary" style={{ marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>
                Choose Color
            </Text>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                decelerationRate="fast"
                snapToInterval={52 + 12} // width + gap
            >
                <Box row style={{ gap: 12 }}>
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
                                            borderRadius: 20, // Circular
                                            borderWidth: isSelected ? 4 : 0,
                                            borderColor: theme.colors.background, // Contrast inner border
                                            transform: [{ scale: isSelected ? 1.1 : 1 }],
                                            elevation: isSelected ? 4 : 0,
                                            shadowColor: color,
                                            shadowOffset: { width: 0, height: 2 },
                                            shadowOpacity: isSelected ? 0.3 : 0,
                                            shadowRadius: 4,
                                        },
                                    ]}
                                />
                                <Text
                                    variant="caption"
                                    weight={isSelected ? "bold" : "medium"}
                                    color={isSelected ? "textHeading" : "tertiary"}
                                    style={{ marginTop: 6, fontSize: 10 }}
                                >
                                    {option.label}
                                </Text>
                            </Pressable>
                        );
                    })}
                </Box>
            </ScrollView>
        </Box>
    );
};

const styles = StyleSheet.create({
    scrollContent: {
        paddingHorizontal: 8, // Reduced to tease next item better
        paddingBottom: 8,
    },
    colorButton: {
        alignItems: 'center',
        width: 52, // Matches snapToInterval
    },
    colorSwatch: {
        width: 40,
        height: 40,
    },
});

