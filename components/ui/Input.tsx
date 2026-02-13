import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { StyleSheet, TextInput, TextInputProps, TouchableOpacity } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import { Box } from './Box';
import { Text } from './Text';

interface InputProps extends TextInputProps {
    label?: string;
    isPassword?: boolean;
    borderless?: boolean;
    noMargin?: boolean;
}

export const Input: React.FC<InputProps> = ({
    label,
    isPassword,
    borderless,
    noMargin,
    style,
    ...props
}) => {
    const { theme } = useUnistyles();
    const [showPassword, setShowPassword] = useState(false);

    return (
        <Box mb={noMargin ? undefined : "lg"}>
            {label && (
                <Text variant="body" weight="medium" color="tertiary" style={{ marginBottom: 8 }}>
                    {label}
                </Text>
            )}
            <Box style={styles.inputContainer}>
                <TextInput
                    style={[
                        styles.input,
                        {
                            borderColor: borderless ? 'transparent' : theme.colors.border,
                            borderWidth: borderless ? 0 : 1,
                            color: theme.colors.textHeading,
                            paddingRight: isPassword ? 44 : 16,
                            fontFamily: 'SpaceGrotesk_400Regular'
                        },
                        style
                    ]}
                    secureTextEntry={isPassword && !showPassword}
                    placeholderTextColor={theme.colors.textBody}
                    {...props}
                />
                {isPassword && (
                    <TouchableOpacity
                        style={styles.toggle}
                        onPress={() => setShowPassword(!showPassword)}
                    >
                        <Ionicons
                            name={showPassword ? "eye-off-outline" : "eye-outline"}
                            size={20}
                            color={theme.colors.textBody}
                        />
                    </TouchableOpacity>
                )}
            </Box>
        </Box>
    );
};

const styles = StyleSheet.create({
    inputContainer: {
        position: 'relative',
    },
    input: {
        height: 56,
        borderWidth: 1,
        borderRadius: 28,
        paddingHorizontal: 16,
        fontSize: 14,
    },
    toggle: {
        position: 'absolute',
        right: 16,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
    }
});
