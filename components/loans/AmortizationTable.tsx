/**
 * Amortization Table
 * 
 * Collapsible month-by-month loan schedule showing
 * balance, interest, principal, and ending balance.
 */

import { Box, Text } from '@/components/ui';
import { AmortizationRow } from '@/types/loan';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface AmortizationTableProps {
    schedule: AmortizationRow[];
}

export default function AmortizationTable({ schedule }: AmortizationTableProps) {
    const { theme } = useUnistyles();
    const [isExpanded, setIsExpanded] = useState(false);

    const formatCurrency = (amount: number) => {
        return `PKR ${Math.round(amount).toLocaleString()}`;
    };

    const formatDate = (timestamp: number) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            month: 'short',
            year: 'numeric',
        });
    };

    const renderRow = ({ item }: { item: AmortizationRow }) => (
        <Box
            row
            py="sm"
            px="md"
            style={{
                borderBottomWidth: 1,
                borderBottomColor: theme.colors.border,
                backgroundColor: item.isPaid ? theme.colors.loanPayoff + '08' : 'transparent',
            }}
        >
            <Box style={styles.col1}>
                <Text variant="caption" weight="semibold" color="textHeading">
                    {item.month}
                </Text>
                <Text variant="caption" color="tertiary" style={{ fontSize: 10 }}>
                    {formatDate(item.date)}
                </Text>
            </Box>
            <Text variant="caption" color="textBody" style={styles.col2}>
                {formatCurrency(item.payment)}
            </Text>
            <Text variant="caption" style={[styles.col3, { color: theme.colors.loanInterest }]}>
                {formatCurrency(item.interestPortion)}
            </Text>
            <Text variant="caption" style={[styles.col4, { color: theme.colors.loanPrincipal }]}>
                {formatCurrency(item.principalPortion)}
            </Text>
            <Text variant="caption" color="textBody" style={styles.col5}>
                {formatCurrency(item.endingBalance)}
            </Text>
        </Box>
    );

    return (
        <Box mx="md" mb="md">
            <TouchableOpacity
                onPress={() => setIsExpanded(!isExpanded)}
                activeOpacity={0.7}
            >
                <Box
                    row
                    align="center"
                    justify="space-between"
                    p="md"
                    bg="surface"
                    style={{ borderRadius: theme.radii.input }}
                >
                    <Box row align="center">
                        <Ionicons name="calendar-outline" size={18} color={theme.colors.loanAccent} />
                        <Text variant="body" weight="bold" color="textHeading" ml="sm">
                            Amortization Schedule
                        </Text>
                    </Box>
                    <Box row align="center">
                        <Text variant="caption" color="tertiary" mr="xs">
                            {schedule.length} months
                        </Text>
                        <Ionicons
                            name={isExpanded ? 'chevron-up' : 'chevron-down'}
                            size={16}
                            color={theme.colors.tertiary}
                        />
                    </Box>
                </Box>
            </TouchableOpacity>

            {isExpanded && (
                <Box
                    bg="surface"
                    mt="xs"
                    style={{ borderRadius: theme.radii.input, overflow: 'hidden' }}
                >
                    {/* Header */}
                    <Box
                        row
                        py="sm"
                        px="md"
                        style={{ borderBottomWidth: 2, borderBottomColor: theme.colors.border }}
                    >
                        <Text variant="caption" weight="bold" color="tertiary" style={styles.col1}>#</Text>
                        <Text variant="caption" weight="bold" color="tertiary" style={styles.col2}>Payment</Text>
                        <Text variant="caption" weight="bold" color="tertiary" style={styles.col3}>Interest</Text>
                        <Text variant="caption" weight="bold" color="tertiary" style={styles.col4}>Principal</Text>
                        <Text variant="caption" weight="bold" color="tertiary" style={styles.col5}>Balance</Text>
                    </Box>

                    {/* Rows */}
                    <FlatList
                        data={schedule}
                        renderItem={renderRow}
                        keyExtractor={(item) => item.month.toString()}
                        style={{ maxHeight: 400 }}
                        nestedScrollEnabled
                    />
                </Box>
            )}
        </Box>
    );
}

const styles = StyleSheet.create({
    col1: { width: 40 },
    col2: { flex: 1, textAlign: 'right' },
    col3: { flex: 1, textAlign: 'right' },
    col4: { flex: 1, textAlign: 'right' },
    col5: { flex: 1, textAlign: 'right' },
});
