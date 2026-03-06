/**
 * Asset Detail Sheet
 * 
 * Full detail view for a single asset.
 * Shows value, cost basis, gain/loss, share of net worth,
 * valuation history, and action buttons.
 * Mirrors LoanDetailSheet.tsx pattern.
 */

import { Box, Input, Text } from '@/components/ui';
import { useLoans } from '@/hooks/useLoans';
import {
    AddValuationInput,
    AssetValuation,
    AssetWithSummary,
    UpdateAssetInput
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
    TouchableOpacity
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

    // Advanced Management State
    const { loans } = useLoans();
    const [showSellDialog, setShowSellDialog] = useState(false);
    const [soldPriceInput, setSoldPriceInput] = useState('');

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

    const handleSellAsset = async () => {
        const val = parseFloat(soldPriceInput);
        if (isNaN(val)) return;
        setIsSaving(true);
        try {
            await onUpdate(asset.id, {
                status: 'sold',
                soldPrice: val,
                currentValue: val // The final value realized
            });
            setShowSellDialog(false);
        } catch (error) {
            console.error('Failed to sell asset:', error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleRestoreAsset = async () => {
        setIsSaving(true);
        try {
            await onUpdate(asset.id, {
                status: 'active',
                soldPrice: undefined
            });
        } catch (error) {
            console.error('Failed to restore asset:', error);
        } finally {
            setIsSaving(false);
        }
    };

    const linkedLoan = asset.linkedLoanId ? loans.find(l => l.id === asset.linkedLoanId) : null;
    const isInactive = asset.status !== 'active';
    const netEquity = asset.currentValue - (linkedLoan?.remainingBalance || 0);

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
                            style={[styles.heroIcon, { backgroundColor: theme.colors.primary + '15' }]}
                        >
                            <Text style={{ fontSize: 40 }}>{asset.icon}</Text>
                        </Box>
                        <Text variant="heading" weight="bold" color="textHeading" mt="sm">
                            {asset.name}
                        </Text>
                        <Box row mt="xs">
                            <Box style={[styles.tag, { backgroundColor: theme.colors.primary + '15' }]}>
                                <Text variant="caption" weight="semibold" style={{ color: theme.colors.primary }}>
                                    {categoryLabel[asset.category] || asset.type}
                                </Text>
                            </Box>
                            {isInactive && (
                                <Box style={[styles.tag, { backgroundColor: theme.colors.border, marginLeft: 6 }]}>
                                    <Text variant="caption" weight="bold" color="tertiary">
                                        {asset.status.toUpperCase()}
                                    </Text>
                                </Box>
                            )}
                        </Box>

                        {/* Big Value */}
                        <Text variant="display" weight="bold" color="textHeading" mt="lg">
                            {formatCurrency(isInactive && asset.soldPrice !== undefined ? asset.soldPrice : asset.currentValue)}
                        </Text>
                        <Text variant="caption" color="tertiary" mt="xs">
                            {isInactive ? 'Realized Value' : 'Gross Value'}
                        </Text>

                        {/* Gain/Loss */}
                        {asset.costBasis > 0 && (
                            <Box row align="center" mt="sm">
                                <Ionicons
                                    name={isGain ? 'trending-up' : 'trending-down'}
                                    size={16}
                                    color={isGain ? theme.colors.income : theme.colors.expense}
                                />
                                <Text
                                    variant="body"
                                    weight="semibold"
                                    ml="xs"
                                    style={{
                                        color: isGain ? theme.colors.income : theme.colors.expense,
                                    }}
                                >
                                    {isGain ? '+' : ''}{formatCurrency(asset.unrealizedGainLoss)} ({isGain ? '+' : ''}{asset.gainLossPercent.toFixed(1)}%)
                                </Text>
                            </Box>
                        )}
                    </Box>

                    {/* Action Dashboard */}
                    <Box px="md" mt="md">
                        <Box row style={{ gap: 12 }}>
                            {isInactive ? (
                                <TouchableOpacity
                                    onPress={handleRestoreAsset}
                                    activeOpacity={0.7}
                                    style={[styles.actionBtn, { backgroundColor: theme.colors.surface, flex: 1, borderColor: theme.colors.border, borderWidth: 1 }]}
                                    disabled={isSaving}
                                >
                                    <Ionicons name="refresh" size={20} color={theme.colors.primary} />
                                    <Text variant="caption" weight="bold" color="primary" mt="xs">Restore to Active</Text>
                                </TouchableOpacity>
                            ) : (
                                <>
                                    <TouchableOpacity
                                        onPress={() => setShowSellDialog(true)}
                                        activeOpacity={0.7}
                                        style={[styles.actionBtn, { backgroundColor: theme.colors.surface, flex: 1, borderColor: theme.colors.border, borderWidth: 1 }]}
                                    >
                                        <Ionicons name="cash-outline" size={20} color={theme.colors.textHeading} />
                                        <Text variant="caption" weight="bold" color="textHeading" mt="xs">Mark as Sold</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={() => setShowAddValue(true)}
                                        activeOpacity={0.7}
                                        style={[styles.actionBtn, { backgroundColor: theme.colors.primary, flex: 1 }]}
                                    >
                                        <Ionicons name="trending-up" size={20} color={theme.colors.textOnActiveTab} />
                                        <Text variant="caption" weight="bold" style={{ color: theme.colors.textOnActiveTab }} mt="xs">Update Value</Text>
                                    </TouchableOpacity>
                                </>
                            )}
                        </Box>
                    </Box>

                    {/* Sell Dialog Inline */}
                    {showSellDialog && (
                        <Box px="md" mt="md">
                            <Box p="lg" bg="surface" style={{ borderRadius: theme.radii.card, borderColor: theme.colors.border, borderWidth: 1 }}>
                                <Text variant="subheading" weight="bold" color="textHeading" mb="sm">Mark {asset.name} as Sold</Text>
                                <Input
                                    label="Final Sale Price (PKR)"
                                    value={soldPriceInput}
                                    onChangeText={setSoldPriceInput}
                                    placeholder="e.g. 50000"
                                    keyboardType="numeric"
                                />
                                <Box row justify="flex-end" style={{ gap: 12 }}>
                                    <TouchableOpacity onPress={() => setShowSellDialog(false)} style={{ padding: 12 }}>
                                        <Text variant="body" weight="medium" color="tertiary">Cancel</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        onPress={handleSellAsset}
                                        disabled={!soldPriceInput || isSaving}
                                        style={[styles.smallBtn, { backgroundColor: theme.colors.primary, opacity: (!soldPriceInput || isSaving) ? 0.5 : 1 }]}
                                    >
                                        <Text variant="body" weight="bold" style={{ color: theme.colors.textOnActiveTab }}>Confirm Sale</Text>
                                    </TouchableOpacity>
                                </Box>
                            </Box>
                        </Box>
                    )}

                    {/* Details Section */}
                    <Box mx="md" mt="md" p="lg" bg="surface" style={{ borderRadius: theme.radii.card }}>
                        <Text variant="caption" weight="bold" color="tertiary" mb="sm" style={{ letterSpacing: 0.5 }}>
                            FINANCIAL DETAILS
                        </Text>

                        {/* Two-column grid style layout for key metrics */}
                        <Box row style={{ flexWrap: 'wrap', gap: 16 }} mb="md">
                            <Box style={{ flexBasis: '45%' }}>
                                <Text variant="caption" color="tertiary" mb={2}>Cost Basis</Text>
                                <Text variant="body" weight="bold" color="textHeading">{formatCurrency(asset.costBasis)}</Text>
                            </Box>
                            <Box style={{ flexBasis: '45%' }}>
                                <Text variant="caption" color="tertiary" mb={2}>% of Net Worth</Text>
                                <Text variant="body" weight="bold" color="textHeading">{asset.shareOfNetWorth.toFixed(1)}%</Text>
                            </Box>

                            {linkedLoan && (
                                <>
                                    <Box style={{ flexBasis: '100%', height: 1, backgroundColor: theme.colors.border, marginVertical: 4 }} />
                                    <Box style={{ flexBasis: '45%' }}>
                                        <Text variant="caption" color="tertiary" mb={2}>Linked Liability</Text>
                                        <Text variant="body" weight="bold" color="expense">-{formatCurrency(linkedLoan.remainingBalance)}</Text>
                                    </Box>
                                    <Box style={{ flexBasis: '45%' }}>
                                        <Text variant="caption" color="tertiary" mb={2}>True Net Equity</Text>
                                        <Text variant="body" weight="bold" color="textHeading">{formatCurrency(netEquity)}</Text>
                                    </Box>
                                    <Box style={{ flexBasis: '100%', height: 1, backgroundColor: theme.colors.border, marginVertical: 4 }} />
                                </>
                            )}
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
                            <Text variant="caption" weight="bold" color="tertiary" style={{ letterSpacing: 0.5 }}>
                                VALUATION TIMELINE
                            </Text>
                        </Box>

                        {/* Add Valuation Inline Form */}
                        {showAddValue && (
                            <Box
                                p="md"
                                mb="md"
                                style={{
                                    borderRadius: theme.radii.input,
                                    backgroundColor: theme.colors.primary + '15',
                                }}
                            >
                                <Input
                                    label="New Value (PKR)"
                                    value={newValue}
                                    onChangeText={setNewValue}
                                    placeholder="Current value"
                                    noMargin
                                />
                                <Input
                                    label="Note (optional)"
                                    value={newNote}
                                    onChangeText={setNewNote}
                                    placeholder="e.g. End of year valuation"
                                />
                                <TouchableOpacity
                                    onPress={handleAddValuation}
                                    disabled={isSaving || !newValue}
                                    activeOpacity={0.8}
                                    style={[
                                        styles.saveBtn,
                                        {
                                            backgroundColor: newValue ? theme.colors.primary : theme.colors.border,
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
                                <Box key={val.id} row style={{ minHeight: 60 }}>
                                    {/* Timeline graphics */}
                                    <Box style={{ width: 24, alignItems: 'center' }} mr="sm">
                                        <Box style={[styles.timelineDot, { backgroundColor: index === 0 ? theme.colors.primary : theme.colors.border }]} />
                                        {index < valuations.length - 1 && (
                                            <Box style={[styles.timelineLine, { backgroundColor: theme.colors.border }]} />
                                        )}
                                    </Box>

                                    {/* Content */}
                                    <Box flex={1} pb="md">
                                        <Box row justify="space-between" align="center">
                                            <Text variant="body" weight="bold" color={index === 0 ? "textHeading" : "tertiary"}>
                                                {formatCurrency(val.value)}
                                            </Text>
                                            <Text variant="caption" color="tertiary">
                                                {formatDate(val.date)}
                                            </Text>
                                        </Box>
                                        {val.note && (
                                            <Text variant="caption" color="tertiary" mt={2}>{val.note}</Text>
                                        )}
                                        <Text variant="caption" style={{ color: theme.colors.border, fontSize: 10, marginTop: 4 }}>
                                            {val.source.toUpperCase()}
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
    actionBtn: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        borderRadius: 16,
    },
    smallBtn: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 8,
    },
    timelineDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginTop: 6,
        zIndex: 1,
    },
    timelineLine: {
        width: 2,
        flex: 1,
        marginTop: -4,
        marginBottom: -8,
        zIndex: 0,
    },
});
