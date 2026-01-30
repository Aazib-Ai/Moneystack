import { AuthCard, AuthHeader, Box, ErrorMessage, Input, SocialButton, Text } from "@/components/ui";
import { useUserSync } from "@/hooks/useUserSync";
import { useOAuth, useSignUp } from "@clerk/clerk-expo";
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

export default function SignUpScreen() {
    const { signUp, setActive, isLoaded } = useSignUp();
    const router = useRouter();
    const { theme } = useUnistyles();
    const { syncUser } = useUserSync();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [pendingVerification, setPendingVerification] = useState(false);
    const [code, setCode] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // OAuth handlers
    const { startOAuthFlow: startGoogleOAuth } = useOAuth({ strategy: "oauth_google" });
    const { startOAuthFlow: startAppleOAuth } = useOAuth({ strategy: "oauth_apple" });

    const onSignUp = async () => {
        if (!isLoaded) return;
        setLoading(true);
        setError("");
        try {
            await signUp.create({
                emailAddress: email,
                password,
                firstName: name,
            });
            await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
            setPendingVerification(true);
        } catch (err: any) {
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
            const result = await signUp.attemptEmailAddressVerification({ code });
            if (result.status === "complete") {
                await setActive({ session: result.createdSessionId });
                await syncUser();
                router.replace("/(tabs)");
            } else {
                setError("Verification incomplete. Please try again.");
            }
        } catch (err: any) {
            setError(err.errors?.[0]?.message || "Invalid verification code");
        } finally {
            setLoading(false);
        }
    };

    const onGoogleSignUp = useCallback(async () => {
        try {
            setLoading(true);
            const { createdSessionId, setActive: setOAuthActive } = await startGoogleOAuth();
            if (createdSessionId) {
                await setOAuthActive!({ session: createdSessionId });
                await syncUser();
                router.replace("/(tabs)");
            }
        } catch (err: any) {
            setError(err.errors?.[0]?.message || "Google sign up failed");
        } finally {
            setLoading(false);
        }
    }, [startGoogleOAuth, syncUser]);

    const onAppleSignUp = useCallback(async () => {
        try {
            setLoading(true);
            const { createdSessionId, setActive: setOAuthActive } = await startAppleOAuth();
            if (createdSessionId) {
                await setOAuthActive!({ session: createdSessionId });
                await syncUser();
                router.replace("/(tabs)");
            }
        } catch (err: any) {
            setError(err.errors?.[0]?.message || "Apple sign up failed");
        } finally {
            setLoading(false);
        }
    }, [startAppleOAuth, syncUser]);

    if (pendingVerification) {
        return (
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1, backgroundColor: theme.colors.primary }}
            >
                <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
                    <AuthHeader
                        title="Verify Email"
                        subtitle={`We sent a code to ${email}`}
                    />
                    <AuthCard>
                        <ErrorMessage message={error} />
                        <Input
                            label="Verification Code"
                            placeholder="123456"
                            value={code}
                            onChangeText={setCode}
                            keyboardType="number-pad"
                        />
                        <TouchableOpacity
                            style={[styles.button, { backgroundColor: theme.colors.primary }]}
                            onPress={onVerify}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color={theme.colors.secondary} />
                            ) : (
                                <Text variant="button" color="secondary" weight="bold">Verify Email</Text>
                            )}
                        </TouchableOpacity>
                    </AuthCard>
                </ScrollView>
            </KeyboardAvoidingView>
        );
    }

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
                    title="Create Your New Account"
                    subtitle="Join smart and secure app made for you."
                />

                <AuthCard>
                    <ErrorMessage message={error} />

                    <Input
                        label="Name"
                        placeholder="Enter Your Name"
                        value={name}
                        onChangeText={setName}
                    />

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


                    <TouchableOpacity
                        style={[
                            styles.button,
                            { backgroundColor: theme.colors.primary },
                            loading && { opacity: 0.7 }
                        ]}
                        onPress={onSignUp}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color={theme.colors.secondary} />
                        ) : (
                            <Text variant="button" color="secondary" weight="bold">Sign Up</Text>
                        )}
                    </TouchableOpacity>

                    <Box row center my="xl">
                        <Box flex={1} height={1} bg="border" />
                        <Text color="tertiary" style={{ marginHorizontal: 16 }}>OR</Text>
                        <Box flex={1} height={1} bg="border" />
                    </Box>

                    <Box row gap="md" mb="xl">
                        <SocialButton type="google" onPress={onGoogleSignUp} loading={loading} />
                        <SocialButton type="apple" onPress={onAppleSignUp} loading={loading} />
                    </Box>

                    <Box row center mb="xxl">
                        <Text color="textBody">Already have an account? </Text>
                        <Link href="/(auth)/sign-in" asChild>
                            <TouchableOpacity>
                                <Text color="secondary" weight="bold">Sign in</Text>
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
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    }
});
