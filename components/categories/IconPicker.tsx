/**
 * IconPicker Component
 * 
 * Scrollable grid of emoji icons for category selection.
 */

import { Box, Text } from '@/components/ui';
import React from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface IconPickerProps {
    selectedIcon: string;
    onSelectIcon: (icon: string) => void;
}

// Organized emoji collection
const ICON_CATEGORIES = {
    'Food & Dining': ['🍔', '🍕', '🍜', '🍱', '🍰', '☕', '🍺', '🥗', '🍝', '🍣'],
    'Shopping': ['🛍️', '👕', '👟', '💄', '📱', '💻', '🎮', '📚', '🎁', '💍'],
    'Transport': ['🚗', '🚕', '🚌', '🚇', '✈️', '🚲', '⛽', '🅿️', '🛵', '🚁'],
    'Home & Bills': ['🏠', '💡', '🔌', '💧', '📡', '🛁', '🔧', '🔑', '📦', '🏡'],
    'Health': ['🏥', '💊', '🩺', '💉', '🦷', '👓', '🧘', '💪', '🧠', '❤️'],
    'Entertainment': ['🎬', '🎮', '🎵', '🎨', '📺', '🎪', '🎭', '🎤', '🎸', '🎯'],
    'Finance': ['💰', '💵', '💳', '💸', '🏦', '📈', '📊', '💹', '🪙', '💴'],
    'Work': ['💼', '🖊️', '📋', '📁', '🖥️', '⌨️', '📞', '✉️', '📅', '🏢'],
    'Education': ['📚', '✏️', '📝', '🎓', '🏫', '🔬', '🧪', '📐', '🖍️', '📖'],
    'Other': ['📦', '🎯', '⭐', '🔔', '🎈', '🌟', '💫', '✨', '🔮', '🎲'],
};

export const IconPicker: React.FC<IconPickerProps> = ({ selectedIcon, onSelectIcon }) => {
    const { theme } = useUnistyles();

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {Object.entries(ICON_CATEGORIES).map(([category, icons]) => (
                <Box key={category} mb="lg">
                    <Text variant="caption" weight="semibold" color="tertiary" style={{ marginBottom: 8 }}>
                        {category}
                    </Text>
                    <Box row style={{ flexWrap: 'wrap', gap: 8 }}>
                        {icons.map((icon) => (
                            <Pressable
                                key={icon}
                                style={[
                                    styles.iconButton,
                                    {
                                        backgroundColor:
                                            selectedIcon === icon
                                                ? theme.colors.primary
                                                : theme.colors.border,
                                        borderRadius: theme.radii.small,
                                    },
                                ]}
                                onPress={() => onSelectIcon(icon)}
                            >
                                <Text style={{ fontSize: 28 }}>{icon}</Text>
                            </Pressable>
                        ))}
                    </Box>
                </Box>
            ))}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        maxHeight: 400,
    },
    iconButton: {
        width: 56,
        height: 56,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
