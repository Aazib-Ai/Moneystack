import { Box, Text } from '@/components/ui';
import { CategoryBudgetPeriodState, CategoryBudgetSetting } from '@/types/budget';
import { Category } from '@/types/category';
import { formatCurrency } from '@/utils/currency'; // Assuming this exists or similar
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface BudgetCategoryCardProps {
    category: Category;
    setting?: CategoryBudgetSetting;
    state?: CategoryBudgetPeriodState;
    onPress: (category: Category) => void;
}

export function BudgetCategoryCard({
    category,
    setting,
    state,
    onPress,
}: BudgetCategoryCardProps) {
    const { theme } = useUnistyles();

    // Determine colors based on status
    let statusColor: string = theme.colors.textBody;
    let bgColor: string = theme.colors.surface;
    let barColor: string = theme.colors.primary;

    if (state) {
        if (state.status === 'over') {
            statusColor = theme.colors.error;
            barColor = theme.colors.error;
            bgColor = theme.colors.error + '10'; // slight tint
        } else if (state.status === 'approaching') {
            statusColor = theme.colors.warning;
            barColor = theme.colors.warning;
            bgColor = theme.colors.warning + '10';
        } else if (state.status === 'under') {
            statusColor = theme.colors.success;
            barColor = theme.colors.success;
        }
    }

    const progress = state && state.effectiveBudget > 0
        ? Math.min(100, (state.actualSpend / state.effectiveBudget) * 100)
        : 0;

    const formattedBudget = setting && setting.mode !== 'off' && state?.effectiveBudget
        ? formatCurrency(state.effectiveBudget, 'PKR') // Config currency ideally
        : 'No Limit';

    const formattedSpend = state?.actualSpend
        ? formatCurrency(state.actualSpend, 'PKR')
        : formatCurrency(0, 'PKR');

    return (
        <Pressable
            onPress={() => onPress(category)}
            style={({ pressed }) => [
                styles.container,
                {
                    backgroundColor: theme.colors.surface,
                    borderColor: pressed ? theme.colors.border : 'transparent',
                    borderWidth: 1,
                    borderRadius: theme.radii.card,
                    shadowColor: theme.colors.shadow,
                },
            ]}
        >
            <Box row align="center" justify="space-between" mb="sm">
                <Box row align="center" gap="md">
                    <Box
                        style={[
                            styles.iconContainer,
                            { backgroundColor: (theme.colors as Record<string, string>)[category.color] + '20' },
                        ]}
                    >
                        <Text variant="title">{category.icon}</Text>
                    </Box>
                    <Box>
                        <Text variant="subheading" weight="bold">
                            {category.name}
                        </Text>
                        <Text variant="caption" color="tertiary">
                            {setting?.mode === 'fixed' ? 'Fixed Amount' :
                                setting?.mode === 'percent_of_income' ? 'Percentage' :
                                    setting?.mode === 'bill_based' ? 'Bill Based' : 'Unbudgeted'}
                        </Text>
                    </Box>
                </Box>
                <Ionicons name="chevron-forward" size={20} color={theme.colors.textBody} />
            </Box>

            {/* Budget Progress Bar */}
            {setting?.mode !== 'off' && (
                <Box mt="sm">
                    <Box row justify="space-between" mb="xs">
                        <Text variant="caption" weight="medium" style={{ color: statusColor }}>
                            {formattedSpend} spent
                        </Text>
                        <Text variant="caption" color="tertiary">
                            {formattedBudget}
                        </Text>
                    </Box>
                    <Box
                        style={[
                            styles.progressBarBackground,
                            { backgroundColor: theme.colors.border },
                        ]}
                    >
                        <Box
                            style={[
                                styles.progressBarFill,
                                {
                                    backgroundColor: barColor,
                                    width: `${progress}%`,
                                },
                            ]}
                        />
                    </Box>
                </Box>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
        marginHorizontal: 16,
        marginBottom: 12,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    progressBarBackground: {
        height: 6,
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        borderRadius: 3,
    },
});
