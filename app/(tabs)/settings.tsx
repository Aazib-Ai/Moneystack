import { Box, Text } from '@/components/ui';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

export default function SettingsScreen() {
    const { theme } = useUnistyles();
    const router = useRouter();

    const settingsItems = [
        {
            icon: 'wallet' as const,
            label: 'Budget & Bills',
            onPress: () => router.push('/settings/budget' as any),
        },
        {
            icon: 'pricetags' as const,
            label: 'Manage Categories',
            onPress: () => router.push('/categories' as any),
        },
        // Add more settings items here as needed
    ];

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
            {/* Header */}
            <Box px="lg" py="md" style={{ borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
                <Text variant="title" weight="bold">
                    Settings
                </Text>
            </Box>

            {/* Settings List */}
            <ScrollView style={styles.scrollView}>
                <Box px="lg" py="md">
                    {settingsItems.map((item, index) => (
                        <Pressable
                            key={index}
                            testID={item.label === 'Manage Categories' ? 'manage-categories-item' : undefined}
                            style={[
                                styles.settingItem,
                                {
                                    backgroundColor: theme.colors.surface,
                                    borderRadius: theme.radii.card,
                                    marginBottom: 12,
                                },
                            ]}
                            onPress={item.onPress}
                        >
                            <Box row align="center" gap="md">
                                <Box
                                    style={[
                                        styles.iconContainer,
                                        {
                                            backgroundColor: theme.colors.primary + '20',
                                            borderRadius: theme.radii.small,
                                        },
                                    ]}
                                >
                                    <Ionicons name={item.icon} size={24} color={theme.colors.primary} />
                                </Box>
                                <Text variant="subheading" weight="medium" color="textHeading">
                                    {item.label}
                                </Text>
                            </Box>
                            <Ionicons name="chevron-forward" size={20} color={theme.colors.textBody} />
                        </Pressable>
                    ))}
                </Box>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    iconContainer: {
        width: 48,
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
