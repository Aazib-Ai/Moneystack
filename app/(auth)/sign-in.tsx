import { AuthCard, AuthHeader, Box, ErrorMessage, Input, SocialButton, Text } from "@/components/ui";
import { useSignIn } from "@clerk/clerk-expo";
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

export default function SignInScreen() {
    const { signIn, setActive, isLoaded } = useSignIn();
    const router = useRouter();
    const { theme } = useUnistyles();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);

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
                setError("Something went wrong. Please try again.");
            }
        } catch (err: any) {
            setError(err.errors?.[0]?.message || "Invalid email or password");
        } finally {
            setLoading(false);
        }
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

                    <Box row justify="space-between" align="center" mb="lg">
                        <TouchableOpacity
                            onPress={() => setRememberMe(!rememberMe)}
                            style={styles.checkboxRow}
                        >
                            <Ionicons
                                name={rememberMe ? "checkbox" : "square-outline"}
                                size={20}
                                color={theme.colors.primary}
                            />
                            <Text variant="body" color="textBody" style={{ marginLeft: 8 }}>
                                Remember me
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity>
                            <Text variant="body" color="textHeading" weight="medium">
                                Forgot password?
                            </Text>
                        </TouchableOpacity>
                    </Box>

                    <TouchableOpacity
                        style={[
                            styles.button,
                            { backgroundColor: theme.colors.primary },
                            loading && { opacity: 0.7 }
                        ]}
                        onPress={onSignIn}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color={theme.colors.inverseText} />
                        ) : (
                            <Text variant="button" color="inverseText" weight="bold">Sign In</Text>
                        )}
                    </TouchableOpacity>

                    <Box height={20} />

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
                        <Text color="textBody">Don't have an account? </Text>
                        <Link href="/(auth)/sign-up" asChild>
                            <TouchableOpacity>
                                <Text color="primary" weight="bold">Sign up</Text>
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
