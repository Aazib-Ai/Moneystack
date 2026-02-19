/**
 * Asset Detail Sheet
 * 
 * Full detail view for a single asset.
 * Shows value, cost basis, gain/loss, share of net worth,
 * valuation history, and action buttons.
 * Mirrors LoanDetailSheet.tsx pattern.
 */

import { Box, Text } from '@/components/ui';
import {
    AddValuationInput,
    AssetValuation,
    AssetWithSummary,
    UpdateAssetInput,
} from '@/types/asset';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
} from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface AssetDetailSheetProps {
    visible: boolean;
    onClose: () => void;
    asset: AssetWithSummary | null;
    onUpdate: (id: string, input: UpdateAssetInput) => Promise<void>;
    onDelete: (id: string) => Promise<void>;
    onAddValuation: (input: AddValuationInput) => Promise<any>;
    onGetValuations: (assetId: string) => Promise<AssetValuation[]>;
}

export default function AssetDetailSheet({
    visible,
    onClose,
    asset,
    onUpdate,
    onDelete,
    onAddValuation,
    onGetValuations,
}: AssetDetailSheetProps) {
    const { theme } = useUnistyles();
    const [valuations, setValuations] = useState<AssetValuation[]>([]);
    const [showAddValue, setShowAddValue] = useState(false);
    const [newValue, setNewValue] = useState('');
    const [newNote, setNewNote] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const loadValuations = useCallback(async () => {
        if (!asset) return;
        try {
            const data = await onGetValuations(asset.id);
            setValuations(data);
        } catch (error) {
            console.error('Failed to load valuations:', error);
        }
    }, [asset, onGetValuations]);

    useEffect(() => {
        if (visible && asset) {
            loadValuations();
        }
    }, [visible, asset, loadValuations]);

    if (!asset) return null;

    const formatCurrency = (amount: number) => {
        return `PKR ${Math.round(amount).toLocaleString()}`;
    };

    const formatDate = (timestamp: number) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const isGain = asset.unrealizedGainLoss >= 0;

    const handleAddValuation = async () => {
        const val = parseFloat(newValue);
        if (isNaN(val) || val < 0) return;
        setIsSaving(true);

        try {
            await onAddValuation({
                assetId: asset.id,
                value: val,
                note: newNote.trim() || undefined,
            });
            setNewValue('');
            setNewNote('');
            setShowAddValue(false);
            await loadValuations();
        } catch (error) {
            console.error('Failed to add valuation:', error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = () => {
        Alert.alert(
            'Delete Asset',
            `Are you sure you want to delete "${asset.name}"? This will also remove all valuation history.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await onDelete(asset.id);
                            onClose();
                        } catch (error) {
                            console.error('Failed to delete asset:', error);
                        }
                    },
                },
            ]
        );
    };

    const liquidityLabel: Record<string, string> = {
        liquid: 'Liquid',
        semi_liquid: 'Semi-liquid',
        illiquid: 'Illiquid',
    };

    const categoryLabel: Record<string, string> = {
        liquid: '💧 Liquid Asset',
        investment: '📈 Investment',
        physical: '🏠 Physical Asset',
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={onClose}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1, backgroundColor: theme.colors.background }}
            >
                {/* Header */}
                <Box row justify="space-between" align="center" p="lg" bg="surface">
                    <TouchableOpacity onPress={onClose}>
                        <Text variant="body" color="tertiary">Close</Text>
                    </TouchableOpacity>
                    <Text variant="subheading" weight="bold" color="textHeading">
                        Asset Detail
                    </Text>
                    <TouchableOpacity onPress={handleDelete}>
                        <Ionicons name="trash-outline" size={22} color={theme.colors.error} />
                    </TouchableOpacity>
                </Box>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {/* Hero Section */}
                    <Box center p="xl" bg="surface" mx="md" mt="md" style={{ borderRadius: theme.radii.card }}>
                        <Box
                            center
                            style={[styles.heroIcon, { backgroundColor: theme.colors.assetAccentLight }]}
                        >
                            <Text style={{ fontSize: 40 }}>{asset.icon}</Text>
                        </Box>
                        <Text variant="heading" weight="bold" color="textHeading" mt="sm">
                            {asset.name}
                        </Text>
                        <Box row mt="xs">
                            <Box style={[styles.tag, { backgroundColor: theme.colors.assetAccentLight }]}>
                                <Text variant="caption" weight="semibold" style={{ color: theme.colors.assetAccent }}>
                                    {categoryLabel[asset.category] || asset.type}
                                </Text>
                            </Box>
                            <Box style={[styles.tag, { backgroundColor: theme.colors.border, marginLeft: 6 }]}>
                                <Text variant="caption" weight="semibold" color="tertiary">
                                    {liquidityLabel[asset.liquidityLevel]}
                                </Text>
                            </Box>
                        </Box>

                        {/* Big Value */}
                        <Text variant="display" weight="bold" color="textHeading" mt="lg">
                            {formatCurrency(asset.currentValue)}
                        </Text>

                        {/* Gain/Loss */}
                        {asset.costBasis > 0 && (
                            <Box row align="center" mt="xs">
                                <Ionicons
                                    name={isGain ? 'trending-up' : 'trending-down'}
                                    size={16}
                                    color={isGain ? theme.colors.assetGain : theme.colors.assetLoss}
                                />
                                <Text
                                    variant="body"
                                    weight="semibold"
                                    ml="xs"
                                    style={{
                                        color: isGain ? theme.colors.assetGain : theme.colors.assetLoss,
                                    }}
                                >
                                    {isGain ? '+' : ''}{formatCurrency(asset.unrealizedGainLoss)} ({isGain ? '+' : ''}{asset.gainLossPercent.toFixed(1)}%)
                                </Text>
                            </Box>
                        )}
                    </Box>

                    {/* Details Section */}
                    <Box mx="md" mt="md" p="lg" bg="surface" style={{ borderRadius: theme.radii.card }}>
                        <Text variant="caption" weight="bold" color="textHeading" mb="sm" style={{ letterSpacing: 0.5 }}>
                            DETAILS
                        </Text>

                        <Box row justify="space-between" py="sm">
                            <Text variant="body" color="tertiary">Cost Basis</Text>
                            <Text variant="body" weight="semibold" color="textHeading">
                                {formatCurrency(asset.costBasis)}
                            </Text>
                        </Box>

                        <Box row justify="space-between" py="sm">
                            <Text variant="body" color="tertiary">Share of Net Worth</Text>
                            <Text variant="body" weight="semibold" color="textHeading">
                                {asset.shareOfNetWorth.toFixed(1)}%
                            </Text>
                        </Box>

                        {asset.units && (
                            <Box row justify="space-between" py="sm">
                                <Text variant="body" color="tertiary">Units</Text>
                                <Text variant="body" weight="semibold" color="textHeading">
                                    {asset.units}
                                </Text>
                            </Box>
                        )}

                        {asset.averageCostPerUnit && (
                            <Box row justify="space-between" py="sm">
                                <Text variant="body" color="tertiary">Avg Cost/Unit</Text>
                                <Text variant="body" weight="semibold" color="textHeading">
                                    {formatCurrency(asset.averageCostPerUnit)}
                                </Text>
                            </Box>
                        )}

                        {asset.purchasePrice && (
                            <Box row justify="space-between" py="sm">
                                <Text variant="body" color="tertiary">Purchase Price</Text>
                                <Text variant="body" weight="semibold" color="textHeading">
                                    {formatCurrency(asset.purchasePrice)}
                                </Text>
                            </Box>
                        )}

                        {asset.purchaseDate && (
                            <Box row justify="space-between" py="sm">
                                <Text variant="body" color="tertiary">Purchase Date</Text>
                                <Text variant="body" weight="semibold" color="textHeading">
                                    {formatDate(asset.purchaseDate)}
                                </Text>
                            </Box>
                        )}
                    </Box>

                    {/* Valuation History */}
                    <Box mx="md" mt="md" p="lg" bg="surface" style={{ borderRadius: theme.radii.card }}>
                        <Box row justify="space-between" align="center" mb="sm">
                            <Text variant="caption" weight="bold" color="textHeading" style={{ letterSpacing: 0.5 }}>
                                VALUATION HISTORY
                            </Text>
                            <TouchableOpacity
                                onPress={() => setShowAddValue(!showAddValue)}
                                activeOpacity={0.7}
                            >
                                <Box row align="center">
                                    <Ionicons name="add-circle" size={20} color={theme.colors.assetAccent} />
                                    <Text variant="caption" weight="bold" ml="xs" style={{ color: theme.colors.assetAccent }}>
                                        Update
                                    </Text>
                                </Box>
                            </TouchableOpacity>
                        </Box>

                        {/* Add Valuation Inline Form */}
                        {showAddValue && (
                            <Box
                                p="md"
                                mb="md"
                                style={{
                                    borderRadius: theme.radii.input,
                                    backgroundColor: theme.colors.assetAccentLight,
                                }}
                            >
                                <Text variant="caption" weight="bold" color="textHeading" mb="xs">
                                    New Value (PKR)
                                </Text>
                                <TextInput
                                    value={newValue}
                                    onChangeText={setNewValue}
                                    placeholder="Current value"
                                    keyboardType="numeric"
                                    placeholderTextColor={theme.colors.tertiary}
                                    style={[
                                        styles.input,
                                        {
                                            backgroundColor: theme.colors.surface,
                                            borderColor: theme.colors.border,
                                            color: theme.colors.textHeading,
                                            fontFamily: theme.typography.fontFamily.medium,
                                        },
                                    ]}
                                />
                                <TextInput
                                    value={newNote}
                                    onChangeText={setNewNote}
                                    placeholder="Note (optional)"
                                    placeholderTextColor={theme.colors.tertiary}
                                    style={[
                                        styles.input,
                                        {
                                            backgroundColor: theme.colors.surface,
                                            borderColor: theme.colors.border,
                                            color: theme.colors.textHeading,
                                            fontFamily: theme.typography.fontFamily.medium,
                                            marginTop: 8,
                                        },
                                    ]}
                                />
                                <TouchableOpacity
                                    onPress={handleAddValuation}
                                    disabled={isSaving || !newValue}
                                    activeOpacity={0.8}
                                    style={[
                                        styles.saveBtn,
                                        {
                                            backgroundColor: newValue ? theme.colors.assetAccent : theme.colors.border,
                                            marginTop: 12,
                                        },
                                    ]}
                                >
                                    <Text variant="caption" weight="bold" style={{ color: theme.colors.inverseText }}>
                                        {isSaving ? 'Saving...' : 'Save Valuation'}
                                    </Text>
                                </TouchableOpacity>
                            </Box>
                        )}

                        {/* Valuation List */}
                        {valuations.length === 0 ? (
                            <Text variant="body" color="tertiary" center style={{ paddingVertical: 16 }}>
                                No valuation history yet.
                            </Text>
                        ) : (
                            valuations.map((val, index) => (
                                <Box
                                    key={val.id}
                                    row
                                    justify="space-between"
                                    align="center"
                                    py="sm"
                                    style={index < valuations.length - 1 ? {
                                        borderBottomWidth: 1,
                                        borderBottomColor: theme.colors.border,
                                    } : undefined}
                                >
                                    <Box>
                                        <Text variant="body" weight="semibold" color="textHeading">
                                            {formatCurrency(val.value)}
                                        </Text>
                                        {val.note && (
                                            <Text variant="caption" color="tertiary">{val.note}</Text>
                                        )}
                                    </Box>
                                    <Box style={styles.rightAlign}>
                                        <Text variant="caption" color="tertiary">
                                            {formatDate(val.date)}
                                        </Text>
                                        <Text variant="caption" color="tertiary" style={{ fontSize: 10 }}>
                                            {val.source}
                                        </Text>
                                    </Box>
                                </Box>
                            ))
                        )}
                    </Box>

                    <Box height={60} />
                </ScrollView>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    scrollContent: {
        paddingBottom: 40,
    },
    heroIcon: {
        width: 80,
        height: 80,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tag: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    input: {
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 16,
        height: 44,
        fontSize: 15,
    },
    saveBtn: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 999,
    },
    rightAlign: {
        alignItems: 'flex-end',
    },
});
