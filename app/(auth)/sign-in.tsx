import { AuthCard, AuthHeader, Box, ErrorMessage, Input, SocialButton, Text } from "@/components/ui";
import { useUserSync } from "@/hooks/useUserSync";
import { useOAuth, useSignIn } from "@clerk/clerk-expo";
import { Link, useRouter } from "expo-router";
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

export default function SignInScreen() {
    const { signIn, setActive, isLoaded } = useSignIn();
    const router = useRouter();
    const { theme } = useUnistyles();
    const { syncUser } = useUserSync();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // OAuth handlers
    const { startOAuthFlow: startGoogleOAuth } = useOAuth({ strategy: "oauth_google" });
    const { startOAuthFlow: startAppleOAuth } = useOAuth({ strategy: "oauth_apple" });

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
                await syncUser();
                router.replace("/(tabs)");
            } else if (result.status === "needs_second_factor") {
                // Email verification required - prepare and send verification code
                await signIn.prepareSecondFactor({
                    strategy: "email_code",
                });
                router.push({
                    pathname: "/(auth)/verify",
                    params: {
                        type: "sign-in-2fa",
                        email: email
                    }
                });
            } else if (result.status === "needs_first_factor") {
                setError("Please verify your email address first.");
            } else {
                setError("Something went wrong. Please try again.");
            }
        } catch (err: any) {
            setError(err.errors?.[0]?.message || "Invalid email or password");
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

    const handleForgotPassword = () => {
        router.push("/(auth)/forgot-password");
    };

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
                    title="Welcome Back!"
                    subtitle="Sign in to continue your journey with us"
                    pb={100}
                />

                <AuthCard pt="xxl" style={{ marginTop: 60 }}>
                    <Box height={30} />
                    <ErrorMessage message={error} />

                    <Input
                        label="Email"
                        placeholder="Enter Your Email/Phone Number"
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        keyboardType="email-address"
                    />

                    <Input
                        label="Password"
                        placeholder="••••••••"
                        value={password}
                        onChangeText={setPassword}
                        isPassword
                    />

                    <Box row justify="flex-end" align="center" mb="lg">
                        <TouchableOpacity onPress={handleForgotPassword}>
                            <Text variant="body" color="textHeading" weight="medium">
                                Forgot password?
                            </Text>
                        </TouchableOpacity>
                    </Box>

                    <TouchableOpacity
                        style={[
                            styles.button,
                            {
                                backgroundColor: theme.colors.primary,
                                shadowColor: theme.colors.shadow,
                            },
                            loading && { opacity: 0.7 }
                        ]}
                        onPress={onSignIn}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color={theme.colors.secondary} />
                        ) : (
                            <Text variant="button" color="secondary" weight="bold">Sign In</Text>
                        )}
                    </TouchableOpacity>

                    <Box height={20} />

                    <Box row center my="xl">
                        <Box flex={1} height={1} bg="border" />
                        <Text color="tertiary" style={{ marginHorizontal: 16 }}>OR</Text>
                        <Box flex={1} height={1} bg="border" />
                    </Box>

                    <Box row gap="md" mb="xl">
                        <SocialButton type="google" onPress={onGoogleSignIn} loading={loading} />
                        <SocialButton type="apple" onPress={onAppleSignIn} loading={loading} />
                    </Box>

                    <Box row center mb="xxl">
                        <Text color="textBody">Don&apos;t have an account? </Text>
                        <Link href="/(auth)/sign-up" asChild>
                            <TouchableOpacity>
                                <Text color="secondary" weight="bold">Sign up</Text>
                            </TouchableOpacity>
                        </Link>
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
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    }
});
