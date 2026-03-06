/**
 * Asset Card
 * 
 * Individual asset card shown in the asset overview.
 * Displays name, icon, category/liquidity tag, current value,
 * unrealized gain/loss, and contextual info per asset type.
 * Mirrors LoanCard.tsx layout pattern.
 */

import { Box, Text } from '@/components/ui';
import { AssetWithSummary } from '@/types/asset';
import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface AssetCardProps {
    asset: AssetWithSummary;
    onPress: (asset: AssetWithSummary) => void;
}

export default function AssetCard({ asset, onPress }: AssetCardProps) {
    const { theme } = useUnistyles();

    const formatCurrency = (amount: number) => {
        return `PKR ${Math.round(amount).toLocaleString()}`;
    };

    const formatGainLoss = (amount: number, percent: number) => {
        const sign = amount >= 0 ? '+' : '';
        return `${sign}${formatCurrency(amount)} (${sign}${percent.toFixed(1)}%)`;
    };

    const liquidityLabel: Record<string, string> = {
        liquid: 'Liquid',
        semi_liquid: 'Semi-liquid',
        illiquid: 'Illiquid',
    };

    const categoryLabel: Record<string, string> = {
        liquid: 'Liquid Asset',
        investment: 'Investment',
        physical: 'Physical Asset',
    };

    const timeSince = (timestamp?: number) => {
        if (!timestamp) return 'Never updated';
        const diff = Date.now() - timestamp;
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        if (days === 0) return 'Updated today';
        if (days === 1) return 'Updated yesterday';
        if (days < 30) return `Updated ${days}d ago`;
        const months = Math.floor(days / 30);
        return `Updated ${months}mo ago`;
    };

    const isGain = asset.unrealizedGainLoss >= 0;
    const isInactive = asset.status !== 'active';
    const hasSoldPrice = asset.soldPrice !== undefined && asset.soldPrice > 0;

    const realizedGainLoss = hasSoldPrice ? (asset.soldPrice! - asset.costBasis) : 0;
    const realizedGainLossPercent = asset.costBasis > 0 ? (realizedGainLoss / asset.costBasis) * 100 : 0;
    const isRealizedGain = realizedGainLoss >= 0;

    const categoryColor = asset.category === 'liquid'
        ? theme.colors.primary
        : asset.category === 'investment'
            ? theme.colors.secondary
            : theme.colors.tertiary;

    return (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => onPress(asset)}
        >
            <Box
                p="lg"
                mb="sm"
                mx="md"
                bg="surface"
                style={[
                    styles.card,
                    {
                        borderRadius: theme.radii.card,
                        shadowColor: theme.colors.shadow,
                        borderLeftWidth: 4,
                        borderLeftColor: categoryColor,
                    },
                    isInactive && { opacity: 0.6 }
                ]}
            >
                {/* Top row: Icon + Name + Tag */}
                <Box row align="center" mb="sm">
                    <Box
                        center
                        style={[
                            styles.iconBox,
                            { backgroundColor: theme.colors.primary + '15' },
                        ]}
                    >
                        <Text style={{ fontSize: 22 }}>{asset.icon || '📦'}</Text>
                    </Box>

                    <Box flex={1} ml="md">
                        <Box row align="center">
                            <Text variant="subheading" weight="bold" color="textHeading" style={{ flex: 1 }}>
                                {asset.name}
                            </Text>
                            <Box
                                style={[
                                    styles.tag,
                                    { backgroundColor: theme.colors.primary + '15' },
                                ]}
                            >
                                <Text
                                    variant="caption"
                                    weight="bold"
                                    style={{ color: theme.colors.primary, fontSize: 10 }}
                                >
                                    {isInactive
                                        ? asset.status.toUpperCase()
                                        : liquidityLabel[asset.liquidityLevel] || 'Unknown'}
                                </Text>
                            </Box>
                        </Box>
                        <Text variant="caption" color="tertiary" style={{ marginTop: 2 }}>
                            {categoryLabel[asset.category] || asset.type}
                        </Text>
                    </Box>
                </Box>

                {/* Value + Gain/Loss row */}
                <Box row justify="space-between" align="flex-end" mb="xs">
                    <Box>
                        <Text variant="caption" color="tertiary" mb="xs">
                            {hasSoldPrice ? 'Sold Price' : 'Current Value'}
                        </Text>
                        <Text variant="title" weight="bold" color="textHeading" style={{ lineHeight: 28 }}>
                            {formatCurrency(hasSoldPrice ? asset.soldPrice! : asset.currentValue)}
                        </Text>
                    </Box>
                    {asset.costBasis > 0 && (
                        <Box style={styles.rightAlign}>
                            <Text
                                variant="caption"
                                weight="bold"
                                style={{
                                    color: isInactive
                                        ? (isRealizedGain ? theme.colors.income : theme.colors.expense)
                                        : (isGain ? theme.colors.income : theme.colors.expense),
                                    fontSize: 13,
                                }}
                            >
                                {isInactive
                                    ? formatGainLoss(realizedGainLoss, realizedGainLossPercent)
                                    : formatGainLoss(asset.unrealizedGainLoss, asset.gainLossPercent)}
                            </Text>
                        </Box>
                    )}
                </Box>

                {/* Bottom row: contextual info */}
                <Box row justify="space-between" align="center">
                    {asset.category === 'investment' && asset.units ? (
                        <Text variant="caption" color="tertiary">
                            {asset.units} units @ {formatCurrency(asset.averageCostPerUnit || 0)} avg
                        </Text>
                    ) : (
                        <Text variant="caption" color="tertiary">
                            Cost basis: {formatCurrency(asset.costBasis)}
                        </Text>
                    )}
                    <Text variant="caption" color="tertiary" style={{ fontSize: 10 }}>
                        {timeSince(asset.lastValuationDate)}
                    </Text>
                </Box>
            </Box>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    iconBox: {
        width: 44,
        height: 44,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tag: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
    },
    rightAlign: {
        alignItems: 'flex-end',
    },
});
