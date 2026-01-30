import { AuthCard, AuthHeader, Box, ErrorMessage, Input, SocialButton, Text } from "@/components/ui";
import { useUserSync } from "@/hooks/useUserSync";
import { useOAuth, useSignIn } from "@clerk/clerk-expo";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
} from "react-native";
import { useUnistyles } from "react-native-unistyles";

WebBrowser.maybeCompleteAuthSession();

export default function ForgotPasswordScreen() {
    const { signIn, setActive, isLoaded } = useSignIn();
    const router = useRouter();
    const { theme } = useUnistyles();
    const { syncUser } = useUserSync();

    const [email, setEmail] = useState("");
    const [code, setCode] = useState("");
    const [password, setPassword] = useState("");
    const [successfulCreation, setSuccessfulCreation] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // OAuth handlers
    const { startOAuthFlow: startGoogleOAuth } = useOAuth({ strategy: "oauth_google" });
    const { startOAuthFlow: startAppleOAuth } = useOAuth({ strategy: "oauth_apple" });

    // Request reset code
    const onRequestReset = async () => {
        if (!isLoaded) return;
        setLoading(true);
        setError("");
        try {
            await signIn.create({
                strategy: "reset_password_email_code",
                identifier: email,
            });
            setSuccessfulCreation(true);
        } catch (err: any) {
            setError(err.errors?.[0]?.message || "Failed to send reset code");
        } finally {
            setLoading(false);
        }
    };

    // Reset password with code
    const onResetPassword = async () => {
        if (!isLoaded) return;
        setLoading(true);
        setError("");
        try {
            const result = await signIn.attemptFirstFactor({
                strategy: "reset_password_email_code",
                code,
                password,
            });

            if (result.status === "complete") {
                await setActive({ session: result.createdSessionId });
                await syncUser();
                router.replace("/(tabs)");
            } else {
                setError("Something went wrong. Please try again.");
            }
        } catch (err: any) {
            setError(err.errors?.[0]?.message || "Invalid code or password");
        } finally {
            setLoading(false);
        }
    };

    const onGoogleSignIn = useCallback(async () => {
        try {
            setLoading(true);
            const { createdSessionId, setActive: setOAuthActive } = await startGoogleOAuth();
            if (createdSessionId) {
                await setOAuthActive!({ session: createdSessionId });
                await syncUser();
                router.replace("/(tabs)");
            }
        } catch (err: any) {
            setError(err.errors?.[0]?.message || "Google sign in failed");
        } finally {
            setLoading(false);
        }
    }, [startGoogleOAuth, syncUser]);

    const onAppleSignIn = useCallback(async () => {
        try {
            setLoading(true);
            const { createdSessionId, setActive: setOAuthActive } = await startAppleOAuth();
            if (createdSessionId) {
                await setOAuthActive!({ session: createdSessionId });
                await syncUser();
                router.replace("/(tabs)");
            }
        } catch (err: any) {
            setError(err.errors?.[0]?.message || "Apple sign in failed");
        } finally {
            setLoading(false);
        }
    }, [startAppleOAuth, syncUser]);

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ flex: 1, backgroundColor: theme.colors.primary }}
        >
            <ScrollView
                contentContainerStyle={{ flexGrow: 1 }}
                bounces={false}
                keyboardShouldPersistTaps="handled"
            >
                <AuthHeader
                    title={successfulCreation ? "Reset Password" : "Forgot Password?"}
                    subtitle={successfulCreation
                        ? "Enter the code we sent to your email and choose a new password"
                        : "Don't worry, it happens. Enter your email and we'll send you a reset code."}
                />

                <AuthCard>
                    <ErrorMessage message={error} />

                    {!successfulCreation ? (
                        <>
                            <Input
                                label="Email"
                                placeholder="Enter Your Email"
                                value={email}
                                onChangeText={setEmail}
                                autoCapitalize="none"
                                keyboardType="email-address"
                            />

                            <TouchableOpacity
                                style={[
                                    styles.button,
                                    { backgroundColor: theme.colors.primary },
                                    loading && { opacity: 0.7 }
                                ]}
                                onPress={onRequestReset}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator color={theme.colors.secondary} />
                                ) : (
                                    <Text variant="button" color="secondary" weight="bold">Send Reset Code</Text>
                                )}
                            </TouchableOpacity>

                            <Box row center my="xl">
                                <Box flex={1} height={1} bg="border" />
                                <Text color="tertiary" style={{ marginHorizontal: 16 }}>OR</Text>
                                <Box flex={1} height={1} bg="border" />
                            </Box>

                            <Box row gap="md" mb="xl">
                                <SocialButton type="google" onPress={onGoogleSignIn} loading={loading} />
                                <SocialButton type="apple" onPress={onAppleSignIn} loading={loading} />
                            </Box>
                        </>
                    ) : (
                        <>
                            <Input
                                label="Verification Code"
                                placeholder="123456"
                                value={code}
                                onChangeText={setCode}
                                keyboardType="number-pad"
                            />

                            <Input
                                label="New Password"
                                placeholder="••••••••"
                                value={password}
                                onChangeText={setPassword}
                                isPassword
                            />

                            <TouchableOpacity
                                style={[
                                    styles.button,
                                    { backgroundColor: theme.colors.primary },
                                    loading && { opacity: 0.7 }
                                ]}
                                onPress={onResetPassword}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator color={theme.colors.secondary} />
                                ) : (
                                    <Text variant="button" color="secondary" weight="bold">Reset Password</Text>
                                )}
                            </TouchableOpacity>
                        </>
                    )}

                    <Box height={20} />

                    <Box row center mb="xxl">
                        <TouchableOpacity onPress={() => router.back()}>
                            <Text color="secondary" weight="bold">Back to Sign In</Text>
                        </TouchableOpacity>
                    </Box>
                </AuthCard>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    button: {
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    }
});
