import { Box, Text } from '@/components/ui';
import { CategoryBreakdown } from '@/hooks/useExpenseBreakdownData';
import React from 'react';
import Animated, {
    FadeIn,
    FadeOut,
    useSharedValue
} from 'react-native-reanimated';
import { useUnistyles } from 'react-native-unistyles';

interface DonutCenterProps {
    totalAmount: number;
    selectedCategory: CategoryBreakdown | null;
    currency?: string;
}

export function DonutCenter({ totalAmount, selectedCategory, currency = '$' }: DonutCenterProps) {
    const { theme } = useUnistyles();
    const opacity = useSharedValue(1);

    const formattedTotal = totalAmount.toLocaleString(undefined, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    });

    const formattedCategoryAmount = selectedCategory?.amount?.toLocaleString(undefined, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    });

    return (
        <Box
            center
            style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                zIndex: 1,
            }}
            pointerEvents="none"
        >
            <Box
                center
                style={{
                    width: 140,
                    height: 140,
                    borderRadius: 70,
                }}
            >
                {selectedCategory ? (
                    <Animated.View
                        key="selected"
                        entering={FadeIn.duration(200)}
                        exiting={FadeOut.duration(200)}
                        style={{ alignItems: 'center', width: '100%', paddingHorizontal: 20 }}
                    >
                        <Text style={{ fontSize: 32, marginBottom: 4 }}>
                            {selectedCategory.icon}
                        </Text>
                        <Text
                            variant="caption"
                            weight="bold"
                            color="textBody"
                            numberOfLines={1}
                            style={{ textTransform: 'uppercase', letterSpacing: 1, marginBottom: 2 }}
                        >
                            {selectedCategory.name}
                        </Text>
                        <Text variant="heading" weight="bold" color="textHeading">
                            {currency}{formattedCategoryAmount}
                        </Text>
                    </Animated.View>
                ) : (
                    <Animated.View
                        key="total"
                        entering={FadeIn.duration(200)}
                        exiting={FadeOut.duration(200)}
                        style={{ alignItems: 'center' }}
                    >
                        <Text
                            variant="caption"
                            weight="bold"
                            color="textBody"
                            style={{ textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}
                        >
                            Total Spent
                        </Text>
                        <Text variant="title" weight="bold" color="textHeading" style={{ fontSize: 24 }}>
                            {currency}{formattedTotal}
                        </Text>
                    </Animated.View>
                )}
            </Box>
        </Box>
    );
}
