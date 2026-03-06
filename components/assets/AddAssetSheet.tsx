/**
 * Add Asset Sheet
 * 
 * Bottom sheet for adding a new asset.
 * Step 1: Pick a template (Cash, Bank, Investment, Property, etc.)
 * Step 2: Fill in required fields based on template.
 * Step 3: Confirm and save.
 * Follows unified Add sheet pattern.
 */

import { Box, Text } from '@/components/ui';
import { useLoans } from '@/hooks/useLoans';
import { ASSET_TEMPLATES, AssetTemplate, CreateAssetInput } from '@/types/asset';
import { LoanWithSummary } from '@/types/loan';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity
} from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface AddAssetSheetProps {
    visible: boolean;
    onClose: () => void;
    onSave: (input: CreateAssetInput) => Promise<any>;
}

type Step = 'template' | 'fields' | 'confirm';

const InputHeader = ({ title, theme }: { title: string; theme: any }) => (
    <Text variant="caption" weight="bold" color="tertiary" mb="xs" style={{ letterSpacing: 0.5 }}>
        {title}
    </Text>
);

export default function AddAssetSheet({ visible, onClose, onSave }: AddAssetSheetProps) {
    const { theme } = useUnistyles();
    const { loans } = useLoans();

    const [step, setStep] = useState<Step>('template');
    const [selectedTemplate, setSelectedTemplate] = useState<AssetTemplate | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    // Form fields
    const [name, setName] = useState('');
    const [currentValue, setCurrentValue] = useState('');
    const [costBasis, setCostBasis] = useState('');
    const [units, setUnits] = useState('');
    const [purchasePrice, setPurchasePrice] = useState('');
    const [selectedLoanId, setSelectedLoanId] = useState<string | null>(null);

    const resetForm = () => {
        setStep('template');
        setSelectedTemplate(null);
        setName('');
        setCurrentValue('');
        setCostBasis('');
        setUnits('');
        setPurchasePrice('');
        setSelectedLoanId(null);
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
                linkedLoanId: selectedLoanId || undefined,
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
            setTimeout(handleClose, 100);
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
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={{ flex: 1, backgroundColor: theme.colors.background }}
            >
                {/* Header */}
                <Box row justify="space-between" align="center" p="md" style={{ borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
                    <TouchableOpacity onPress={step === 'template' ? handleClose : () => setStep(step === 'confirm' ? 'fields' : 'template')} style={{ padding: 4 }}>
                        <Text variant="body" color="tertiary">
                            {step === 'template' ? 'Cancel' : '← Back'}
                        </Text>
                    </TouchableOpacity>
                    <Text variant="subheading" weight="bold" color="textHeading">
                        Add Asset
                    </Text>
                    <Box style={{ width: 50 }} />
                </Box>

                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    {/* Step 1: Template Picker */}
                    {step === 'template' && (
                        <Box px="md" mt="md">
                            <Text variant="heading" weight="bold" color="textHeading" mb="sm">
                                What type of asset?
                            </Text>
                            <Text variant="body" color="tertiary" mb="lg">
                                Pick a template. We'll customize the fields for you.
                            </Text>

                            <Box row style={{ flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                {ASSET_TEMPLATES.map(template => (
                                    <TouchableOpacity
                                        key={template.id}
                                        onPress={() => handleTemplateSelect(template)}
                                        activeOpacity={0.7}
                                        style={{ width: '48%', marginBottom: 16 }}
                                    >
                                        <Box
                                            p="lg"
                                            bg="surface"
                                            style={[styles.templateCard, { borderRadius: theme.radii.card, borderColor: theme.colors.border }]}
                                        >
                                            <Box
                                                center
                                                mb="md"
                                                style={[styles.templateIconLg, { backgroundColor: theme.colors.primary + '15' }]}
                                            >
                                                <Text style={{ fontSize: 32 }}>{template.icon}</Text>
                                            </Box>
                                            <Text variant="body" weight="bold" color="textHeading" center mb="xs">
                                                {template.label}
                                            </Text>
                                            <Text variant="caption" color="tertiary" center numberOfLines={2}>
                                                {template.description}
                                            </Text>
                                        </Box>
                                    </TouchableOpacity>
                                ))}
                            </Box>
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
                            <Box mb="lg">
                                <InputHeader title="ASSET NAME" theme={theme} />
                                <TextInput
                                    value={name}
                                    onChangeText={setName}
                                    placeholder={`e.g., ${selectedTemplate.label === 'Cash' ? 'Emergency Fund' : selectedTemplate.label === 'Stocks / ETF' ? 'PSX Portfolio' : 'My ' + selectedTemplate.label}`}
                                    placeholderTextColor={theme.colors.tertiary + '66'}
                                    autoFocus
                                    style={[
                                        styles.inputContainer,
                                        styles.input,
                                        {
                                            backgroundColor: theme.colors.surface,
                                            borderRadius: theme.radii.input,
                                            borderColor: theme.colors.border,
                                            color: theme.colors.textHeading,
                                            fontFamily: theme.typography.fontFamily.medium,
                                        }
                                    ]}
                                />
                            </Box>

                            {/* Current Value */}
                            <Box mb="lg">
                                <InputHeader title="CURRENT VALUE (PKR)" theme={theme} />
                                <Box row align="center" style={[styles.inputContainer, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: theme.colors.border }]}>
                                    <Text variant="subheading" color="tertiary" style={styles.prefix}>PKR</Text>
                                    <TextInput
                                        value={currentValue}
                                        onChangeText={setCurrentValue}
                                        placeholder="0"
                                        placeholderTextColor={theme.colors.tertiary + '66'}
                                        keyboardType="numeric"
                                        style={[styles.inputLarge, { color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.bold }]}
                                    />
                                </Box>
                            </Box>

                            {/* Cost Basis (investments & physical) */}
                            {(selectedTemplate.category === 'investment' || selectedTemplate.category === 'physical') && (
                                <Box mb="lg">
                                    <InputHeader
                                        title={selectedTemplate.category === 'investment' ? 'TOTAL COST BASIS (PKR)' : 'PURCHASE PRICE (PKR)'}
                                        theme={theme}
                                    />
                                    <Box row align="center" style={[styles.inputContainer, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.input, borderColor: theme.colors.border }]}>
                                        <Text variant="body" color="tertiary" style={styles.prefix}>PKR</Text>
                                        <TextInput
                                            value={selectedTemplate.category === 'physical' ? purchasePrice : costBasis}
                                            onChangeText={selectedTemplate.category === 'physical' ? setPurchasePrice : setCostBasis}
                                            placeholder="What you paid in total"
                                            placeholderTextColor={theme.colors.tertiary + '66'}
                                            keyboardType="numeric"
                                            style={[styles.input, { color: theme.colors.textHeading, fontFamily: theme.typography.fontFamily.medium }]}
                                        />
                                    </Box>
                                    <Text variant="caption" color="tertiary" mt="xs" style={{ fontStyle: 'italic' }}>
                                        {selectedTemplate.category === 'investment'
                                            ? '💡 Cost basis is the total amount you invested. This helps calculate unrealized gain/loss.'
                                            : '💡 Purchase price helps track appreciation or depreciation over time.'}
                                    </Text>
                                </Box>
                            )}

                            {/* Units (investments only) */}
                            {selectedTemplate.category === 'investment' && (
                                <Box mb="lg">
                                    <InputHeader title="UNITS / SHARES (OPTIONAL)" theme={theme} />
                                    <TextInput
                                        value={units}
                                        onChangeText={setUnits}
                                        placeholder="e.g., 100 shares, 0.5 BTC"
                                        placeholderTextColor={theme.colors.tertiary + '66'}
                                        keyboardType="numeric"
                                        style={[
                                            styles.inputContainer,
                                            styles.input,
                                            {
                                                backgroundColor: theme.colors.surface,
                                                borderRadius: theme.radii.input,
                                                borderColor: theme.colors.border,
                                                color: theme.colors.textHeading,
                                                fontFamily: theme.typography.fontFamily.medium,
                                            }
                                        ]}
                                    />
                                </Box>
                            )}

                            {/* Linked Loan */}
                            {(selectedTemplate.category === 'physical' || selectedTemplate.category === 'investment') && loans.length > 0 && (
                                <Box mb="lg">
                                    <InputHeader title="LINKED LIABILITY (OPTIONAL)" theme={theme} />
                                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                                        <TouchableOpacity
                                            onPress={() => setSelectedLoanId(null)}
                                            style={[
                                                styles.loanChip,
                                                {
                                                    borderColor: selectedLoanId === null ? theme.colors.primary : theme.colors.border,
                                                    backgroundColor: selectedLoanId === null ? theme.colors.primary + '15' : theme.colors.surface
                                                }
                                            ]}
                                        >
                                            <Text variant="caption" color={selectedLoanId === null ? "primary" : "tertiary"}>None</Text>
                                        </TouchableOpacity>
                                        {loans.map((loan: LoanWithSummary) => (
                                            <TouchableOpacity
                                                key={loan.id}
                                                onPress={() => setSelectedLoanId(loan.id)}
                                                style={[
                                                    styles.loanChip,
                                                    {
                                                        borderColor: selectedLoanId === loan.id ? theme.colors.primary : theme.colors.border,
                                                        backgroundColor: selectedLoanId === loan.id ? theme.colors.primary + '15' : theme.colors.surface
                                                    }
                                                ]}
                                            >
                                                <Text variant="caption" color={selectedLoanId === loan.id ? "primary" : "textHeading"}>{loan.name}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                </Box>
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
                                style={[styles.receiptCard, { borderRadius: theme.radii.card, borderColor: theme.colors.border }]}
                            >
                                <Box center mb="md">
                                    <Box
                                        center
                                        style={[styles.confirmIcon, { backgroundColor: theme.colors.primary + '15' }]}
                                    >
                                        <Text style={{ fontSize: 40 }}>{selectedTemplate.icon}</Text>
                                    </Box>
                                    <Text variant="heading" weight="bold" color="textHeading" mt="md">
                                        {name}
                                    </Text>
                                    <Text variant="caption" color="tertiary" mt="xs">
                                        {selectedTemplate.label}
                                    </Text>
                                </Box>

                                <Box style={styles.dashedDivider}>
                                    {Array.from({ length: 30 }).map((_, i) => (
                                        <Box key={i} style={[styles.dash, { backgroundColor: theme.colors.border }]} />
                                    ))}
                                </Box>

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

                                {selectedLoanId && (
                                    <Box row justify="space-between" py="sm">
                                        <Text variant="body" color="tertiary">Linked Loan</Text>
                                        <Text variant="body" weight="semibold" color="textHeading">
                                            {loans.find((l: LoanWithSummary) => l.id === selectedLoanId)?.name || 'Linked'}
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
    templateCard: {
        borderWidth: 1,
        alignItems: 'center',
        paddingVertical: 24,
        elevation: 1,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    templateIconLg: {
        width: 64,
        height: 64,
        borderRadius: 20,
    },
    inputContainer: {
        borderWidth: 1,
        paddingHorizontal: 16,
        height: 56,
    },
    input: {
        flex: 1,
        fontSize: 16,
        height: 56,
    },
    inputLarge: {
        flex: 1,
        fontSize: 22,
        height: 56,
    },
    prefix: {
        marginRight: 10,
    },
    loanChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
    },
    receiptCard: {
        borderWidth: 1,
        borderStyle: 'solid',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    dashedDivider: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginVertical: 16,
        overflow: 'hidden',
    },
    dash: {
        width: 6,
        height: 1,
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
});
