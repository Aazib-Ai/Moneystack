/**
 * Empty Asset State
 * 
 * Shown when user has no assets. Educational CTA to add first asset.
 * Mirrors EmptyLoanState.tsx.
 */

import { Box, Text } from '@/components/ui';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface EmptyAssetStateProps {
    onAddAsset: () => void;
}

export default function EmptyAssetState({ onAddAsset }: EmptyAssetStateProps) {
    const { theme } = useUnistyles();

    return (
        <Box center p="xxl" style={styles.container}>
            <Box
                center
                style={[
                    styles.iconContainer,
                    { backgroundColor: theme.colors.assetAccentLight },
                ]}
            >
                <Text style={{ fontSize: 48 }}>📊</Text>
            </Box>
            <Text
                variant="heading"
                weight="bold"
                color="textHeading"
                mt="lg"
                center
            >
                Track Your Assets
            </Text>
            <Text
                variant="body"
                color="tertiary"
                mt="sm"
                center
                style={styles.description}
            >
                Add your assets to see your real net worth,{'\n'}
                track investments, and monitor liquidity.
            </Text>

            <TouchableOpacity
                onPress={onAddAsset}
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
                    Add Your First Asset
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
        alignItems: 'center',
        justifyContent: 'center',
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
