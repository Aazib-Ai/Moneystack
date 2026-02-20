import { Box, Text } from '@/components/ui';
import { Bill } from '@/types/budget';
import { formatCurrency } from '@/utils/currency'; // Adjust as needed
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface BillListProps {
    bills: Bill[];
    onAddBill: () => void;
    onEditBill: (bill: Bill) => void;
}

export function BillList({ bills, onAddBill, onEditBill }: BillListProps) {
    const { theme } = useUnistyles();

    if (bills.length === 0) {
        return (
            <Box mt="md">
                <Text variant="subheading" weight="bold" mb="sm">Bills</Text>
                <Pressable
                    onPress={onAddBill}
                    style={({ pressed }) => [
                        styles.emptyContainer,
                        {
                            borderColor: theme.colors.border,
                            backgroundColor: pressed ? theme.colors.border : theme.colors.surface,
                            borderRadius: theme.radii.card,
                        }
                    ]}
                >
                    <Ionicons name="add-circle-outline" size={24} color={theme.colors.primary} />
                    <Text variant="body" color="tertiary" ml="sm">Add your first bill</Text>
                </Pressable>
            </Box>
        );
    }

    return (
        <Box mt="md">
            <Box row justify="space-between" align="center" mb="sm">
                <Text variant="subheading" weight="bold">Bills</Text>
                <Pressable onPress={onAddBill} hitSlop={8}>
                    <Ionicons name="add" size={24} color={theme.colors.primary} />
                </Pressable>
            </Box>

            <View style={[styles.listContainer, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.card }]}>
                {bills.map((bill, index) => (
                    <Pressable
                        key={bill.id}
                        onPress={() => onEditBill(bill)}
                        style={({ pressed }) => [
                            styles.billItem,
                            index < bills.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.colors.border },
                            pressed && { backgroundColor: theme.colors.border + '50' }
                        ]}
                    >
                        <Box>
                            <Box row align="center" gap="sm">
                                <Text variant="body" weight="bold">{bill.name}</Text>
                                {bill.isSystemLocked && (
                                    <Ionicons name="lock-closed" size={14} color={theme.colors.tertiary} />
                                )}
                            </Box>
                            <Text variant="caption" color="tertiary">
                                {bill.recurrence}
                            </Text>
                        </Box>
                        <Text variant="body" weight="bold" color="expense">
                            {formatCurrency(bill.amount, 'PKR')}
                        </Text>
                    </Pressable>
                ))}
            </View>
        </Box>
    );
}

const styles = StyleSheet.create({
    emptyContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        borderWidth: 1,
        borderStyle: 'dashed',
    },
    listContainer: {
        overflow: 'hidden',
    },
    billItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    }
});
