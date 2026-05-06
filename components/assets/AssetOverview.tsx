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
import { ActivityIndicator, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import { DebtSparkline } from '../loans/DebtSparkline';
import AddAssetSheet from './AddAssetSheet';
import AssetCard from './AssetCard';
import AssetDetailSheet from './AssetDetailSheet';
import EmptyAssetState from './EmptyAssetState';

type AssetViewFilter = 'active' | 'sold' | 'archived';

export default function AssetOverview() {
    const { theme } = useUnistyles();
    const { 
        assets, 
        netWorthSummary, 
        netWorthHistory, 
        isLoading, 
        refresh, 
        createAsset, 
        updateAsset, 
        deleteAsset, 
        addValuation, 
        getValuations 
    } = useAssets();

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

    const historyData = netWorthHistory.map(p => p.netWorth);

    return (
        <Box flex={1}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* ── Net Worth Summary Card ── */}
                <Box 
                    bg="surface" 
                    mx="md" 
                    mt="md" 
                    style={{ 
                        borderRadius: theme.radii.card, 
                        overflow: 'hidden', 
                        borderWidth: 1, 
                        borderColor: theme.colors.border 
                    }}
                >
                    <Box p="lg">
                        <Box row justify="space-between" align="center" mb="xs">
                            <Text 
                                variant="caption" 
                                color="tertiary" 
                                weight="bold" 
                                style={{ letterSpacing: 1, textTransform: 'uppercase' }}
                            >
                                Net Worth Trajectory
                            </Text>
                            <TouchableOpacity onPress={refresh}>
                                <Ionicons name="refresh" size={16} color={theme.colors.tertiary} />
                            </TouchableOpacity>
                        </Box>
                        
                        <Text variant="display" weight="bold" color="primary">
                            {formatCurrency(netWorthSummary?.totalNetWorth || 0)}
                        </Text>

                        <Box row align="center" mt="xs">
                            <Ionicons name="trending-up" size={12} color={theme.colors.income} />
                            <Text color="income" variant="caption" weight="medium" ml="xs">
                                +2.4% this month
                            </Text>
                        </Box>
                    </Box>

                    {/* Trajectory Graph */}
                    <Box height={100} width="100%">
                        {historyData.length > 1 ? (
                            <DebtSparkline 
                                data={historyData} 
                                width={400} 
                                height={100} 
                                color={theme.colors.primary} 
                            />
                        ) : (
                            <Box height={100} center>
                                <Text variant="caption" color="textBody" style={{ opacity: 0.5 }}>Building history...</Text>
                            </Box>
                        )}
                    </Box>

                    {/* Sub-metrics Grid */}
                    <Box 
                        row 
                        p="lg" 
                        style={{ 
                            borderTopWidth: 1, 
                            borderTopColor: theme.colors.border,
                            backgroundColor: theme.colors.surface 
                        }}
                    >
                        <Box flex={1}>
                            <Text color="tertiary" variant="caption" weight="bold" style={{ letterSpacing: 0.5, textTransform: 'uppercase' }}>Assets</Text>
                            <Text variant="subheading" weight="bold" color="textHeading" mt="xs">
                                {formatCurrency(netWorthSummary?.totalAssets || 0)}
                            </Text>
                        </Box>
                        
                        <Box flex={1} style={{ borderLeftWidth: 1, borderLeftColor: theme.colors.border, paddingLeft: theme.spacing.lg }}>
                            <Text color="tertiary" variant="caption" weight="bold" style={{ letterSpacing: 0.5, textTransform: 'uppercase' }}>Liabilities</Text>
                            <Text variant="subheading" weight="bold" color="expense" mt="xs">
                                {formatCurrency(netWorthSummary?.totalLiabilities || 0)}
                            </Text>
                        </Box>

                        <Box flex={1} style={{ borderLeftWidth: 1, borderLeftColor: theme.colors.border, paddingLeft: theme.spacing.lg }}>
                            <Text color="tertiary" variant="caption" weight="bold" style={{ letterSpacing: 0.5, textTransform: 'uppercase' }}>Liquid</Text>
                            <Text variant="subheading" weight="bold" color="income" mt="xs">
                                {formatCurrency(netWorthSummary?.liquidAssets || 0)}
                            </Text>
                        </Box>
                    </Box>
                </Box>

                {/* ── Liquidity Filter Pills ── */}
                <Box row px="md" mt="md" gap="sm">
                    {filters.map(filter => {
                        const isActive = liquidityFilter === filter.id;
                        return (
                            <TouchableOpacity
                                key={filter.id}
                                onPress={() => setLiquidityFilter(filter.id)}
                                activeOpacity={0.7}
                                style={{
                                    flex: 1,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    paddingVertical: 10,
                                    borderRadius: 12,
                                    borderWidth: 1,
                                    backgroundColor: isActive ? theme.colors.primary : theme.colors.surface,
                                    borderColor: isActive ? theme.colors.primary : theme.colors.border,
                                }}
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

                {/* ── Portfolio Breakdown ── */}
                {liquidityFilter === 'active' && netWorthSummary && netWorthSummary.totalAssets > 0 && (
                    <Box 
                        mx="md" 
                        mt="lg" 
                        p="lg" 
                        bg="surface" 
                        style={{ borderRadius: theme.radii.card, borderWidth: 1, borderColor: theme.colors.border }}
                    >
                        <Text variant="caption" weight="bold" color="tertiary" mb="md" style={{ letterSpacing: 0.5 }}>
                            PORTFOLIO BREAKDOWN
                        </Text>

                        {/* Unified Progress Bar */}
                        <Box style={styles.unifiedTrack} bg="border" mb="md">
                            {netWorthSummary.liquidAssets > 0 && (
                                <View style={[styles.unifiedFill, {
                                    backgroundColor: theme.colors.primary,
                                    width: `${(netWorthSummary.liquidAssets / netWorthSummary.totalAssets) * 100}%`
                                }]} />
                            )}
                            {netWorthSummary.investmentAssets > 0 && (
                                <View style={[styles.unifiedFill, {
                                    backgroundColor: theme.colors.secondary,
                                    width: `${(netWorthSummary.investmentAssets / netWorthSummary.totalAssets) * 100}%`
                                }]} />
                            )}
                            {netWorthSummary.physicalAssets > 0 && (
                                <View style={[styles.unifiedFill, {
                                    backgroundColor: theme.colors.tertiary,
                                    width: `${(netWorthSummary.physicalAssets / netWorthSummary.totalAssets) * 100}%`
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
                                    {netWorthSummary.totalAssets > 0 ? Math.round((netWorthSummary.liquidAssets / netWorthSummary.totalAssets) * 100) : 0}%
                                </Text>
                            </Box>

                            <Box style={{ flex: 1, alignItems: 'center' }}>
                                <Box row align="center" mb="xs">
                                    <View style={[styles.legendDot, { backgroundColor: theme.colors.secondary }]} />
                                    <Text variant="caption" weight="medium" color="tertiary" ml="xs">Invest.</Text>
                                </Box>
                                <Text variant="caption" weight="bold" color="textHeading">
                                    {netWorthSummary.totalAssets > 0 ? Math.round((netWorthSummary.investmentAssets / netWorthSummary.totalAssets) * 100) : 0}%
                                </Text>
                            </Box>

                            <Box style={{ flex: 1, alignItems: 'flex-end' }}>
                                <Box row align="center" mb="xs">
                                    <View style={[styles.legendDot, { backgroundColor: theme.colors.tertiary }]} />
                                    <Text variant="caption" weight="medium" color="tertiary" ml="xs">Physical</Text>
                                </Box>
                                <Text variant="caption" weight="bold" color="textHeading">
                                    {netWorthSummary.totalAssets > 0 ? Math.round((netWorthSummary.physicalAssets / netWorthSummary.totalAssets) * 100) : 0}%
                                </Text>
                            </Box>
                        </Box>
                    </Box>
                )}

                {/* ── Grouped Asset List ── */}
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
                                    asset={asset as any}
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

                <Box height={100} />
            </ScrollView>

            <TouchableOpacity 
                style={[styles.fab, { backgroundColor: theme.colors.primary }]}
                onPress={() => setAddSheetVisible(true)}
            >
                <Ionicons name="add" size={30} color={theme.colors.inverseText} />
            </TouchableOpacity>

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
        </Box>
    );
}

const styles = StyleSheet.create({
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
    fab: {
        position: 'absolute',
        bottom: 24,
        right: 24,
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    }
});
