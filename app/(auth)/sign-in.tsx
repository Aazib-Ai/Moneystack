import { Box } from "@/components/ui/Box";
import { Text } from "@/components/ui/Text";
import { useSignIn } from "@clerk/clerk-expo";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    TextInput,
    TouchableOpacity,
} from "react-native";
import { useUnistyles } from "react-native-unistyles";

export default function SignInScreen() {
    const { signIn, setActive, isLoaded } = useSignIn();
    const router = useRouter();
    const { theme } = useUnistyles();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const onSignIn = async () => {
        if (!isLoaded) return;

        setLoading(true);
        setError("");

        try {
            const result = await signIn.create({
                identifier: email,
                password,
            });

            if (result.status === "complete") {
                await setActive({ session: result.createdSessionId });
                router.replace("/(tabs)");
            } else {
                console.log("Sign in result:", result);
                setError("Something went wrong. Please try again.");
            }
        } catch (err: any) {
            console.error("Sign in error:", err);
            setError(err.errors?.[0]?.message || "Invalid email or password");
        } finally {
            setLoading(false);
        }
    };

    const styles = {
        container: {
            flex: 1,
            backgroundColor: theme.colors.background,
        },
        errorContainer: {
            backgroundColor: '#fef2f2',
            borderRadius: theme.radii.small,
        },
        input: {
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
            borderRadius: theme.radii.input,
            padding: theme.spacing.md,
            fontSize: theme.typography.fontSize.subheading,
            fontFamily: theme.typography.fontFamily.regular,
            color: theme.colors.textHeading,
        },
        button: {
            backgroundColor: theme.colors.primary,
            padding: theme.spacing.md,
            borderRadius: theme.radii.input,
            alignItems: "center",
        },
        buttonDisabled: {
            opacity: 0.7,
        },
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.container}
        >
            <Box flex={1} justify="center" px="lg">
                <Text variant="title" color="textHeading" style={{ marginBottom: 8 }}>
                    Welcome Back
                </Text>
                <Text variant="subheading" color="textBody" style={{ marginBottom: 32 }}>
                    Sign in to your account
                </Text>

                {error ? (
                    <Box p="md" mb="md" style={styles.errorContainer}>
                        <Text color="textHeading" style={{ color: '#dc2626' }}>{error}</Text>
                    </Box>
                ) : null}

                <Box gap="md" mb="lg">
                    <TextInput
                        style={styles.input}
                        placeholder="Email"
                        placeholderTextColor={theme.colors.textBody}
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        keyboardType="email-address"
                    />

                    <TextInput
                        style={styles.input}
                        placeholder="Password"
                        placeholderTextColor={theme.colors.textBody}
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />
                </Box>

                <TouchableOpacity
                    style={[styles.button, loading && styles.buttonDisabled]}
                    onPress={onSignIn}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color={theme.colors.inverseText} />
                    ) : (
                        <Text variant="button" color="inverseText">Sign In</Text>
                    )}
                </TouchableOpacity>

                <Box row center mt="lg">
                    <Text color="textBody">Don't have an account? </Text>
                    <Link href="/(auth)/sign-up" asChild>
                        <TouchableOpacity>
                            <Text color="primary" weight="semibold">Sign Up</Text>
                        </TouchableOpacity>
                    </Link>
                </Box>
            </Box>
        </KeyboardAvoidingView>
    );
}
