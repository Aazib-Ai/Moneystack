import { Box, Text } from '@/components/ui';
import { Transaction } from '@/types/transaction';
import { TouchableOpacity } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface TransactionItemProps {
    transaction: Transaction;
    onPress?: (transaction: Transaction) => void;
}

export function TransactionItem({ transaction, onPress }: TransactionItemProps) {
    const { theme } = useUnistyles();

    const isExpense = transaction.type === 'expense';

    // Card Style Logic:
    // - White Background (Surface)
    // - Soft Shadow
    // - Rounded Corners

    const amountColor = isExpense ? theme.colors.textHeading : '#2E7D32'; // Darker natural green
    const iconName = isExpense ? 'cart.fill' : 'arrow.down.circle.fill'; // More tangible icons
    const iconBg = isExpense ? '#F5F5F5' : '#E8F5E9'; // Subtle backgrounds
    const iconColor = isExpense ? '#616161' : '#2E7D32';

    // Helper for amounts
    const formattedAmount = transaction.amount.toLocaleString(undefined, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    });

    return (
        <TouchableOpacity onPress={() => onPress?.(transaction)} activeOpacity={0.8} style={{ marginBottom: 12 }}>
            <Box
                row
                align="center"
                justify="space-between"
                p="md"
                style={{
                    backgroundColor: theme.colors.surface,
                    borderRadius: 20, // Modern soft roundness
                    // Soft Shadow (Elevation)
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.05,
                    shadowRadius: 8,
                    elevation: 2,
                }}
            >
                <Box row align="center" gap="md">


                    {/* Details */}
                    <Box>
                        <Text
                            variant="subheading"
                            weight="bold"
                            color="textHeading"
                            style={{ fontSize: 16 }}
                        >
                            {transaction.note || (isExpense ? 'Expense' : 'Income')}
                        </Text>
                        <Text variant="caption" color="textBody" style={{ marginTop: 2 }}>
                            {transaction.category_id ? 'Groceries' : 'Uncategorized'}
                        </Text>
                    </Box>
                </Box>

                {/* Amount */}
                <Text
                    variant="heading"
                    weight="bold"
                    style={{
                        color: amountColor,
                        fontSize: 17
                    }}
                >
                    {isExpense ? '-' : '+'}{formattedAmount}
                </Text>
            </Box>
        </TouchableOpacity>
    );
}
