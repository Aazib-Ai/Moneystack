/**
 * Add Asset Sheet
 * 
 * Bottom sheet for adding a new asset.
 * Step 1: Pick a template (Cash, Bank, Investment, Property, etc.)
 * Step 2: Fill in required fields based on template.
 * Step 3: Confirm and save.
 * Mirrors AddLoanSheet.tsx pattern.
 */

import { Box, Text } from '@/components/ui';
import { ASSET_TEMPLATES, AssetTemplate, CreateAssetInput } from '@/types/asset';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
} from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface AddAssetSheetProps {
    visible: boolean;
    onClose: () => void;
    onSave: (input: CreateAssetInput) => Promise<any>;
}

type Step = 'template' | 'fields' | 'confirm';

export default function AddAssetSheet({ visible, onClose, onSave }: AddAssetSheetProps) {
    const { theme } = useUnistyles();

    const [step, setStep] = useState<Step>('template');
    const [selectedTemplate, setSelectedTemplate] = useState<AssetTemplate | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    // Form fields
    const [name, setName] = useState('');
    const [currentValue, setCurrentValue] = useState('');
    const [costBasis, setCostBasis] = useState('');
    const [units, setUnits] = useState('');
    const [purchasePrice, setPurchasePrice] = useState('');

    const resetForm = () => {
        setStep('template');
        setSelectedTemplate(null);
        setName('');
        setCurrentValue('');
        setCostBasis('');
        setUnits('');
        setPurchasePrice('');
        setIsSaving(false);
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    const handleTemplateSelect = (template: AssetTemplate) => {
        setSelectedTemplate(template);
        setStep('fields');
    };

    const handleFieldsNext = () => {
        if (!name.trim()) return;
        setStep('confirm');
    };

    const handleSave = async () => {
        if (!selectedTemplate || !name.trim()) return;
        setIsSaving(true);

        try {
            const value = parseFloat(currentValue) || 0;
            const cost = parseFloat(costBasis) || value;

            const input: CreateAssetInput = {
                name: name.trim(),
                type: selectedTemplate.id,
                category: selectedTemplate.category,
                icon: selectedTemplate.icon,
                liquidityLevel: selectedTemplate.defaultLiquidity,
                currentValue: value,
                costBasis: cost,
            };

            // Investment-specific
            if (selectedTemplate.category === 'investment' && units) {
                input.units = parseFloat(units);
                if (input.units && cost > 0) {
                    input.averageCostPerUnit = cost / input.units;
                }
            }

            // Physical-specific
            if (selectedTemplate.category === 'physical') {
                const pp = parseFloat(purchasePrice);
                if (pp > 0) {
                    input.purchasePrice = pp;
                    input.purchaseDate = Date.now();
                    if (!costBasis) {
                        input.costBasis = pp;
                    }
                }
            }

            await onSave(input);
            handleClose();
        } catch (error) {
            console.error('Failed to save asset:', error);
        } finally {
            setIsSaving(false);
        }
    };

    const formatCurrency = (val: string) => {
        const num = parseFloat(val);
        if (isNaN(num)) return 'PKR 0';
        return `PKR ${Math.round(num).toLocaleString()}`;
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={handleClose}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1, backgroundColor: theme.colors.background }}
            >
                {/* Header */}
                <Box row justify="space-between" align="center" p="lg" bg="surface">
                    <TouchableOpacity onPress={step === 'template' ? handleClose : () => setStep(step === 'confirm' ? 'fields' : 'template')}>
                        <Text variant="body" color="tertiary">
                            {step === 'template' ? 'Cancel' : '← Back'}
                        </Text>
                    </TouchableOpacity>
                    <Text variant="subheading" weight="bold" color="textHeading">
                        Add Asset
                    </Text>
                    <Box style={{ width: 50 }} />
                </Box>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {/* Step 1: Template Picker */}
                    {step === 'template' && (
                        <Box px="md" mt="md">
                            <Text variant="heading" weight="bold" color="textHeading" mb="sm">
                                What type of asset?
                            </Text>
                            <Text variant="body" color="tertiary" mb="lg">
                                Pick a template. We’ll customize the fields for you.
                            </Text>

                            {ASSET_TEMPLATES.map(template => (
                                <TouchableOpacity
                                    key={template.id}
                                    onPress={() => handleTemplateSelect(template)}
                                    activeOpacity={0.7}
                                >
                                    <Box
                                        row
                                        align="center"
                                        p="lg"
                                        mb="sm"
                                        bg="surface"
                                        style={{ borderRadius: theme.radii.card }}
                                    >
                                        <Box
                                            center
                                            style={[styles.templateIcon, { backgroundColor: theme.colors.assetAccentLight }]}
                                        >
                                            <Text style={{ fontSize: 28 }}>{template.icon}</Text>
                                        </Box>
                                        <Box flex={1} ml="md">
                                            <Text variant="subheading" weight="bold" color="textHeading">
                                                {template.label}
                                            </Text>
                                            <Text variant="caption" color="tertiary">
                                                {template.description}
                                            </Text>
                                        </Box>
                                        <Ionicons name="chevron-forward" size={20} color={theme.colors.tertiary} />
                                    </Box>
                                </TouchableOpacity>
                            ))}
                        </Box>
                    )}

                    {/* Step 2: Fields */}
                    {step === 'fields' && selectedTemplate && (
                        <Box px="md" mt="md">
                            <Box row align="center" mb="lg">
                                <Text style={{ fontSize: 32, marginRight: 12 }}>{selectedTemplate.icon}</Text>
                                <Box>
                                    <Text variant="heading" weight="bold" color="textHeading">
                                        {selectedTemplate.label}
                                    </Text>
                                    <Text variant="caption" color="tertiary">
                                        {selectedTemplate.description}
                                    </Text>
                                </Box>
                            </Box>

                            {/* Name */}
                            <Text variant="caption" weight="bold" color="textHeading" mb="xs">
                                Name *
                            </Text>
                            <TextInput
                                value={name}
                                onChangeText={setName}
                                placeholder={`e.g., ${selectedTemplate.label === 'Cash' ? 'Emergency Fund' : selectedTemplate.label === 'Stocks / ETF' ? 'PSX Portfolio' : 'My ' + selectedTemplate.label}`}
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

                            {/* Current Value */}
                            <Text variant="caption" weight="bold" color="textHeading" mb="xs" mt="md">
                                Current Value (PKR)
                            </Text>
                            <TextInput
                                value={currentValue}
                                onChangeText={setCurrentValue}
                                placeholder="0"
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

                            {/* Cost Basis (investments & physical) */}
                            {(selectedTemplate.category === 'investment' || selectedTemplate.category === 'physical') && (
                                <>
                                    <Text variant="caption" weight="bold" color="textHeading" mb="xs" mt="md">
                                        {selectedTemplate.category === 'investment' ? 'Total Cost Basis (PKR)' : 'Purchase Price (PKR)'}
                                    </Text>
                                    <TextInput
                                        value={selectedTemplate.category === 'physical' ? purchasePrice : costBasis}
                                        onChangeText={selectedTemplate.category === 'physical' ? setPurchasePrice : setCostBasis}
                                        placeholder="What you paid in total"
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
                                    <Text variant="caption" color="tertiary" mt="xs" style={{ fontStyle: 'italic' }}>
                                        {selectedTemplate.category === 'investment'
                                            ? '💡 Cost basis is the total amount you invested. This helps calculate unrealized gain/loss.'
                                            : '💡 Purchase price helps track appreciation or depreciation over time.'}
                                    </Text>
                                </>
                            )}

                            {/* Units (investments only) */}
                            {selectedTemplate.category === 'investment' && (
                                <>
                                    <Text variant="caption" weight="bold" color="textHeading" mb="xs" mt="md">
                                        Units / Shares (optional)
                                    </Text>
                                    <TextInput
                                        value={units}
                                        onChangeText={setUnits}
                                        placeholder="e.g., 100 shares, 0.5 BTC"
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
                                </>
                            )}

                            {/* Next Button */}
                            <TouchableOpacity
                                onPress={handleFieldsNext}
                                activeOpacity={0.8}
                                disabled={!name.trim()}
                                style={[
                                    styles.primaryBtn,
                                    {
                                        backgroundColor: name.trim() ? theme.colors.primary : theme.colors.border,
                                        marginTop: 32,
                                    },
                                ]}
                            >
                                <Text
                                    variant="body"
                                    weight="bold"
                                    style={{ color: name.trim() ? theme.colors.textOnActiveTab : theme.colors.tertiary }}
                                >
                                    Review & Confirm
                                </Text>
                            </TouchableOpacity>
                        </Box>
                    )}

                    {/* Step 3: Confirm */}
                    {step === 'confirm' && selectedTemplate && (
                        <Box px="md" mt="md">
                            <Text variant="heading" weight="bold" color="textHeading" mb="lg" center>
                                Confirm Asset
                            </Text>

                            <Box
                                p="lg"
                                bg="surface"
                                style={{ borderRadius: theme.radii.card }}
                            >
                                <Box center mb="md">
                                    <Box
                                        center
                                        style={[styles.confirmIcon, { backgroundColor: theme.colors.assetAccentLight }]}
                                    >
                                        <Text style={{ fontSize: 40 }}>{selectedTemplate.icon}</Text>
                                    </Box>
                                    <Text variant="heading" weight="bold" color="textHeading" mt="sm">
                                        {name}
                                    </Text>
                                </Box>

                                <Box style={[styles.divider, { backgroundColor: theme.colors.border }]} />

                                <Box row justify="space-between" py="sm">
                                    <Text variant="body" color="tertiary">Category</Text>
                                    <Text variant="body" weight="semibold" color="textHeading">
                                        {selectedTemplate.category === 'liquid' ? '💧 Liquid'
                                            : selectedTemplate.category === 'investment' ? '📈 Investment'
                                                : '🏠 Physical'}
                                    </Text>
                                </Box>

                                <Box row justify="space-between" py="sm">
                                    <Text variant="body" color="tertiary">Liquidity</Text>
                                    <Text variant="body" weight="semibold" color="textHeading">
                                        {selectedTemplate.defaultLiquidity === 'liquid' ? 'Liquid'
                                            : selectedTemplate.defaultLiquidity === 'semi_liquid' ? 'Semi-liquid'
                                                : 'Illiquid'}
                                    </Text>
                                </Box>

                                <Box row justify="space-between" py="sm">
                                    <Text variant="body" color="tertiary">Current Value</Text>
                                    <Text variant="body" weight="bold" color="textHeading">
                                        {formatCurrency(currentValue || '0')}
                                    </Text>
                                </Box>

                                {(costBasis || purchasePrice) && (
                                    <Box row justify="space-between" py="sm">
                                        <Text variant="body" color="tertiary">Cost Basis</Text>
                                        <Text variant="body" weight="semibold" color="textHeading">
                                            {formatCurrency(costBasis || purchasePrice || '0')}
                                        </Text>
                                    </Box>
                                )}

                                {units && (
                                    <Box row justify="space-between" py="sm">
                                        <Text variant="body" color="tertiary">Units</Text>
                                        <Text variant="body" weight="semibold" color="textHeading">
                                            {units}
                                        </Text>
                                    </Box>
                                )}
                            </Box>

                            {/* Save Button */}
                            <TouchableOpacity
                                onPress={handleSave}
                                activeOpacity={0.8}
                                disabled={isSaving}
                                style={[
                                    styles.primaryBtn,
                                    {
                                        backgroundColor: theme.colors.primary,
                                        marginTop: 24,
                                        opacity: isSaving ? 0.6 : 1,
                                    },
                                ]}
                            >
                                <Ionicons name="checkmark" size={20} color={theme.colors.textOnActiveTab} />
                                <Text
                                    variant="body"
                                    weight="bold"
                                    style={{ color: theme.colors.textOnActiveTab, marginLeft: 8 }}
                                >
                                    {isSaving ? 'Saving...' : 'Add Asset'}
                                </Text>
                            </TouchableOpacity>
                        </Box>
                    )}
                </ScrollView>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    scrollContent: {
        paddingBottom: 40,
    },
    templateIcon: {
        width: 56,
        height: 56,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    input: {
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 16,
        height: 50,
        fontSize: 16,
    },
    primaryBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        borderRadius: 999,
    },
    confirmIcon: {
        width: 80,
        height: 80,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    divider: {
        height: 1,
        marginVertical: 8,
    },
});
