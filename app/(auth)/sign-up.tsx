import { AuthCard, AuthHeader, Box, ErrorMessage, Input, SocialButton, Text } from "@/components/ui";
import { useSignUp } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
} from "react-native";
import { useUnistyles } from "react-native-unistyles";

export default function SignUpScreen() {
    const { signUp, setActive, isLoaded } = useSignUp();
    const router = useRouter();
    const { theme } = useUnistyles();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [pendingVerification, setPendingVerification] = useState(false);
    const [code, setCode] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [agreeTerms, setAgreeTerms] = useState(false);

    const onSignUp = async () => {
        if (!isLoaded) return;
        setLoading(true);
        setError("");
        try {
            await signUp.create({
                emailAddress: email,
                password,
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
                                <ActivityIndicator color={theme.colors.inverseText} />
                            ) : (
                                <Text variant="button" color="inverseText" weight="bold">Verify Email</Text>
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

                    <Box row align="center" mb="lg">
                        <TouchableOpacity
                            onPress={() => setAgreeTerms(!agreeTerms)}
                            style={styles.checkboxRow}
                        >
                            <Ionicons
                                name={agreeTerms ? "checkbox" : "square-outline"}
                                size={20}
                                color={theme.colors.primary}
                            />
                            <Text variant="body" color="textBody" style={{ marginLeft: 8 }}>
                                I agree with <Text weight="bold" color="textHeading">Terms & Conditions</Text>
                            </Text>
                        </TouchableOpacity>
                    </Box>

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
                            <ActivityIndicator color={theme.colors.inverseText} />
                        ) : (
                            <Text variant="button" color="inverseText" weight="bold">Sign Up</Text>
                        )}
                    </TouchableOpacity>

                    <Box row center my="xl">
                        <Box flex={1} height={1} bg="border" />
                        <Text color="tertiary" style={{ marginHorizontal: 16 }}>OR</Text>
                        <Box flex={1} height={1} bg="border" />
                    </Box>

                    <Box row gap="md" mb="xl">
                        <SocialButton type="google" />
                        <SocialButton type="facebook" />
                    </Box>

                    <Box row center mb="xxl">
                        <Text color="textBody">Already have an account? </Text>
                        <Link href="/(auth)/sign-in" asChild>
                            <TouchableOpacity>
                                <Text color="primary" weight="bold">Sign in</Text>
                            </TouchableOpacity>
                        </Link>
                    </Box>
                </AuthCard>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    checkboxRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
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
