/**
 * What-If Simulator
 * 
 * Interactive sliders/inputs for extra payments with real-time
 * impact calculation (interest saved, time saved).
 * Gamified and visually impactful UI.
 */

import { Box, Text } from '@/components/ui';
import { calculateExtraPaymentImpact } from '@/services/loanCalculations';
import { LoanPayment, LoanWithSummary, WhatIfResult } from '@/types/loan';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface WhatIfSimulatorProps {
    loan: LoanWithSummary;
    payments: LoanPayment[];
}

type TabType = 'monthly' | 'onetime' | 'yearly';

import Slider from '@react-native-community/slider';

export default function WhatIfSimulator({ loan, payments }: WhatIfSimulatorProps) {
    const { theme } = useUnistyles();
    const [extraMonthly, setExtraMonthly] = useState('');
    const [extraYearly, setExtraYearly] = useState('');
    const [oneTimeExtra, setOneTimeExtra] = useState('');
    const [activeTab, setActiveTab] = useState<TabType>('monthly');

    // Reset simulator state when switching loans
    useEffect(() => {
        setExtraMonthly('');
        setExtraYearly('');
        setOneTimeExtra('');
        setActiveTab('monthly');
    }, [loan.id]);

    const result: WhatIfResult | null = useMemo(() => {
        const monthly = parseFloat(extraMonthly) || 0;
        const yearly = parseFloat(extraYearly) || 0;
        const oneTime = parseFloat(oneTimeExtra) || 0;

        if (monthly === 0 && yearly === 0 && oneTime === 0) return null;

        return calculateExtraPaymentImpact(loan, payments, monthly, yearly, oneTime);
    }, [loan, payments, extraMonthly, extraYearly, oneTimeExtra]);

    const formatDate = (timestamp: number) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            month: 'short',
            year: 'numeric',
        });
    };

    const hasImpact = result && (result.interestSaved > 0 || result.timeSavedMonths > 0);

    const getTabLabel = (tab: TabType) => {
        if (tab === 'monthly') return 'Monthly';
        if (tab === 'onetime') return 'One-Time';
        return 'Yearly';
    };

    const getTabValue = (tab: TabType) => {
        if (tab === 'monthly') return extraMonthly;
        if (tab === 'onetime') return oneTimeExtra;
        return extraYearly;
    };

    const handleQuickSelect = (val: string) => {
        if (activeTab === 'monthly') setExtraMonthly(val);
        else if (activeTab === 'onetime') setOneTimeExtra(val);
        else setExtraYearly(val);
    };

    const currentInterest = loan.remainingBalance * (loan.interestRate / 100 / 12);
    const matchInterestStr = Math.round(currentInterest).toString();

    const getSliderMax = () => {
        if (activeTab === 'onetime') return Math.min(Math.ceil(loan.remainingBalance), 1000000);
        if (activeTab === 'monthly') return Math.max(50000, loan.emi * 3);
        return Math.max(100000, loan.emi * 10);
    };

    const getSliderValue = () => {
        return parseFloat(getTabValue(activeTab)) || 0;
    };

    const setSliderValue = (val: number) => {
        let rounded = activeTab === 'onetime' ? Math.round(val / 1000) * 1000 : Math.round(val / 500) * 500;
        if (val === 0) rounded = 0;
        handleQuickSelect(rounded.toString());
    };

    const setInputValue = (text: string) => {
        if (activeTab === 'monthly') setExtraMonthly(text);
        else if (activeTab === 'onetime') setOneTimeExtra(text);
        else setExtraYearly(text);
    };

    const timelineTotal = result && result.originalRemainingMonths > 0 ? result.originalRemainingMonths : 1;
    const timeSavedPercent = result ? Math.min(100, (result.timeSavedMonths / timelineTotal) * 100) : 0;

    return (
        <Box mx="md" mb="xl">
            <Box row align="center" justify="space-between" mb="lg">
                <Box>
                    <Text variant="heading" weight="bold" color="textHeading">
                        Speed Up Payoff
                    </Text>
                    <Text variant="body" color="tertiary">
                        Simulate the impact of extra payments
                    </Text>
                </Box>
            </Box>

            <Box bg="surface" style={{ borderRadius: theme.radii.card, borderWidth: 1, borderColor: theme.colors.border, overflow: 'hidden' }}>

                {/* Redesigned Frequency Selection */}
                <Box p="lg" style={{ borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
                    <Text variant="caption" weight="bold" color="tertiary" mb="sm" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>
                        Extra Payment Frequency
                    </Text>
                    <Box row style={{ gap: 8 }}>
                        {(['monthly', 'onetime', 'yearly'] as TabType[]).map((tab) => {
                            const isActive = activeTab === tab;
                            return (
                                <TouchableOpacity
                                    key={tab}
                                    onPress={() => setActiveTab(tab)}
                                    activeOpacity={0.7}
                                    style={{
                                        flex: 1,
                                        paddingVertical: 10,
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        backgroundColor: isActive ? theme.colors.textHeading : theme.colors.background,
                                        borderRadius: theme.radii.card,
                                        borderWidth: 1,
                                        borderColor: isActive ? theme.colors.textHeading : theme.colors.border,
                                    }}
                                >
                                    <Text
                                        variant="caption"
                                        weight="bold"
                                        style={{ color: isActive ? theme.colors.surface : theme.colors.tertiary }}
                                    >
                                        {getTabLabel(tab)}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </Box>
                </Box>

                {/* Input + Result Group */}
                <Box p="lg">
                    <Text variant="caption" weight="semibold" color="tertiary" mb="xs" style={{ textTransform: 'uppercase', letterSpacing: 0.5, textAlign: 'center' }}>
                        If I pay this much...
                    </Text>

                    {/* Numeric Input */}
                    <Box row align="center" justify="center" mb="md">
                        <Text variant="subheading" weight="semibold" color="tertiary" style={{ marginRight: 8, paddingTop: 6 }}>PKR</Text>
                        <TextInput
                            value={getTabValue(activeTab)}
                            onChangeText={setInputValue}
                            keyboardType="numeric"
                            placeholder="0"
                            placeholderTextColor={theme.colors.tertiary + '40'}
                            style={[
                                styles.input,
                                {
                                    color: theme.colors.textHeading,
                                    fontFamily: theme.typography.fontFamily.bold,
                                    fontWeight: '800'
                                }
                            ]}
                        />
                    </Box>

                    {/* Interactive Slider */}
                    <Slider
                        style={{ width: '100%', height: 40 }}
                        minimumValue={0}
                        maximumValue={getSliderMax()}
                        value={getSliderValue()}
                        onValueChange={setSliderValue}
                        minimumTrackTintColor={theme.colors.textHeading}
                        maximumTrackTintColor={theme.colors.border}
                        thumbTintColor={theme.colors.textHeading}
                    />

                    {/* Quick-Select Pills */}
                    <Box row justify="center" mt="lg" style={{ gap: 10, flexWrap: 'wrap' }}>
                        {[
                            { label: '+500', value: '500' },
                            { label: '+1k', value: '1000' },
                            { label: '+5k', value: '5000' },
                            { label: 'Match Interest', value: matchInterestStr }
                        ].map(pill => {
                            const isSelected = parseFloat(getTabValue(activeTab) || '0') === parseFloat(pill.value);
                            return (
                                <TouchableOpacity
                                    key={pill.label}
                                    onPress={() => handleQuickSelect(pill.value)}
                                    style={{
                                        paddingHorizontal: 16,
                                        paddingVertical: 8,
                                        backgroundColor: isSelected ? theme.colors.primary : theme.colors.background,
                                        borderRadius: theme.radii.button,
                                        borderWidth: 1,
                                        borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                                    }}
                                >
                                    <Text
                                        variant="caption"
                                        weight="bold"
                                        style={{ color: isSelected ? theme.colors.textOnPrimary : theme.colors.textHeading }}
                                    >
                                        {pill.label}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </Box>

                    {/* Unified Impact Area */}
                    {hasImpact && result && (
                        <Box mt="xl" pt="lg" style={{ borderTopWidth: 1, borderTopColor: theme.colors.border }}>
                            <Text variant="caption" weight="semibold" color="tertiary" mb="md" style={{ textTransform: 'uppercase', letterSpacing: 0.5, textAlign: 'center' }}>
                                ...I save this much
                            </Text>

                            {/* Impact Gallery */}
                            <Box row style={{ gap: 12 }} mb="lg">
                                <Box flex={1} p="md" bg="background" style={{ borderRadius: theme.radii.card, borderWidth: 1, borderColor: theme.colors.border }}>
                                    <Text variant="caption" color="tertiary" mb="xs">Interest Saved</Text>
                                    <Text variant="subheading" weight="bold" color="primary">
                                        PKR {Math.round(result.interestSaved).toLocaleString()}
                                    </Text>
                                </Box>
                                <Box flex={1} p="md" bg="background" style={{ borderRadius: theme.radii.card, borderWidth: 1, borderColor: theme.colors.border }}>
                                    <Text variant="caption" color="tertiary" mb="xs">Time Saved</Text>
                                    <Text variant="subheading" weight="bold" color="textHeading">
                                        {result.timeSavedMonths} {result.timeSavedMonths === 1 ? 'mo' : 'mos'}
                                    </Text>
                                </Box>
                            </Box>

                            {/* Visual Timeline Bar */}
                            <Box mt="xs">
                                <Box row justify="space-between" align="center" mb="xs">
                                    <Text variant="caption" color="tertiary">New timeline vs original</Text>
                                    <Text variant="caption" color="primary" weight="bold">
                                        {timeSavedPercent.toFixed(0)}% shorter
                                    </Text>
                                </Box>
                                <Box style={{ height: 10, backgroundColor: theme.colors.border, borderRadius: 5, overflow: 'hidden', flexDirection: 'row' }}>
                                    <Box style={{ flex: 100 - timeSavedPercent, backgroundColor: theme.colors.textHeading }} />
                                    <Box style={{ flex: timeSavedPercent, backgroundColor: theme.colors.primary }} />
                                </Box>
                            </Box>
                        </Box>
                    )}
                </Box>

                {/* Footer Comparison - Integrated inside the main card area or with better separation */}
                {hasImpact && result && (
                    <Box p="lg" style={{ backgroundColor: theme.colors.surface, borderTopWidth: 1, borderTopColor: theme.colors.border }}>
                        <Box row justify="space-between" align="center" mb="xs">
                            <Text variant="caption" color="tertiary">Original Payoff Date</Text>
                            <Text variant="caption" weight="medium" color="tertiary" style={{ textDecorationLine: 'line-through' }}>
                                {formatDate(result.originalPayoffDate)}
                            </Text>
                        </Box>
                        <Box row justify="space-between" align="center">
                            <Text variant="body" weight="bold" color="textHeading">New Payoff Date</Text>
                            <Text variant="subheading" weight="bold" color="primary">
                                {formatDate(result.newPayoffDate)} ✨
                            </Text>
                        </Box>
                    </Box>
                )}

            </Box>
        </Box>
    );
}

const styles = StyleSheet.create({
    input: {
        fontSize: 36,
        minWidth: 80,
    },
});
