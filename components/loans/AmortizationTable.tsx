/**
 * Amortization Table
 * 
 * Collapsible month-by-month loan schedule showing
 * balance, interest, principal, and ending balance.
 * Includes Excel export functionality.
 */

import { Box, Text } from '@/components/ui';
import { AmortizationRow, LoanWithSummary } from '@/types/loan';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import * as XLSX from 'xlsx';

interface AmortizationTableProps {
    schedule: AmortizationRow[];
    loan: LoanWithSummary;
}

export default function AmortizationTable({ schedule, loan }: AmortizationTableProps) {
    const { theme } = useUnistyles();
    const [isExpanded, setIsExpanded] = useState(false);
    const [isExporting, setIsExporting] = useState(false);

    const formatCurrency = (amount: number) => {
        return `PKR ${Math.round(amount).toLocaleString()}`;
    };

    const formatDate = (timestamp: number) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            month: 'short',
            year: 'numeric',
        });
    };

    const formatDateFull = (timestamp: number) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const exportToExcel = async () => {
        try {
            setIsExporting(true);

            // Prepare data for Excel
            const excelData = [
                // Header section with loan details
                ['Amortization Schedule'],
                ['Loan Name:', loan.name],
                ['Lender:', loan.lender || 'N/A'],
                ['Principal Amount:', loan.principal],
                ['Interest Rate:', `${loan.interestRate}%`],
                ['Term:', `${loan.termMonths} months`],
                ['Monthly EMI:', loan.emi],
                ['Start Date:', formatDateFull(loan.startDate)],
                [''],
                // Column headers
                ['Month', 'Date', 'Beginning Balance', 'Payment', 'Principal', 'Interest', 'Ending Balance', 'Status'],
            ];

            // Add schedule rows
            schedule.forEach((row) => {
                excelData.push([
                    row.month,
                    formatDateFull(row.date),
                    Math.round(row.beginningBalance * 100) / 100,
                    Math.round(row.payment * 100) / 100,
                    Math.round(row.principalPortion * 100) / 100,
                    Math.round(row.interestPortion * 100) / 100,
                    Math.round(row.endingBalance * 100) / 100,
                    row.isPaid ? 'Paid' : (row.isExtra ? 'Extra' : 'Pending'),
                ]);
            });

            // Add summary section
            const totalPayment = schedule.reduce((sum, row) => sum + row.payment, 0);
            const totalPrincipal = schedule.reduce((sum, row) => sum + row.principalPortion, 0);
            const totalInterest = schedule.reduce((sum, row) => sum + row.interestPortion, 0);

            excelData.push(
                [''],
                ['Summary'],
                ['Total Payments:', Math.round(totalPayment * 100) / 100],
                ['Total Principal:', Math.round(totalPrincipal * 100) / 100],
                ['Total Interest:', Math.round(totalInterest * 100) / 100],
                ['Number of Payments:', schedule.length],
            );

            // Create workbook and worksheet
            const ws = XLSX.utils.aoa_to_sheet(excelData);
            
            // Set column widths
            ws['!cols'] = [
                { wch: 8 },  // Month
                { wch: 15 }, // Date
                { wch: 18 }, // Beginning Balance
                { wch: 12 }, // Payment
                { wch: 12 }, // Principal
                { wch: 12 }, // Interest
                { wch: 18 }, // Ending Balance
                { wch: 10 }, // Status
            ];

            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Amortization Schedule');

            // Generate file
            const wbout = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
            const fileName = `${loan.name.replace(/[^a-z0-9]/gi, '_')}_Amortization_${new Date().toISOString().split('T')[0]}.xlsx`;
            const fileUri = `${FileSystem.documentDirectory}${fileName}`;

            await FileSystem.writeAsStringAsync(fileUri, wbout, {
                encoding: 'base64',
            });

            // Share the file
            if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(fileUri, {
                    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                    dialogTitle: 'Export Amortization Schedule',
                    UTI: 'com.microsoft.excel.xlsx',
                });
            } else {
                Alert.alert('Success', `File saved to: ${fileUri}`);
            }

            setIsExporting(false);
        } catch (error) {
            console.error('Export error:', error);
            setIsExporting(false);
            Alert.alert('Export Failed', 'Unable to export the amortization schedule. Please try again.');
        }
    };

    const handleExport = () => {
        Alert.alert(
            'Export Schedule',
            'Export the complete amortization schedule as an Excel file?',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Export', onPress: exportToExcel },
            ]
        );
    };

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
                    style={{
                        borderWidth: 1,
                        borderColor: theme.colors.border,
                        borderTopLeftRadius: theme.radii.card,
                        borderTopRightRadius: theme.radii.card,
                        borderBottomLeftRadius: isExpanded ? 0 : theme.radii.card,
                        borderBottomRightRadius: isExpanded ? 0 : theme.radii.card,
                    }}
                >
                    <Box row align="center" flex={1}>
                        <Ionicons name="calendar-outline" size={20} color={theme.colors.primary} />
                        <Box ml="sm" flex={1}>
                            <Text variant="body" weight="bold" color="textHeading">
                                Amortization Schedule
                            </Text>
                            <Text variant="caption" color="tertiary">
                                {schedule.length} payments • {formatCurrency(schedule.reduce((sum, row) => sum + row.interestPortion, 0))} total interest
                            </Text>
                        </Box>
                    </Box>
                    <Box row align="center">
                        <TouchableOpacity
                            onPress={(e) => {
                                e.stopPropagation();
                                handleExport();
                            }}
                            disabled={isExporting}
                            style={{ padding: 8, marginRight: 8 }}
                        >
                            <Ionicons
                                name={isExporting ? "hourglass-outline" : "download-outline"}
                                size={18}
                                color={isExporting ? theme.colors.tertiary : theme.colors.primary}
                            />
                        </TouchableOpacity>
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
                    style={{
                        borderWidth: 1,
                        borderTopWidth: 0,
                        borderColor: theme.colors.border,
                        borderBottomLeftRadius: theme.radii.card,
                        borderBottomRightRadius: theme.radii.card,
                        overflow: 'hidden'
                    }}
                >
                    {/* Column Headers */}
                    <Box
                        row
                        justify="space-between"
                        align="center"
                        py="sm"
                        px="md"
                        style={{
                            backgroundColor: theme.colors.background,
                            borderBottomWidth: 1,
                            borderBottomColor: theme.colors.border,
                        }}
                    >
                        <Box style={{ flex: 1 }}>
                            <Text variant="caption" weight="bold" color="tertiary">
                                MONTH / DATE
                            </Text>
                        </Box>
                        <Box style={{ alignItems: 'flex-end', flex: 1 }}>
                            <Text variant="caption" weight="bold" color="tertiary">
                                PAYMENT BREAKDOWN
                            </Text>
                        </Box>
                    </Box>

                    {/* Rows */}
                    <ScrollView style={{ maxHeight: 400 }} nestedScrollEnabled>
                        {schedule.map((item, index, arr) => (
                            <Box
                                key={item.month}
                                row
                                justify="space-between"
                                align="center"
                                py="md"
                                px="md"
                                style={{
                                    borderBottomWidth: index === arr.length - 1 ? 0 : 1,
                                    borderBottomColor: theme.colors.border,
                                    backgroundColor: item.isPaid
                                        ? theme.colors.income + '08'
                                        : item.isExtra
                                            ? theme.colors.primary + '08'
                                            : 'transparent',
                                }}
                            >
                                <Box flex={1}>
                                    <Box row align="center" mb="xs">
                                        <Box
                                            center
                                            style={{
                                                width: 24,
                                                height: 24,
                                                borderRadius: 12,
                                                backgroundColor: item.isPaid
                                                    ? theme.colors.income
                                                    : theme.colors.background,
                                                marginRight: 8,
                                            }}
                                        >
                                            <Text
                                                variant="caption"
                                                weight="bold"
                                                style={{
                                                    color: item.isPaid
                                                        ? theme.colors.surface
                                                        : theme.colors.tertiary,
                                                    fontSize: 10,
                                                }}
                                            >
                                                {item.month}
                                            </Text>
                                        </Box>
                                        <Text variant="body" weight="semibold" color="textHeading">
                                            {formatDate(item.date)}
                                        </Text>
                                        {item.isExtra && (
                                            <Box
                                                ml="xs"
                                                px="xs"
                                                py="2"
                                                style={{
                                                    backgroundColor: theme.colors.primary + '20',
                                                    borderRadius: 4,
                                                }}
                                            >
                                                <Text
                                                    variant="caption"
                                                    weight="bold"
                                                    style={{ color: theme.colors.primary, fontSize: 9 }}
                                                >
                                                    EXTRA
                                                </Text>
                                            </Box>
                                        )}
                                    </Box>
                                    <Text variant="caption" color="tertiary">
                                        Balance: {formatCurrency(item.beginningBalance)} → {formatCurrency(item.endingBalance)}
                                    </Text>
                                </Box>
                                <Box style={{ alignItems: 'flex-end', flex: 1 }}>
                                    <Text variant="body" weight="bold" color="textHeading" mb="xs">
                                        {formatCurrency(item.payment)}
                                    </Text>
                                    <Box row>
                                        <Text variant="caption" style={{ color: theme.colors.income }} mr="sm">
                                            P: {formatCurrency(item.principalPortion)}
                                        </Text>
                                        <Text variant="caption" style={{ color: theme.colors.expense }}>
                                            I: {formatCurrency(item.interestPortion)}
                                        </Text>
                                    </Box>
                                </Box>
                            </Box>
                        ))}
                    </ScrollView>

                    {/* Summary Footer */}
                    <Box
                        p="md"
                        style={{
                            backgroundColor: theme.colors.background,
                            borderTopWidth: 2,
                            borderTopColor: theme.colors.border,
                        }}
                    >
                        <Box row justify="space-between" mb="xs">
                            <Text variant="caption" color="tertiary">Total Payments:</Text>
                            <Text variant="body" weight="bold" color="textHeading">
                                {formatCurrency(schedule.reduce((sum, row) => sum + row.payment, 0))}
                            </Text>
                        </Box>
                        <Box row justify="space-between" mb="xs">
                            <Text variant="caption" color="tertiary">Total Principal:</Text>
                            <Text variant="caption" weight="bold" style={{ color: theme.colors.income }}>
                                {formatCurrency(schedule.reduce((sum, row) => sum + row.principalPortion, 0))}
                            </Text>
                        </Box>
                        <Box row justify="space-between">
                            <Text variant="caption" color="tertiary">Total Interest:</Text>
                            <Text variant="caption" weight="bold" style={{ color: theme.colors.expense }}>
                                {formatCurrency(schedule.reduce((sum, row) => sum + row.interestPortion, 0))}
                            </Text>
                        </Box>
                    </Box>
                </Box>
            )}
        </Box>
    );
}

const styles = StyleSheet.create({});
