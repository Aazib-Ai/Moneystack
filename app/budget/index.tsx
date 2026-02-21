/**
 * Budget Screen
 * 
 * Dedicated route at /budget, accessible from Settings.
 * Renders the BudgetOverview orchestrator component.
 */

import BudgetOverview from '@/components/budget/BudgetOverview';
import { Box, Text } from '@/components/ui';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

export default function BudgetScreen() {
    const { theme } = useUnistyles();
    const router = useRouter();

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
            {/* Header */}
            <Box
                row
                align="center"
                px="lg"
                py="md"
                style={{
                    borderBottomWidth: 1,
                    borderBottomColor: theme.colors.border,
                }}
            >
                <Pressable onPress={() => router.back()} hitSlop={8}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.textHeading} />
                </Pressable>
                <Text variant="heading" weight="bold" color="textHeading" style={{ marginLeft: 12, flex: 1 }}>
                    Budget
                </Text>
            </Box>

            <BudgetOverview />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});
