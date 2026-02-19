/**
 * Empty Goal State
 * 
 * Shown when user has no goals. Educational CTA to create first goal.
 * Mirrors EmptyLoanState.tsx pattern.
 */

import { Box, Text } from '@/components/ui';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface EmptyGoalStateProps {
    onAddGoal: () => void;
}

export default function EmptyGoalState({ onAddGoal }: EmptyGoalStateProps) {
    const { theme } = useUnistyles();

    return (
        <Box center p="xxl" style={styles.container}>
            <Box
                center
                style={[
                    styles.iconContainer,
                    { backgroundColor: theme.colors.goalAccentLight },
                ]}
            >
                <Text style={{ fontSize: 48 }}>🎯</Text>
            </Box>
            <Text
                variant="heading"
                weight="bold"
                color="textHeading"
                mt="lg"
                center
            >
                Turn Money into Missions
            </Text>
            <Text
                variant="body"
                color="tertiary"
                mt="sm"
                center
                style={styles.description}
            >
                Create your first goal to get a plan.{'\n'}
                Save for things you want or pay off debt faster.
            </Text>

            <TouchableOpacity
                onPress={onAddGoal}
                activeOpacity={0.8}
                style={[
                    styles.addButton,
                    { backgroundColor: theme.colors.primary },
                ]}
            >
                <Ionicons name="add" size={20} color={theme.colors.textOnActiveTab} />
                <Text
                    variant="body"
                    weight="bold"
                    style={{ color: theme.colors.textOnActiveTab, marginLeft: 6 }}
                >
                    Create Your First Goal
                </Text>
            </TouchableOpacity>
        </Box>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: 40,
    },
    iconContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
    },
    description: {
        maxWidth: 280,
        lineHeight: 20,
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 14,
        borderRadius: 999,
        marginTop: 24,
    },
});
