/**
 * IconPicker Component
 * 
 * Scrollable grid of emojis for category selection.
 */

import { Box, Text } from '@/components/ui';
import React from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface IconPickerProps {
    selectedIcon: string;
    onSelectIcon: (icon: string) => void;
    color: string;
}

// Rich emoji collection organized by category
const EMOJI_CATEGORIES = {
    'Food & Drink': ['🍔', '🍕', '🍜', '🍱', '🍣', '🥗', '🍝', '🍛', '🍲', '🥘', '🥙', '🥪', '🌮', '🌯', '🥯', '🍞', '🥐', '🥨', '🥞', '🧇', '🍰', '🧁', '🍦', '🍩', '🍪', '🍫', '🍿', '☕', '🍵', '🥤', '🍺', '🍷', '🍹', '🍸', '🍾'],
    'Shopping': ['🛍️', '🛍', '🛒', '🛍️', '🛒', '👕', '👚', '👗', '👖', '👟', '👞', '👠', '👢', '🧣', '🧤', '🧢', '👒', '💄', '👛', '👜', '💼', '🎒', '🕶️', '💍', '⌚'],
    'Transport': ['🚗', '🚕', '🚌', '🚇', '🚄', '🚆', '🚉', '✈️', '🚢', '🚲', '🛵', '🏍️', '🚁', '🚀', '⛽', '🅿️', '🚧', '🗺️', '🧭'],
    'Home & Utilities': ['🏠', '🏡', '🏢', '🏦', '🏦', '🏨', '🏫', '🏪', '🏭', '🏗️', '🏚️', '💡', '🔌', '💧', '📡', '🚿', '🛁', '🚽', '🪑', '🛋️', '🛏️', '🚪', '🔑', '📦', '🧹'],
    'Health & Wellness': ['🏥', '💊', '🩺', '💉', '🩹', '🦷', '👓', '🧘', '💆', '🧖', '💪', '🏃', '🚴', '🏊', '🧠', '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤'],
    'Entertainment': ['🎬', '📽️', '📺', '📻', '🎙️', '🎤', '🎧', '🎸', '🎹', '🎷', '🎻', '🎺', '🎨', '🖌️', '🖍️', '🎭', '🎪', '🎟️', '🎫', '🎮', '🕹️', '🎲', '🎰', '🧩', '🎯', '🎳'],
    'Finance & Work': ['💰', '💵', '💳', '💸', '🏦', '📈', '📊', '💹', '🪙', '💼', '🖊️', '📋', '📁', '🖥️', '⌨️', '🖱️', '📝', '🗓️', '📅', '✉️', '📞'],
    'Education': ['📚', '📖', '📒', '📓', '✏️', '📝', '🎓', '🏫', '🔬', '🧪', '🔭', '📐', '📏', '🖍️', '🎨', '🧩'],
    'Travel & Leisure': ['✈️', '🚢', '🚂', '🚆', '🚠', '🛥️', '🛶', '🏖️', '🏝️', '🏜️', '🌋', '⛺', '🏕️', '🏟️', '🎡', '🎢', '🏰', '🗿', '🗽', '🗼'],
};

export const IconPicker: React.FC<IconPickerProps> = ({ selectedIcon, onSelectIcon, color }) => {
    const { theme } = useUnistyles();

    const getThemeColor = (colorKey: string): string => {
        return (theme.colors as any)[colorKey] || theme.colors.textBody;
    };

    const iconColor = getThemeColor(color);

    return (
        <Box style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false} nestedScrollEnabled={true}>
                {Object.entries(EMOJI_CATEGORIES).map(([category, icons]) => (
                    <Box key={category} mb="md">
                        <Text variant="caption" weight="bold" color="tertiary" style={{ marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>
                            {category}
                        </Text>
                        <Box row style={{ flexWrap: 'wrap', gap: 10 }}>
                            {icons.map((icon, index) => {
                                const isSelected = selectedIcon === icon;
                                return (
                                    <Pressable
                                        key={`${category}-${icon}-${index}`}
                                        style={[
                                            styles.iconButton,
                                            {
                                                backgroundColor: isSelected
                                                    ? iconColor + '25'
                                                    : theme.colors.border,
                                                borderRadius: 16,
                                                borderColor: isSelected ? iconColor : 'transparent',
                                                borderWidth: 2,
                                            },
                                        ]}
                                        onPress={() => onSelectIcon(icon)}
                                    >
                                        <Text style={{
                                            fontSize: 26,
                                            includeFontPadding: false,
                                            textAlignVertical: 'center',
                                            textAlign: 'center',
                                            lineHeight: 38,
                                        }}>
                                            {icon}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </Box>
                    </Box>
                ))}
            </ScrollView>
        </Box>
    );
};

const styles = StyleSheet.create({
    container: {
        height: 240, // Reduced to leave more room for the fixed footer
    },
    iconButton: {
        width: 52,
        height: 52,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'visible',
    },
});


