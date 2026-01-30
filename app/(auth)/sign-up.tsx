import { Box } from "@/components/ui/Box";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Text } from "@/components/ui/Text";
import { useSignUp } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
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

export default function SignUpScreen() {
    const { signUp, setActive, isLoaded } = useSignUp();
    const router = useRouter();
    const { theme } = useUnistyles();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [pendingVerification, setPendingVerification] = useState(false);
    const [code, setCode] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const onSignUp = async () => {
        if (!isLoaded) return;

        setLoading(true);
        setError("");

        try {
            await signUp.create({
                emailAddress: email,
                password,
            });

            // Send email verification code
            await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
            setPendingVerification(true);
        } catch (err: any) {
            console.error("Sign up error:", err);
            setError(err.errors?.[0]?.message || "Failed to sign up");
        } finally {
            setLoading(false);
        }
    };

    const onVerify = async () => {
        if (!isLoaded) return;

        setLoading(true);
        setError("");

        try {
            const result = await signUp.attemptEmailAddressVerification({
                code,
            });

            if (result.status === "complete") {
                await setActive({ session: result.createdSessionId });
                router.replace("/(tabs)");
            } else {
                console.log("Verification result:", result);
                setError("Verification incomplete. Please try again.");
            }
        } catch (err: any) {
            console.error("Verification error:", err);
            setError(err.errors?.[0]?.message || "Invalid verification code");
        } finally {
            setLoading(false);
        }
    };

    const styles = {
        container: {
            flex: 1,
            backgroundColor: theme.colors.background,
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
            alignItems: "center" as const,
        },
        buttonDisabled: {
            opacity: 0.7,
        },
    };

    if (pendingVerification) {
        return (
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.container}
            >
                <Box flex={1} justify="center" px="lg">
                    <Text variant="title" color="textHeading" style={{ marginBottom: 8 }}>
                        Verify Your Email
                    </Text>
                    <Text variant="subheading" color="textBody" style={{ marginBottom: 32 }}>
                        We sent a verification code to {email}
                    </Text>

                    <ErrorMessage message={error} />

                    <Box gap="md" mb="lg">
                        <TextInput
                            style={styles.input}
                            placeholder="Verification Code"
                            placeholderTextColor={theme.colors.textBody}
                            value={code}
                            onChangeText={setCode}
                            keyboardType="number-pad"
                        />
                    </Box>

                    <TouchableOpacity
                        style={[styles.button, loading && styles.buttonDisabled]}
                        onPress={onVerify}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color={theme.colors.inverseText} />
                        ) : (
                            <Text variant="button" color="inverseText">Verify Email</Text>
                        )}
                    </TouchableOpacity>
                </Box>
            </KeyboardAvoidingView>
        );
    }

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.container}
        >
            <Box flex={1} justify="center" px="lg">
                <Text variant="title" color="textHeading" style={{ marginBottom: 8 }}>
                    Create Account
                </Text>
                <Text variant="subheading" color="textBody" style={{ marginBottom: 32 }}>
                    Sign up to get started
                </Text>

                <ErrorMessage message={error} />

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

                    <Box style={{ position: 'relative' }}>
                        <TextInput
                            style={[styles.input, { paddingRight: 50 }]}
                            placeholder="Password"
                            placeholderTextColor={theme.colors.textBody}
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry={!showPassword}
                        />
                        <TouchableOpacity
                            style={{
                                position: 'absolute',
                                right: 12,
                                height: '100%',
                                justifyContent: 'center',
                                alignItems: 'center',
                            }}
                            onPress={() => setShowPassword(!showPassword)}
                        >
                            <Ionicons
                                name={showPassword ? "eye-off-outline" : "eye-outline"}
                                size={20}
                                color={theme.colors.textBody}
                            />
                        </TouchableOpacity>
                    </Box>
                </Box>

                <TouchableOpacity
                    style={[styles.button, loading && styles.buttonDisabled]}
                    onPress={onSignUp}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color={theme.colors.inverseText} />
                    ) : (
                        <Text variant="button" color="inverseText">Sign Up</Text>
                    )}
                </TouchableOpacity>

                <Box row center mt="lg">
                    <Text color="textBody">Already have an account? </Text>
                    <Link href="/(auth)/sign-in" asChild>
                        <TouchableOpacity>
                            <Text color="primary" weight="semibold">Sign In</Text>
                        </TouchableOpacity>
                    </Link>
                </Box>
            </Box>
        </KeyboardAvoidingView>
    );
}
