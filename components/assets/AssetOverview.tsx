/**
 * Asset Overview
 * 
 * Main container component for the Asset tab on the accounts page.
 * Orchestrates all asset sub-components and manages state.
 * Mirrors LoanOverview.tsx structure.
 */

import { Box, Text } from '@/components/ui';
import { useAssets } from '@/hooks/useAssets';
import { AssetWithSummary, LiquidityLevel } from '@/types/asset';
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import AddAssetSheet from './AddAssetSheet';
import AssetCard from './AssetCard';
import AssetDetailSheet from './AssetDetailSheet';
import EmptyAssetState from './EmptyAssetState';

type LiquidityFilter = 'all' | LiquidityLevel;

export default function AssetOverview() {
    const { theme } = useUnistyles();
    const { assets, netWorthSummary, isLoading, createAsset, updateAsset, deleteAsset, addValuation, getValuations } = useAssets();

    const [addSheetVisible, setAddSheetVisible] = useState(false);
    const [detailSheetVisible, setDetailSheetVisible] = useState(false);
    const [selectedAsset, setSelectedAsset] = useState<AssetWithSummary | null>(null);
    const [liquidityFilter, setLiquidityFilter] = useState<LiquidityFilter>('all');

    const filters: { id: LiquidityFilter; label: string }[] = [
        { id: 'all', label: 'All' },
        { id: 'liquid', label: 'Liquid' },
        { id: 'semi_liquid', label: 'Semi-liquid' },
        { id: 'illiquid', label: 'Illiquid' },
    ];

    const filteredAssets = useMemo(() => {
        if (liquidityFilter === 'all') return assets;
        return assets.filter(a => a.liquidityLevel === liquidityFilter);
    }, [assets, liquidityFilter]);

    const groupedAssets = useMemo(() => {
        const groups: Record<string, AssetWithSummary[]> = {
            liquid: [],
            investment: [],
            physical: [],
        };
        filteredAssets.forEach(a => {
            if (groups[a.category]) {
                groups[a.category].push(a);
            }
        });
        return groups;
    }, [filteredAssets]);

    const formatCurrency = (amount: number) => {
        return `PKR ${Math.round(amount).toLocaleString()}`;
    };

    const handleAssetPress = (asset: AssetWithSummary) => {
        setSelectedAsset(asset);
        setDetailSheetVisible(true);
    };

    if (isLoading) {
        return (
            <Box center p="xxl">
                <ActivityIndicator size="large" color={theme.colors.assetAccent} />
            </Box>
        );
    }

    if (assets.length === 0) {
        return (
            <>
                <EmptyAssetState onAddAsset={() => setAddSheetVisible(true)} />
                <AddAssetSheet
                    visible={addSheetVisible}
                    onClose={() => setAddSheetVisible(false)}
                    onSave={createAsset}
                />
            </>
        );
    }

    const summary = netWorthSummary;
    const totalDisplayed = liquidityFilter === 'all'
        ? (summary?.totalAssets || 0)
        : filteredAssets.reduce((sum, a) => sum + a.currentValue, 0);

    return (
        <>
            {/* Net Worth Summary Card */}
            <Box
                p="lg"
                mx="md"
                mt="md"
                bg="surface"
                style={[styles.summaryCard, { borderRadius: theme.radii.card, shadowColor: theme.colors.shadow }]}
            >
                <Box row justify="space-between" align="center">
                    <Box>
                        <Text variant="caption" color="tertiary" style={{ letterSpacing: 0.5 }}>
                            {liquidityFilter === 'all' ? 'TOTAL ASSETS' : `${filters.find(f => f.id === liquidityFilter)?.label?.toUpperCase()} ASSETS`}
                        </Text>
                        <Text variant="title" weight="bold" color="textHeading">
                            {formatCurrency(totalDisplayed)}
                        </Text>
                    </Box>
                    <TouchableOpacity
                        onPress={() => setAddSheetVisible(true)}
                        activeOpacity={0.7}
                        style={[styles.addBtn, { backgroundColor: theme.colors.primary }]}
                    >
                        <Ionicons name="add" size={24} color={theme.colors.textOnActiveTab} />
                    </TouchableOpacity>
                </Box>

                {/* Liquid vs Tied Up subtext */}
                {liquidityFilter === 'all' && summary && (
                    <Box row mt="sm">
                        <Text variant="caption" color="tertiary">
                            Liquid: {formatCurrency(summary.liquidAssets)}
                        </Text>
                        <Text variant="caption" color="tertiary" ml="md">
                            Tied up: {formatCurrency(summary.investmentAssets + summary.physicalAssets)}
                        </Text>
                    </Box>
                )}
            </Box>

            {/* Liquidity Filter Pills */}
            <Box row px="md" mt="md" style={styles.filterRow}>
                {filters.map(filter => {
                    const isActive = liquidityFilter === filter.id;
                    return (
                        <TouchableOpacity
                            key={filter.id}
                            onPress={() => setLiquidityFilter(filter.id)}
                            activeOpacity={0.7}
                            style={[
                                styles.filterPill,
                                {
                                    backgroundColor: isActive ? theme.colors.assetAccent : theme.colors.surface,
                                    borderColor: isActive ? theme.colors.assetAccent : theme.colors.border,
                                },
                            ]}
                        >
                            <Text
                                variant="caption"
                                weight={isActive ? 'bold' : 'medium'}
                                style={{
                                    color: isActive ? theme.colors.inverseText : theme.colors.tertiary,
                                    fontSize: 11,
                                }}
                            >
                                {filter.label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </Box>

            {/* Category Breakdown */}
            {liquidityFilter === 'all' && summary && summary.totalAssets > 0 && (
                <Box mx="md" mt="md" p="lg" bg="surface" style={{ borderRadius: theme.radii.card }}>
                    <Text variant="caption" weight="bold" color="textHeading" mb="sm">BREAKDOWN</Text>

                    {/* Liquid */}
                    <Box mb="sm">
                        <Box row justify="space-between" mb="xs">
                            <Text variant="caption" color="tertiary">💧 Liquid</Text>
                            <Text variant="caption" weight="semibold" color="textHeading">
                                {formatCurrency(summary.liquidAssets)} ({Math.round((summary.liquidAssets / summary.totalAssets) * 100)}%)
                            </Text>
                        </Box>
                        <Box style={[styles.progressTrack, { backgroundColor: theme.colors.border }]}>
                            <View style={[styles.progressFill, {
                                backgroundColor: theme.colors.assetLiquid,
                                width: `${Math.round((summary.liquidAssets / summary.totalAssets) * 100)}%`,
                            }]} />
                        </Box>
                    </Box>

                    {/* Investment */}
                    <Box mb="sm">
                        <Box row justify="space-between" mb="xs">
                            <Text variant="caption" color="tertiary">📈 Investments</Text>
                            <Text variant="caption" weight="semibold" color="textHeading">
                                {formatCurrency(summary.investmentAssets)} ({Math.round((summary.investmentAssets / summary.totalAssets) * 100)}%)
                            </Text>
                        </Box>
                        <Box style={[styles.progressTrack, { backgroundColor: theme.colors.border }]}>
                            <View style={[styles.progressFill, {
                                backgroundColor: theme.colors.assetAccent,
                                width: `${Math.round((summary.investmentAssets / summary.totalAssets) * 100)}%`,
                            }]} />
                        </Box>
                    </Box>

                    {/* Physical */}
                    <Box mb="xs">
                        <Box row justify="space-between" mb="xs">
                            <Text variant="caption" color="tertiary">🏠 Physical</Text>
                            <Text variant="caption" weight="semibold" color="textHeading">
                                {formatCurrency(summary.physicalAssets)} ({Math.round((summary.physicalAssets / summary.totalAssets) * 100)}%)
                            </Text>
                        </Box>
                        <Box style={[styles.progressTrack, { backgroundColor: theme.colors.border }]}>
                            <View style={[styles.progressFill, {
                                backgroundColor: theme.colors.assetPhysical,
                                width: `${Math.round((summary.physicalAssets / summary.totalAssets) * 100)}%`,
                            }]} />
                        </Box>
                    </Box>
                </Box>
            )}

            {/* Grouped Asset List */}
            {Object.entries(groupedAssets).map(([category, categoryAssets]) => {
                if (categoryAssets.length === 0) return null;
                const categoryLabels: Record<string, string> = {
                    liquid: '💧 Liquid Assets',
                    investment: '📈 Investments',
                    physical: '🏠 Physical Assets',
                };
                return (
                    <Box key={category} mt="md">
                        <Text
                            variant="caption"
                            weight="bold"
                            color="tertiary"
                            ml="lg"
                            mb="sm"
                            style={{ letterSpacing: 0.5 }}
                        >
                            {categoryLabels[category] || category.toUpperCase()}
                        </Text>
                        {categoryAssets.map(asset => (
                            <AssetCard
                                key={asset.id}
                                asset={asset}
                                onPress={handleAssetPress}
                            />
                        ))}
                    </Box>
                );
            })}

            {/* No results for current filter */}
            {filteredAssets.length === 0 && (
                <Box center p="xxl">
                    <Text color="tertiary" center>
                        No {liquidityFilter !== 'all' ? liquidityFilter.replace('_', '-') : ''} assets found.
                    </Text>
                </Box>
            )}

            {/* Bottom Sheets */}
            <AddAssetSheet
                visible={addSheetVisible}
                onClose={() => setAddSheetVisible(false)}
                onSave={createAsset}
            />

            <AssetDetailSheet
                visible={detailSheetVisible}
                onClose={() => setDetailSheetVisible(false)}
                asset={selectedAsset}
                onUpdate={updateAsset}
                onDelete={deleteAsset}
                onAddValuation={addValuation}
                onGetValuations={getValuations}
            />
        </>
    );
}

const styles = StyleSheet.create({
    summaryCard: {
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    addBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    filterRow: {
        gap: 6,
    },
    filterPill: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
    },
    progressTrack: {
        height: 6,
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 3,
    },
});
