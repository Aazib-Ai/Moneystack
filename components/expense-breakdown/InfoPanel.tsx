import { Box, Text } from '@/components/ui';
import { FluentEmoji } from '@/components/ui/FluentEmoji';
import { CategoryBreakdown } from '@/hooks/useExpenseBreakdownData';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, TouchableOpacity } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import { Sparkline } from './Sparkline';

interface InfoPanelProps {
    category: CategoryBreakdown | null;
    currency?: string;
}

export function InfoPanel({ category, currency = '$' }: InfoPanelProps) {
    const { theme } = useUnistyles();
    const router = useRouter();

    if (!category) return null;

    const budgetRuleLabel =
        category.budgetRule === 'need'
            ? 'Need'
            : category.budgetRule === 'want'
                ? 'Want'
                : category.budgetRule === 'exclude'
                    ? 'Exclude'
                    : null;

    return (
        <Box flex={1} bg="surface" mt="lg" style={{ borderTopLeftRadius: 32, borderTopRightRadius: 32, overflow: 'hidden' }}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 24 }}>
                {/* Header */}
                <Box row align="center" justify="space-between" mb="lg">
                    <Box row align="center" gap="md">
                        <Box center style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: category.color + '20' }}>
                            <FluentEmoji emoji={category.icon} size={24} />
                        </Box>
                        <Box>
                            <Text variant="heading" weight="bold" color="textHeading">{category.name}</Text>
                            <Text variant="caption" color="textBody">{category.percentage.toFixed(1)}% of total expenses</Text>
                            {budgetRuleLabel && (
                                <Text variant="caption" color="textBody">
                                    {budgetRuleLabel} category
                                </Text>
                            )}
                        </Box>
                    </Box>
                </Box>

                {/* Trend Analysis */}
                <Box mb="xl" p="lg" style={{ backgroundColor: theme.colors.background, borderRadius: 24 }}>
                    <Box row align="center" justify="space-between" mb="md">
                        <Text variant="subheading" weight="bold" color="textHeading">Trend Analysis</Text>
                        <Box row align="center" gap="xs">
                            <Ionicons
                                name={category.trend.startsWith('+') ? 'trending-up' : 'trending-down'}
                                size={16}
                                color={category.trend.startsWith('+') ? theme.colors.expense : theme.colors.income}
                            />
                            <Text
                                weight="bold"
                                style={{
                                    color: category.trend.startsWith('+') ? theme.colors.expense : theme.colors.income
                                }}
                            >
                                {category.trend} vs last month
                            </Text>
                        </Box>
                    </Box>
                    <Sparkline data={category.history} color={category.color} width={300} height={60} />
                </Box>

                {/* Top Transactions */}
                <Box mb="lg">
                    <Text variant="subheading" weight="bold" color="textHeading" mb="md">Top Transactions</Text>
                    {category.topTransactions.map((tx, index) => (
                        <Box
                            key={index}
                            row
                            align="center"
                            justify="space-between"
                            py="md"
                            style={{ borderBottomWidth: index === 2 ? 0 : 1, borderBottomColor: theme.colors.border }}
                        >
                            <Box flex={1}>
                                <Text weight="bold" color="textHeading" numberOfLines={1}>{tx.note}</Text>
                                <Text variant="caption" color="textBody">
                                    {new Date(tx.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                </Text>
                            </Box>
                            <Text weight="bold" color="expense">
                                -{currency}{tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </Text>
                        </Box>
                    ))}
                </Box>

                {/* CTA */}
                <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => router.push({
                        pathname: '/(tabs)/transaction',
                        params: { categoryId: category.id }
                    })}
                >
                    <Box
                        center
                        py="md"
                        style={{
                            borderRadius: 16,
                            backgroundColor: theme.colors.primary,
                            marginTop: 8
                        }}
                    >
                        <Text weight="bold" style={{ color: theme.colors.secondary }}>View All Transactions</Text>
                    </Box>
                </TouchableOpacity>
            </ScrollView>
        </Box>
    );
}
