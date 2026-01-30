import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import { Box } from './Box';
import { Text } from './Text';

interface SocialButtonProps {
    type: 'google' | 'apple';
    onPress?: () => void;
    loading?: boolean;
}

export const SocialButton: React.FC<SocialButtonProps> = ({ type, onPress, loading }) => {
    const { theme } = useUnistyles();

    const config = {
        google: { icon: 'logo-google' as const, label: 'Google', color: theme.colors.secondary },
        apple: { icon: 'logo-apple' as const, label: 'Apple', color: theme.colors.secondary }
    }[type];

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={loading}
            style={[
                styles.button,
                { borderColor: theme.colors.border, opacity: loading ? 0.6 : 1 }
            ]}
        >

            <Box row center gap="sm">
                <Ionicons name={config.icon as any} size={20} color={config.color} />
                <Text variant="body" weight="medium" color="textHeading">
                    {config.label}
                </Text>
            </Box>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        flex: 1,
        height: 56,
        borderWidth: 1,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
    }
});
