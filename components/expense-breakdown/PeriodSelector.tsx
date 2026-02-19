import { Box, IconSymbol, Text } from '@/components/ui';
import React from 'react';
import { TouchableOpacity } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface PeriodSelectorProps {
    month: number;
    year: number;
    onPeriodChange: (month: number, year: number) => void;
}

export function PeriodSelector({ month, year, onPeriodChange }: PeriodSelectorProps) {
    const { theme } = useUnistyles();

    const handlePrev = () => {
        if (month === 0) onPeriodChange(11, year - 1);
        else onPeriodChange(month - 1, year);
    };

    const handleNext = () => {
        if (month === 11) onPeriodChange(0, year + 1);
        else onPeriodChange(month + 1, year);
    };

    const monthName = new Date(year, month).toLocaleString('default', { month: 'long' });

    return (
        <Box
            row
            align="center"
            justify="space-between"
            px="md"
            py="sm"
            mx="lg"
            mb="lg"
            style={{
                height: 48,
                borderRadius: 24,
                backgroundColor: theme.colors.surface,
                borderWidth: 1,
                borderColor: theme.colors.border
            }}
        >
            <TouchableOpacity onPress={handlePrev} style={{ padding: 8 }}>
                <IconSymbol name="chevron.left" size={20} color={theme.colors.textHeading} />
            </TouchableOpacity>

            <Text weight="bold" color="textHeading" style={{ fontSize: 16 }}>
                {monthName} {year}
            </Text>

            <TouchableOpacity onPress={handleNext} style={{ padding: 8 }}>
                <IconSymbol name="chevron.right" size={20} color={theme.colors.textHeading} />
            </TouchableOpacity>
        </Box>
    );
}
