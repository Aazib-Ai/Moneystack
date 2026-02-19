import { Box, Text } from '@/components/ui';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { useUnistyles } from 'react-native-unistyles';

export function EmptyState() {
    const { theme } = useUnistyles();

    return (
        <Box flex={1} center p="xl">
            <Box
                center
                mb="lg"
                style={{
                    width: 100,
                    height: 100,
                    borderRadius: 50,
                    backgroundColor: theme.colors.surface,
                    borderWidth: 1,
                    borderColor: theme.colors.border
                }}
            >
                <Ionicons name="receipt-outline" size={48} color={theme.colors.tertiary} />
            </Box>
            <Text variant="heading" weight="bold" color="textHeading" mb="xs">
                No Expenses Yet
            </Text>
            <Text variant="body" color="textBody" center>
                Your spending breakdown will appear here once you add some transactions for this period.
            </Text>
        </Box>
    );
}
