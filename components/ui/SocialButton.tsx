import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import { Box } from './Box';
import { Text } from './Text';

interface SocialButtonProps {
    type: 'google' | 'facebook';
    onPress?: () => void;
}

export const SocialButton: React.FC<SocialButtonProps> = ({ type, onPress }) => {
    const { theme } = useUnistyles();

    const config = {
        google: {
            icon: 'logo-google',
            label: 'Google',
            color: '#DB4437'
        },
        facebook: {
            icon: 'logo-facebook',
            label: 'Facebook',
            color: '#4267B2'
        }
    }[type];

    return (
        <TouchableOpacity
            onPress={onPress}
            style={[
                styles.button,
                { borderColor: theme.colors.border }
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
