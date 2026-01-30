import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { useUnistyles } from 'react-native-unistyles';
import { Box } from './Box';
import { Text } from './Text';

interface ErrorMessageProps {
    message: string;
    show?: boolean;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ message, show = true }) => {
    const { theme } = useUnistyles();

    if (!show || !message) return null;

    return (
        <Box
            p="md"
            mb="md"
            row
            align="center"
            gap="sm"
            bg="errorSurface"
            style={{
                borderRadius: theme.radii.input,
                borderWidth: 1,
                borderColor: theme.colors.error,
                borderLeftWidth: 6,
            }}
        >
            <Ionicons name="alert-circle" size={22} color={theme.colors.error} />
            <Box flex={1}>
                <Text color="textHeading" weight="semibold" variant="button">
                    {message}
                </Text>
            </Box>
        </Box>
    );
};
