import { AuthCard, AuthHeader, Box, ErrorMessage, Input, Text } from "@/components/ui";
import { useUserSync } from "@/hooks/useUserSync";
import { useSignIn, useSignUp } from "@clerk/clerk-expo";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
} from "react-native";
import { useUnistyles } from "react-native-unistyles";

export default function VerifyScreen() {
    const { type, email } = useLocalSearchParams<{ type: "signup" | "forgot-password" | "sign-in-2fa"; email: string }>();
    const { signUp, setActive: setSignUpActive, isLoaded: isSignUpLoaded } = useSignUp();
    const { signIn, setActive: setSignInActive, isLoaded: isSignInLoaded } = useSignIn();
    const router = useRouter();
    const { theme } = useUnistyles();
    const { syncUser } = useUserSync();

    const [code, setCode] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [timer, setTimer] = useState(60);
    const [canResend, setCanResend] = useState(false);

    useEffect(() => {
        let interval: any;
        if (timer > 0 && !canResend) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        } else {
            setCanResend(true);
        }
        return () => clearInterval(interval);
    }, [timer, canResend]);

    const onVerify = async () => {
        if (type === "signup") {
            if (!isSignUpLoaded) return;
            setLoading(true);
            setError("");
            try {
                console.log("Attempting verification with code:", code);
                console.log("SignUp object status before verification:", signUp?.status);
                const result = await signUp.attemptEmailAddressVerification({ code });
                console.log("Verification result status:", result.status);
                console.log("Created session ID:", result.createdSessionId);

                if (result.status === "complete" && result.createdSessionId) {
                    await setSignUpActive({ session: result.createdSessionId });
                    await syncUser();
                    router.replace("/(tabs)");
                } else if (result.status === "complete" && !result.createdSessionId) {
                    // Session wasn't created yet - this can happen, let's wait and try to set active
                    console.log("Status complete but no session ID, checking for session...");
                    setError("Verification completed but session creation pending. Please wait...");
                } else {
                    console.log("Status not complete:", result.status);
                    setError(`Verification status: ${result.status}. Please try again.`);
                }
            } catch (err: any) {
                console.log("Verification error:", JSON.stringify(err, null, 2));
                setError(err.errors?.[0]?.message || err.message || "Invalid verification code");
            } finally {
                setLoading(false);
            }
        } else if (type === "sign-in-2fa") {
            // Handle second factor verification for sign-in
            if (!isSignInLoaded) return;
            setLoading(true);
            setError("");
            try {
                const result = await signIn.attemptSecondFactor({
                    strategy: "email_code",
                    code,
                });

                if (result.status === "complete") {
                    await setSignInActive({ session: result.createdSessionId });
                    await syncUser();
                    router.replace("/(tabs)");
                } else {
                    setError("Something went wrong. Please try again.");
                }
            } catch (err: any) {
                setError(err.errors?.[0]?.message || "Invalid verification code");
            } finally {
                setLoading(false);
            }
        } else {
            // Handle forgot-password flow
            if (!isSignInLoaded) return;
            setLoading(true);
            setError("");
            try {
                const result = await signIn.attemptFirstFactor({
                    strategy: "reset_password_email_code",
                    code,
                    password,
                });

                if (result.status === "complete") {
                    await setSignInActive({ session: result.createdSessionId });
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
        }
    };

    const onResendCode = async () => {
        if (!canResend) return;
        setLoading(true);
        setError("");
        try {
            if (type === "signup") {
                await signUp?.prepareEmailAddressVerification({ strategy: "email_code" });
            } else if (type === "sign-in-2fa") {
                await signIn?.prepareSecondFactor({ strategy: "email_code" });
            } else {
                await signIn?.create({
                    strategy: "reset_password_email_code",
                    identifier: email,
                });
            }
            setTimer(60);
            setCanResend(false);
        } catch (err: any) {
            setError(err.errors?.[0]?.message || "Failed to resend code");
        } finally {
            setLoading(false);
        }
    };

    const onChangeEmail = () => {
        router.back();
    };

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

                    {type === "forgot-password" && (
                        <Input
                            label="New Password"
                            placeholder="••••••••"
                            value={password}
                            onChangeText={setPassword}
                            isPassword
                        />
                    )}

                    {type === "sign-in-2fa" && (
                        <Box mb="md">
                            <Text color="textBody" style={{ textAlign: 'center' }}>
                                Enter the verification code sent to your email to complete sign-in.
                            </Text>
                        </Box>
                    )}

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

const styles = StyleSheet.create({
    button: {
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    }
});
