/**
 * CategoryCard Component
 * 
 * Two-row card displaying category information with inline controls.
 * Row 1: Icon swatch + Name + Edit button
 * Row 2 (Expense only): Budget Rule segmented control + Money Dial toggle + Visibility switch
 */

import { Box, Text } from '@/components/ui';
import { BudgetRule, Category } from '@/types/category';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface CategoryCardProps {
    category: Category;
    onEdit: (category: Category) => void;
    onUpdateBudgetRule?: (budgetRule: BudgetRule) => void;
    onToggleMoneyDial?: (value: boolean) => void;
    onToggleVisibility?: (value: boolean) => void;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
    category,
    onEdit,
    onUpdateBudgetRule,
    onToggleMoneyDial,
    onToggleVisibility,
}) => {
    const { theme } = useUnistyles();

    // Get color from palette
    const getColor = (colorKey: string): string => {
        return (theme.colors as any)[colorKey] || theme.colors.textBody;
    };

    const iconColor = getColor(category.color);

    return (
        <Box
            bg="surface"
            style={[
                styles.card,
                {
                    borderRadius: theme.radii.card,
                    shadowColor: theme.colors.shadow,
                },
            ]}
        >
            {/* Row 1: Identity & Edit */}
            <Box row align="center" justify="space-between" mb="md">
                {/* Icon Swatch + Name */}
                <Box row align="center" gap="md" style={{ flex: 1 }}>
                    <View
                        style={[
                            styles.iconSwatch,
                            {
                                backgroundColor: iconColor + '20', // 20% opacity
                                borderRadius: theme.radii.small,
                            },
                        ]}
                    >
                        <Text style={{ fontSize: 24 }}>{category.icon}</Text>
                    </View>
                    <Text variant="subheading" weight="bold" color="textHeading">
                        {category.name}
                    </Text>
                </Box>

                {/* Edit Button */}
                <Pressable onPress={() => onEdit(category)} hitSlop={8}>
                    <Ionicons name="pencil" size={20} color={theme.colors.textBody} />
                </Pressable>
            </Box>

            {/* Row 2: Controls (Expense only) */}
            {category.type === 'expense' && (
                <Box gap="md">
                    {/* Budget Rule Segmented Control */}
                    <Box>
                        <Text variant="caption" color="tertiary" style={{ marginBottom: 6 }}>
                            Budget Rule
                        </Text>
                        <Box row gap="xs">
                            {(['need', 'want', 'exclude'] as BudgetRule[]).map((rule) => (
                                <Pressable
                                    key={rule}
                                    style={[
                                        styles.segmentButton,
                                        {
                                            backgroundColor:
                                                category.budgetRule === rule
                                                    ? theme.colors.primary
                                                    : theme.colors.border,
                                            borderRadius: theme.radii.small,
                                        },
                                    ]}
                                    onPress={() => onUpdateBudgetRule?.(rule)}
                                >
                                    <Text
                                        variant="caption"
                                        weight="semibold"
                                        color={category.budgetRule === rule ? 'secondary' : 'textBody'}
                                    >
                                        {rule === 'need' ? 'Need' : rule === 'want' ? 'Want' : 'Exclude'}
                                    </Text>
                                </Pressable>
                            ))}
                        </Box>
                    </Box>

                    {/* Money Dial & Visibility Row */}
                    <Box row justify="space-between" align="center">
                        {/* Money Dial Toggle */}
                        <Box row align="center" gap="sm">
                            <Ionicons
                                name={category.isMoneyDial ? 'heart' : 'heart-outline'}
                                size={20}
                                color={category.isMoneyDial ? theme.colors.expense : theme.colors.textBody}
                            />
                            <Text variant="body" color="textBody">
                                Money Dial
                            </Text>
                            <Switch
                                value={category.isMoneyDial}
                                onValueChange={onToggleMoneyDial}
                                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                                thumbColor={theme.colors.surface}
                            />
                        </Box>

                        {/* Visibility Toggle */}
                        <Box row align="center" gap="sm">
                            <Ionicons
                                name={category.isVisible ? 'eye' : 'eye-off'}
                                size={20}
                                color={theme.colors.textBody}
                            />
                            <Switch
                                value={category.isVisible}
                                onValueChange={onToggleVisibility}
                                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                                thumbColor={theme.colors.surface}
                            />
                        </Box>
                    </Box>
                </Box>
            )}
        </Box>
    );
};

const styles = StyleSheet.create({
    card: {
        padding: 16,
        marginBottom: 12,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    iconSwatch: {
        width: 48,
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
    },
    segmentButton: {
        flex: 1,
        paddingVertical: 8,
        paddingHorizontal: 12,
        alignItems: 'center',
    },
});
