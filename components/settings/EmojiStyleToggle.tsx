/**
 * EmojiStyleToggle Component
 *
 * Settings control for switching between 3D and Flat emoji styles.
 * Shows side-by-side previews so users can see the difference before choosing.
 */

import { Box, Text } from '@/components/ui';
import { EmojiStyle } from '@/utils/fluentEmoji';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import { useEmojiStyle } from '../../hooks/useEmojiStyle';
import { FluentEmoji } from '../ui/FluentEmoji';

// Preview emojis that show the style difference clearly
const PREVIEW_EMOJIS = ['🍔', '🚗', '💰'];

interface StyleOptionProps {
    label: string;
    styleKey: EmojiStyle;
    isActive: boolean;
    onSelect: () => void;
}

const StyleOption: React.FC<StyleOptionProps> = ({ label, styleKey, isActive, onSelect }) => {
    const { theme } = useUnistyles();

    return (
        <Pressable
            onPress={onSelect}
            style={({ pressed }) => [
                styles.option,
                {
                    backgroundColor: isActive ? theme.colors.primary + '15' : theme.colors.background,
                    borderColor: isActive ? theme.colors.primary : theme.colors.border,
                    borderWidth: isActive ? 2 : 1,
                    opacity: pressed ? 0.85 : 1,
                },
            ]}
        >
            {/* Preview emoji row */}
            <Box row gap="xs" mb="sm" justify="center">
                {PREVIEW_EMOJIS.map((emoji) => (
                    <View key={emoji} style={styles.previewEmoji}>
                        <FluentEmoji emoji={emoji} size={28} emojiStyle={styleKey} />
                    </View>
                ))}
            </Box>

            {/* Label */}
            <Text
                variant="caption"
                weight={isActive ? 'bold' : 'medium'}
                center
                style={{ color: isActive ? theme.colors.primary : theme.colors.textBody }}
            >
                {label}
            </Text>

            {/* Active indicator dot */}
            {isActive && (
                <View style={[styles.activeDot, { backgroundColor: theme.colors.primary }]} />
            )}
        </Pressable>
    );
};

export const EmojiStyleToggle: React.FC = () => {
    const { theme } = useUnistyles();
    const { emojiStyle, setEmojiStyle } = useEmojiStyle();

    return (
        <Box
            style={[
                styles.container,
                {
                    backgroundColor: theme.colors.surface,
                    borderRadius: theme.radii.card,
                    shadowColor: theme.colors.shadow,
                },
            ]}
        >
            <Box row justify="space-between" align="center" mb="md">
                <Text variant="subheading" weight="bold" color="textHeading">
                    Icon Style
                </Text>
                <Text variant="caption" color="tertiary">
                    {emojiStyle === '3D' ? 'Vivid 3D' : 'Clean Flat'}
                </Text>
            </Box>

            <Box row gap="sm">
                <View style={{ flex: 1 }}>
                    <StyleOption
                        label="3D  ✦ Vivid"
                        styleKey="3D"
                        isActive={emojiStyle === '3D'}
                        onSelect={() => setEmojiStyle('3D')}
                    />
                </View>
                <View style={{ flex: 1 }}>
                    <StyleOption
                        label="Flat  ◆ Clean"
                        styleKey="Flat"
                        isActive={emojiStyle === 'Flat'}
                        onSelect={() => setEmojiStyle('Flat')}
                    />
                </View>
            </Box>
        </Box>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: 16,
        marginBottom: 12,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 2,
    },
    option: {
        padding: 14,
        borderRadius: 16,
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden',
    },
    previewEmoji: {
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    activeDot: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 8,
        height: 8,
        borderRadius: 4,
    },
});
