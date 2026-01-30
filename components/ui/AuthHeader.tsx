import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { useUnistyles } from 'react-native-unistyles';
import { Box } from './Box';
import { Text } from './Text';

interface AuthHeaderProps {
    title: string;
    subtitle: string;
    pb?: 'xl' | 'xxl' | number;
}

export const AuthHeader: React.FC<AuthHeaderProps> = ({ title, subtitle, pb = "xxl" }) => {
    const { theme } = useUnistyles();

    return (
        <Box pt="xxl" px="lg" pb={pb as any} bg="primary">
            <Box mb="xl">
                <Box row align="center" gap="sm">
                    <Box
                        width={32}
                        height={32}
                        bg="secondary"
                        center
                        style={{ borderRadius: 8 }}
                    >
                        <Ionicons name="layers" size={20} color={theme.colors.inverseText} />
                    </Box>
                    <Text variant="heading" color="secondary" weight="bold">LOGO</Text>
                </Box>
            </Box>

            <Text variant="display" color="secondary" weight="bold" style={{ lineHeight: 40 }}>
                {title}
            </Text>
            <Text variant="subheading" color="secondary" style={{ opacity: 0.6, marginTop: 16 }}>
                {subtitle}
            </Text>
        </Box>
    );
};
