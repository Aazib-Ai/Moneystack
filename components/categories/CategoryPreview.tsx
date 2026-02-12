import { Box, Text } from '@/components/ui';
import { CategoryType } from '@/types/category';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import { isEmoji } from '../../utils/icon';

interface CategoryPreviewProps {
    name: string;
    icon: string;
    color: string;
    type: CategoryType;
}

export const CategoryPreview: React.FC<CategoryPreviewProps> = ({
    name,
    icon,
    color,
    type,
}) => {
    const { theme } = useUnistyles();

    // Get color from palette
    const getColor = (colorKey: string): string => {
        return (theme.colors as any)[colorKey] || theme.colors.textBody;
    };

    const iconColor = getColor(color);
    const displayName = name.trim() || 'Category Name';

    return (
        <Box
            bg="surface"
            style={[
                styles.card,
                {
                    borderRadius: theme.radii.card,
                    shadowColor: theme.colors.shadow,
                    backgroundColor: theme.colors.surface,
                },
            ]}
        >
            <Box row align="center" gap="md">
                <View
                    style={[
                        styles.iconSwatch,
                        {
                            backgroundColor: iconColor + '20', // 20% opacity for better visibility
                            borderRadius: theme.radii.small,
                        },
                    ]}
                >
                    {/* Check if icon is an emoji or ionicon name */}
                    {isEmoji(icon) ? (
                        <Text style={{
                            fontSize: 28,
                            includeFontPadding: false,
                            textAlignVertical: 'center',
                            textAlign: 'center',
                            lineHeight: 40, // Increased
                        }}>
                            {icon}
                        </Text>
                    ) : (
                        <Ionicons name={icon as any} size={28} color={iconColor} />
                    )}
                </View>
                <Box style={{ flex: 1 }}>
                    <Text variant="subheading" weight="bold" color="textHeading" numberOfLines={1}>
                        {displayName}
                    </Text>
                    <Text variant="caption" color="tertiary" style={{ textTransform: 'capitalize' }}>
                        {type} Category
                    </Text>
                </Box>
            </Box>
        </Box>
    );
};

const styles = StyleSheet.create({
    card: {
        padding: 16,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 4,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
        width: '100%',
    },
    iconSwatch: {
        width: 56,
        height: 56,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'visible',
    },
});
