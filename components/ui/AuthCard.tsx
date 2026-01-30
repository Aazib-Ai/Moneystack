import React from 'react';
import { StyleSheet } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import { Box, BoxProps } from './Box';

export const AuthCard: React.FC<BoxProps> = ({ children, style, ...props }) => {
    const { theme } = useUnistyles();

    return (
        <Box
            flex={1}
            bg="surface"
            px="lg"
            pt="xxl"
            style={[
                styles.card,
                {
                    marginTop: -20, // Overlap the header
                    backgroundColor: theme.colors.surface
                },
                style
            ]}
            {...props}
        >
            {children}
        </Box>
    );
};

const styles = StyleSheet.create({
    card: {
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
    }
});
