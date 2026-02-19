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
                    },
                ]}
            >
                {/* Top row: Icon + Name + Tag */}
                <Box row align="center" mb="sm">
                    <Box
                        center
                        style={[
                            styles.iconBox,
                            { backgroundColor: theme.colors.assetAccentLight },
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
                                    { backgroundColor: theme.colors.assetAccentLight },
                                ]}
                            >
                                <Text
                                    variant="caption"
                                    weight="bold"
                                    style={{ color: theme.colors.assetAccent, fontSize: 10 }}
                                >
                                    {liquidityLabel[asset.liquidityLevel] || 'Unknown'}
                                </Text>
                            </Box>
                        </Box>
                        <Text variant="caption" color="tertiary">
                            {categoryLabel[asset.category] || asset.type}
                        </Text>
                    </Box>
                </Box>

                {/* Value + Gain/Loss row */}
                <Box row justify="space-between" align="flex-end" mb="sm">
                    <Box>
                        <Text variant="caption" color="tertiary">Current Value</Text>
                        <Text variant="subheading" weight="bold" color="textHeading">
                            {formatCurrency(asset.currentValue)}
                        </Text>
                    </Box>
                    {asset.costBasis > 0 && (
                        <Box style={styles.rightAlign}>
                            <Text
                                variant="caption"
                                weight="semibold"
                                style={{
                                    color: isGain ? theme.colors.assetGain : theme.colors.assetLoss,
                                }}
                            >
                                {formatGainLoss(asset.unrealizedGainLoss, asset.gainLossPercent)}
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
