/**
 * Asset Overview
 * 
 * Main container component for the Asset tab on the accounts page.
 * Orchestrates all asset sub-components and manages state.
 * Mirrors LoanOverview.tsx structure.
 */

import { Box, Text } from '@/components/ui';
import { useAssets } from '@/hooks/useAssets';
import { AssetWithSummary } from '@/types/asset';
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import AddAssetSheet from './AddAssetSheet';
import AssetCard from './AssetCard';
import AssetDetailSheet from './AssetDetailSheet';
import EmptyAssetState from './EmptyAssetState';

type AssetViewFilter = 'active' | 'sold' | 'archived';

export default function AssetOverview() {
    const { theme } = useUnistyles();
    const { assets, netWorthSummary, isLoading, createAsset, updateAsset, deleteAsset, addValuation, getValuations } = useAssets();

    const [addSheetVisible, setAddSheetVisible] = useState(false);
    const [detailSheetVisible, setDetailSheetVisible] = useState(false);
    const [selectedAsset, setSelectedAsset] = useState<AssetWithSummary | null>(null);
    const [liquidityFilter, setLiquidityFilter] = useState<AssetViewFilter>('active');

    const filters: { id: AssetViewFilter; label: string }[] = [
        { id: 'active', label: 'Active' },
        { id: 'sold', label: 'Sold/Past' },
        { id: 'archived', label: 'Archived' },
    ];

    const filteredAssets = useMemo(() => {
        return assets.filter(a => (a.status || 'active') === liquidityFilter);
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
                <ActivityIndicator size="large" color={theme.colors.primary} />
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
    const totalDisplayed = liquidityFilter === 'active'
        ? (summary?.totalNetWorth || 0)
        : filteredAssets.reduce((sum, a) => sum + (a.soldPrice || a.currentValue), 0);

    return (
        <>
            {/* Net Worth Summary Card */}
            <Box
                p="xl"
                mx="md"
                mt="md"
                bg="surface"
                style={[
                    styles.summaryCard,
                    {
                        borderRadius: theme.radii.card,
                        shadowColor: theme.colors.shadow,
                        borderWidth: 1,
                        borderColor: theme.colors.border,
                    }
                ]}
            >
                <Box row justify="space-between" align="center">
                    <Box>
                        <Text variant="caption" weight="bold" color="tertiary" style={{ letterSpacing: 1, marginBottom: 4 }}>
                            {liquidityFilter === 'active' ? 'NET EQUITY (ASSETS - LOANS)' : `${filters.find(f => f.id === liquidityFilter)?.label?.toUpperCase()} VALUE`}
                        </Text>
                        <Text variant="display" weight="bold" color="textHeading">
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
                {liquidityFilter === 'active' && summary && (
                    <Box row mt="md" justify="space-between">
                        <Box>
                            <Text variant="caption" color="tertiary" mb="xs">Gross Assets</Text>
                            <Text variant="body" weight="bold" color="textHeading">{formatCurrency(summary.totalAssets)}</Text>
                        </Box>
                        <Box style={{ alignItems: 'flex-end' }}>
                            <Text variant="caption" color="tertiary" mb="xs">Total Liabilities</Text>
                            <Text variant="body" weight="bold" color="expense">{formatCurrency(summary.totalLiabilities)}</Text>
                        </Box>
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
                                    backgroundColor: isActive ? theme.colors.primary : theme.colors.surface,
                                    borderColor: isActive ? theme.colors.primary : theme.colors.border,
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
            {liquidityFilter === 'active' && summary && summary.totalAssets > 0 && (
                <Box mx="md" mt="lg" p="lg" bg="surface" style={{ borderRadius: theme.radii.card, borderWidth: 1, borderColor: theme.colors.border }}>
                    <Text variant="caption" weight="bold" color="tertiary" mb="md" style={{ letterSpacing: 0.5 }}>
                        PORTFOLIO BREAKDOWN
                    </Text>

                    {/* Unified Progress Bar */}
                    <Box style={[styles.unifiedTrack, { backgroundColor: theme.colors.border }]} mb="md">
                        {summary.liquidAssets > 0 && (
                            <View style={[styles.unifiedFill, {
                                backgroundColor: theme.colors.primary,
                                width: `${(summary.liquidAssets / summary.totalAssets) * 100}%`
                            }]} />
                        )}
                        {summary.investmentAssets > 0 && (
                            <View style={[styles.unifiedFill, {
                                backgroundColor: theme.colors.secondary,
                                width: `${(summary.investmentAssets / summary.totalAssets) * 100}%`
                            }]} />
                        )}
                        {summary.physicalAssets > 0 && (
                            <View style={[styles.unifiedFill, {
                                backgroundColor: theme.colors.tertiary,
                                width: `${(summary.physicalAssets / summary.totalAssets) * 100}%`
                            }]} />
                        )}
                    </Box>

                    {/* Legend */}
                    <Box row justify="space-between">
                        <Box style={{ flex: 1 }}>
                            <Box row align="center" mb="xs">
                                <View style={[styles.legendDot, { backgroundColor: theme.colors.primary }]} />
                                <Text variant="caption" weight="medium" color="tertiary" ml="xs">Liquid</Text>
                            </Box>
                            <Text variant="caption" weight="bold" color="textHeading">
                                {Math.round((summary.liquidAssets / summary.totalAssets) * 100)}%
                            </Text>
                        </Box>

                        <Box style={{ flex: 1, alignItems: 'center' }}>
                            <Box row align="center" mb="xs">
                                <View style={[styles.legendDot, { backgroundColor: theme.colors.secondary }]} />
                                <Text variant="caption" weight="medium" color="tertiary" ml="xs">Invest.</Text>
                            </Box>
                            <Text variant="caption" weight="bold" color="textHeading">
                                {Math.round((summary.investmentAssets / summary.totalAssets) * 100)}%
                            </Text>
                        </Box>

                        <Box style={{ flex: 1, alignItems: 'flex-end' }}>
                            <Box row align="center" mb="xs">
                                <View style={[styles.legendDot, { backgroundColor: theme.colors.tertiary }]} />
                                <Text variant="caption" weight="medium" color="tertiary" ml="xs">Physical</Text>
                            </Box>
                            <Text variant="caption" weight="bold" color="textHeading">
                                {Math.round((summary.physicalAssets / summary.totalAssets) * 100)}%
                            </Text>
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
                        No {liquidityFilter} assets found.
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
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 1,
    },
    unifiedTrack: {
        height: 12,
        borderRadius: 6,
        overflow: 'hidden',
        flexDirection: 'row',
    },
    unifiedFill: {
        height: '100%',
    },
    legendDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
});
