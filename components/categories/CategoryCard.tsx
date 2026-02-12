/**
 * CategoryCard Component
 * 
 * Two-row card displaying category information with inline controls.
 * Row 1: Icon swatch + Name + Edit button
 * Row 2 (Expense only): Budget Rule pills + Money Dial icon + Visibility icon
 */

import { Box, Text } from '@/components/ui';
import { BudgetRule, Category } from '@/types/category';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

import { isEmoji } from '../../utils/icon';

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
                    opacity: category.isVisible ? 1 : 0.85, // Even better visibility for hidden items
                },
            ]}
        >
            {/* Row 1: Identity & Edit */}
            <Box row align="center" justify="space-between" mb={category.type === 'expense' ? 'md' : undefined}>
                {/* Icon Swatch + Name */}
                <Box row align="center" gap="md" style={{ flex: 1 }}>
                    <View
                        style={[
                            styles.iconSwatch,
                            {
                                backgroundColor: iconColor + '15', // 15% opacity for lighter swatch
                                borderRadius: theme.radii.small,
                            },
                        ]}
                    >
                        {isEmoji(category.icon) ? (
                            <Text style={{
                                fontSize: 24,
                                includeFontPadding: false,
                                textAlignVertical: 'center',
                                textAlign: 'center',
                                lineHeight: 34, // Increased to provide more vertical space
                            }}>
                                {category.icon}
                            </Text>
                        ) : (
                            <Ionicons name={category.icon as any} size={24} color={iconColor} />
                        )}
                    </View>
                    <Text variant="subheading" weight="bold" color="textHeading">
                        {category.name}
                    </Text>
                </Box>

                {/* Edit Button - Defined Boundary */}
                <Pressable
                    onPress={() => onEdit(category)}
                    hitSlop={8}
                    style={({ pressed }) => [
                        styles.editButton,
                        {
                            backgroundColor: pressed ? theme.colors.border : 'transparent',
                            borderColor: theme.colors.border,
                            borderWidth: 1,
                        }
                    ]}
                >
                    <Ionicons name="pencil" size={16} color={theme.colors.textBody} />
                </Pressable>
            </Box>

            {/* Row 2: Controls (Expense only) */}
            {category.type === 'expense' && (
                <Box row align="center" justify="space-between" mt="sm">
                    {/* Budget Rule Pills */}
                    <Box row gap="xs" style={styles.pillContainer}>
                        {(['need', 'want', 'exclude'] as BudgetRule[]).map((rule) => {
                            const isActive = category.budgetRule === rule;
                            return (
                                <Pressable
                                    key={rule}
                                    style={[
                                        styles.segmentPill,
                                        {
                                            backgroundColor: isActive
                                                ? theme.colors.activeTab // Lime Acid
                                                : 'transparent',
                                        },
                                    ]}
                                    onPress={() => onUpdateBudgetRule?.(rule)}
                                >
                                    <Text
                                        variant="body" // Increased from caption (12px to 14px)
                                        weight={isActive ? "bold" : "medium"}
                                        style={{
                                            color: isActive
                                                ? theme.colors.textOnActiveTab // Explicit contrast token
                                                : theme.colors.textBody,
                                            // Ensure text is visibly distinct
                                        }}
                                    >
                                        {rule === 'need' ? 'Need' : rule === 'want' ? 'Want' : 'Exclude'}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </Box>

                    {/* Interactive Icons */}
                    <Box row align="center" gap="xxl" style={{ paddingRight: 4 }}>
                        {/* Gap increased from sm to xxl (8px to 40px) for ergonomics */}
                        {/* Money Dial Icon Toggle */}
                        <Pressable
                            onPress={() => onToggleMoneyDial?.(!category.isMoneyDial)}
                            style={styles.iconButton}
                        >
                            <Ionicons
                                name={category.isMoneyDial ? 'heart' : 'heart-outline'}
                                size={22}
                                color={category.isMoneyDial ? theme.colors.moneyDial : theme.colors.textBody}
                            />
                        </Pressable>

                        {/* Visibility Icon Toggle */}
                        <Pressable
                            onPress={() => onToggleVisibility?.(!category.isVisible)}
                            style={styles.iconButton}
                        >
                            <Ionicons
                                name={category.isVisible ? 'eye' : 'eye-off-outline'}
                                size={22}
                                color={category.isVisible ? theme.colors.textBody : theme.colors.tertiary}
                            />
                        </Pressable>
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
        shadowRadius: 8, // Softer shadow
        elevation: 2,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.03)', // Subtle border
    },
    iconSwatch: {
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'visible', // Ensure tall emojis aren't clipped
    },
    editButton: {
        width: 32,
        height: 32,
        borderRadius: 16, // Circle
        alignItems: 'center',
        justifyContent: 'center',
    },
    pillContainer: {
        backgroundColor: '#F3F4F6', // Cloud Grey / budgetRuleBg
        borderRadius: 999,
        padding: 4,
    },
    segmentPill: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 999,
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconButton: {
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
