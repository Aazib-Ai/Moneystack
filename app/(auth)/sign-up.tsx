import { AuthCard, AuthHeader, Box, ErrorMessage, Input, SocialButton, Text } from "@/components/ui";
import { useUserSync } from "@/hooks/useUserSync";
import { useOAuth, useSignUp } from "@clerk/clerk-expo";
import { Link, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useCallback, useEffect, useState } from "react";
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
    const [code, setCode] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [pendingVerification, setPendingVerification] = useState(false);
    const [timer, setTimer] = useState(60);
    const [canResend, setCanResend] = useState(false);

    // OAuth handlers
    const { startOAuthFlow: startGoogleOAuth } = useOAuth({ strategy: "oauth_google" });
    const { startOAuthFlow: startAppleOAuth } = useOAuth({ strategy: "oauth_apple" });

    // Timer for resend code
    useEffect(() => {
        let interval: any;
        if (pendingVerification && timer > 0 && !canResend) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        } else if (timer === 0) {
            setCanResend(true);
        }
        return () => clearInterval(interval);
    }, [pendingVerification, timer, canResend]);

    const validateEmail = (value: string) => {
        const trimmed = value.trim();
        if (!trimmed) {
            return "Email is required";
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(trimmed)) {
            return "Enter a valid email address";
        }
        return "";
    };

    const validatePassword = (value: string) => {
        if (!value) {
            return "Password is required";
        }
        if (value.length < 8) {
            return "Password must be at least 8 characters";
        }
        return "";
    };

    const onSignUp = async () => {
        if (!isLoaded) return;

        const emailError = validateEmail(email);
        const passwordError = validatePassword(password);

        if (emailError || passwordError) {
            setError(emailError || passwordError);
            return;
        }

        setLoading(true);
        setError("");
        try {
            await signUp.create({
                emailAddress: email.trim(),
                password,
                firstName: name,
            });
            await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
            setPendingVerification(true);
            setTimer(60);
            setCanResend(false);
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
            console.log("Attempting verification with code:", code);
            console.log("SignUp status before verify:", signUp?.status);
            console.log("SignUp missingFields:", JSON.stringify(signUp?.missingFields));
            console.log("SignUp unverifiedFields:", JSON.stringify(signUp?.unverifiedFields));
            console.log("SignUp verifications:", JSON.stringify(signUp?.verifications));

            const result = await signUp.attemptEmailAddressVerification({ code });
            console.log("Verification result status:", result.status);
            console.log("Result missingFields:", JSON.stringify(result.missingFields));
            console.log("Result unverifiedFields:", JSON.stringify(result.unverifiedFields));
            console.log("Created session ID:", result.createdSessionId);

            if (result.status === "complete") {
                await setActive({ session: result.createdSessionId });
                await syncUser();
                router.replace("/(tabs)");
            } else if (result.status === "missing_requirements") {
                // Check what's missing
                const missing = result.missingFields || [];
                const unverified = result.unverifiedFields || [];
                console.log("Missing fields:", missing);
                console.log("Unverified fields:", unverified);

                if (missing.length === 0 && unverified.length === 0) {
                    // Email is verified, try to complete the sign up
                    console.log("No missing fields, session might be ready. Checking...");
                    if (result.createdSessionId) {
                        await setActive({ session: result.createdSessionId });
                        await syncUser();
                        router.replace("/(tabs)");
                        return;
                    }
                }

                setError(`Missing: ${missing.join(', ') || 'none'}. Unverified: ${unverified.join(', ') || 'none'}`);
            } else {
                console.log("Status not complete:", result.status);
                setError(`Verification incomplete. Status: ${result.status}`);
            }
        } catch (err: any) {
            console.log("Verification error:", JSON.stringify(err, null, 2));
            setError(err.errors?.[0]?.message || "Invalid verification code");
        } finally {
            setLoading(false);
        }
    };

    const onResendCode = async () => {
        if (!canResend || !isLoaded) return;
        setLoading(true);
        setError("");
        try {
            await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
            setTimer(60);
            setCanResend(false);
        } catch (err: any) {
            setError(err.errors?.[0]?.message || "Failed to resend code");
        } finally {
            setLoading(false);
        }
    };

    const onChangeEmail = () => {
        setPendingVerification(false);
        setCode("");
        setError("");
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

    // Verification UI - shown after email/password submitted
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
                            autoFocus
                        />

                        <TouchableOpacity
                            style={[
                                styles.button,
                                {
                                    backgroundColor: theme.colors.primary,
                                    shadowColor: theme.colors.shadow,
                                },
                                loading && { opacity: 0.7 }
                            ]}
                            onPress={onVerify}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color={theme.colors.secondary} />
                            ) : (
                                <Text variant="button" color="secondary" weight="bold">Verify Email</Text>
                            )}
                        </TouchableOpacity>

                        <Box mt="xl" center>
                            <Text color="textBody">Did not receive code?</Text>
                            <TouchableOpacity
                                onPress={onResendCode}
                                disabled={!canResend || loading}
                                style={{ marginTop: 8 }}
                            >
                                <Text
                                    color={canResend ? "secondary" : "tertiary"}
                                    weight="bold"
                                    style={{ textDecorationLine: canResend ? 'underline' : 'none' }}
                                >
                                    {canResend ? "Resend Code" : `Resend in ${timer}s`}
                                </Text>
                            </TouchableOpacity>
                        </Box>

                        <Box mt="xxl" center mb="xl">
                            <TouchableOpacity onPress={onChangeEmail}>
                                <Text color="secondary" weight="medium">Wrong email? Change email</Text>
                            </TouchableOpacity>
                        </Box>
                    </AuthCard>
                </ScrollView>
            </KeyboardAvoidingView>
        );
    }

    // Sign-up form UI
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
                            {
                                backgroundColor: theme.colors.primary,
                                shadowColor: theme.colors.shadow,
                            },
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
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    }
});
