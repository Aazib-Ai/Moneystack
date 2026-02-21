/**
 * EmptyBudgetState
 * 
 * Shown when no budget is configured.
 * Invites user to set up their budget with a friendly CTA.
 * Mirrors EmptyLoanState.tsx pattern.
 */

import { Box, Text } from '@/components/ui';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface EmptyBudgetStateProps {
    onSetup: () => void;
}

export default function EmptyBudgetState({ onSetup }: EmptyBudgetStateProps) {
    const { theme } = useUnistyles();

    return (
        <Box flex={1} align="center" justify="center" p="xl">
            {/* Illustration */}
            <Box
                center
                style={[
                    styles.illustrationBox,
                    { backgroundColor: theme.colors.budgetAccentLight },
                ]}
            >
                <Text style={{ fontSize: 56 }}>📊</Text>
            </Box>

            {/* Headline */}
            <Text variant="heading" weight="bold" color="textHeading" style={styles.headline}>
                Take Control of Your Money
            </Text>

            {/* Description */}
            <Text
                variant="body"
                color="tertiary"
                style={styles.description}
            >
                Set budgets for the categories that matter, track your spending,
                and stop overspending — without the spreadsheet stress.
            </Text>

            {/* Sub-features */}
            <Box mt="md" mb="lg" style={{ gap: 8 }}>
                <Box row align="center" style={{ gap: 8 }}>
                    <Text style={{ fontSize: 14 }}>✅</Text>
                    <Text variant="body" color="textBody">50/30/20 guidance built in</Text>
                </Box>
                <Box row align="center" style={{ gap: 8 }}>
                    <Text style={{ fontSize: 14 }}>✅</Text>
                    <Text variant="body" color="textBody">Set strict caps on problem areas</Text>
                </Box>
                <Box row align="center" style={{ gap: 8 }}>
                    <Text style={{ fontSize: 14 }}>✅</Text>
                    <Text variant="body" color="textBody">Bills, EMIs & goals tracked together</Text>
                </Box>
            </Box>

            {/* CTA */}
            <Pressable
                onPress={onSetup}
                style={[
                    styles.ctaButton,
                    {
                        backgroundColor: theme.colors.primary,
                        borderRadius: theme.radii.button,
                    },
                ]}
            >
                <Text variant="subheading" weight="bold" color="secondary">
                    Set Up My Budget
                </Text>
            </Pressable>
        </Box>
    );
}

const styles = StyleSheet.create({
    illustrationBox: {
        width: 100,
        height: 100,
        borderRadius: 28,
        marginBottom: 24,
    },
    headline: {
        textAlign: 'center',
        marginBottom: 8,
    },
    description: {
        textAlign: 'center',
        lineHeight: 22,
        maxWidth: 300,
    },
    ctaButton: {
        paddingHorizontal: 32,
        paddingVertical: 14,
        alignItems: 'center',
    },
});
