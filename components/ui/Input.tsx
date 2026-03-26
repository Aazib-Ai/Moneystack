import { useReducedMotion } from '@/hooks/useReducedMotion';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, TextInput, TextInputProps, TouchableOpacity } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import { Box } from './Box';
import { Text } from './Text';

/**
 * Enhanced text input with semantic-theme styling, icon slots, and validation UI.
 *
 * Features:
 * - Focus border transition (respects reduced-motion preference)
 * - Error/helper messaging
 * - Prefix/suffix icon support
 * - Password visibility toggle
 * - Semantic token-driven colors and radii
 */
interface InputProps extends TextInputProps {
    /** Optional field label shown above the input. */
    label?: string;
    /** Optional helper text shown below input when no error exists. */
    helperText?: string;
    /** Optional error message shown in error state. */
    errorMessage?: string;
    /** Enables secure entry with eye toggle action. */
    isPassword?: boolean;
    /** Optional prefix icon name (Ionicons). */
    prefixIcon?: string;
    /** Optional suffix icon name (Ionicons). Ignored when isPassword is true. */
    suffixIcon?: string;
    /** Callback for suffix icon press when suffixIcon is provided. */
    onSuffixPress?: () => void;
    /** Removes border styles for embedded/plain input usage. */
    borderless?: boolean;
    /** Removes default bottom margin wrapper. */
    noMargin?: boolean;
}

export const Input: React.FC<InputProps> = ({
    label,
    helperText,
    errorMessage,
    isPassword,
    prefixIcon,
    suffixIcon,
    onSuffixPress,
    borderless,
    noMargin,
    style,
    onFocus,
    onBlur,
    ...props
}) => {
    const { theme } = useUnistyles();
    const reduceMotion = useReducedMotion();
    const [showPassword, setShowPassword] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const borderColorAnim = useRef(new Animated.Value(0)).current;

    const hasError = !!errorMessage;

    useEffect(() => {
        Animated.timing(borderColorAnim, {
            toValue: isFocused ? 1 : 0,
            duration: reduceMotion ? 0 : 200,
            useNativeDriver: false,
        }).start();
    }, [isFocused, borderColorAnim, reduceMotion]);

    const handleFocus = (e: any) => {
        setIsFocused(true);
        onFocus?.(e);
    };

    const handleBlur = (e: any) => {
        setIsFocused(false);
        onBlur?.(e);
    };

    const borderColor = hasError
        ? theme.colors.error
        : borderColorAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [theme.colors.border, theme.colors.primary],
        });

    const paddingLeft = prefixIcon ? 48 : 16;
    const paddingRight = (isPassword || suffixIcon) ? 48 : 16;

    return (
        <Box mb={noMargin ? undefined : "lg"}>
            {label && (
                <Text variant="body" weight="medium" color="tertiary" style={{ marginBottom: 8 }}>
                    {label}
                </Text>
            )}
            <Box style={styles.inputContainer}>
                {prefixIcon && (
                    <Box style={styles.prefixIcon}>
                        <Ionicons
                            name={prefixIcon as any}
                            size={20}
                            color={theme.colors.textBody}
                        />
                    </Box>
                )}
                <Animated.View
                    style={[
                        styles.inputWrapper,
                        {
                            borderRadius: theme.radii.input,
                            borderWidth: borderless ? 0 : 1,
                            borderColor: borderless ? 'transparent' : borderColor,
                        },
                    ]}
                >
                    <TextInput
                        style={[
                            styles.input,
                            {
                                color: theme.colors.textHeading,
                                paddingLeft,
                                paddingRight,
                                fontFamily: 'SpaceGrotesk_400Regular',
                            },
                            style
                        ]}
                        secureTextEntry={isPassword && !showPassword}
                        placeholderTextColor={theme.colors.textBody}
                        accessibilityLabel={props.accessibilityLabel || label || props.placeholder || 'Input field'}
                        accessibilityHint={hasError ? errorMessage : helperText}
                        onFocus={handleFocus}
                        onBlur={handleBlur}
                        {...props}
                    />
                </Animated.View>
                {isPassword && (
                    <TouchableOpacity
                        style={styles.suffixIcon}
                        onPress={() => setShowPassword(!showPassword)}
                        accessibilityLabel={showPassword ? "Hide password" : "Show password"}
                        accessibilityRole="button"
                        accessibilityHint="Toggles password visibility"
                    >
                        <Ionicons
                            name={showPassword ? "eye-off-outline" : "eye-outline"}
                            size={20}
                            color={theme.colors.textBody}
                        />
                    </TouchableOpacity>
                )}
                {suffixIcon && !isPassword && (
                    <TouchableOpacity
                        style={styles.suffixIcon}
                        onPress={onSuffixPress}
                        disabled={!onSuffixPress}
                        accessibilityLabel="Suffix action"
                        accessibilityRole="button"
                        accessibilityHint="Activates trailing input action"
                    >
                        <Ionicons
                            name={suffixIcon as any}
                            size={20}
                            color={theme.colors.textBody}
                        />
                    </TouchableOpacity>
                )}
            </Box>
            {helperText && !hasError && (
                <Text 
                    variant="caption" 
                    color="tertiary" 
                    style={{ marginTop: 4, marginLeft: 16 }}
                >
                    {helperText}
                </Text>
            )}
            {hasError && (
                <Box 
                    style={{
                        marginTop: 4,
                        marginLeft: 16,
                        backgroundColor: theme.colors.errorSurface,
                        paddingHorizontal: 8,
                        paddingVertical: 4,
                        borderRadius: theme.radii.small,
                        alignSelf: 'flex-start',
                    }}
                >
                    <Text variant="caption" color="error">
                        {errorMessage}
                    </Text>
                </Box>
            )}
        </Box>
    );
};

const styles = StyleSheet.create({
    inputContainer: {
        position: 'relative',
    },
    inputWrapper: {
        overflow: 'hidden',
    },
    input: {
        height: 56,
        fontSize: 14,
    },
    prefixIcon: {
        position: 'absolute',
        left: 16,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
    },
    suffixIcon: {
        position: 'absolute',
        right: 16,
        minHeight: 44,
        minWidth: 44,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
    }
});
