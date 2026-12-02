import React from "react";
import {
    Pressable,
    ActivityIndicator,
    Linking,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    View,
    useWindowDimensions,
} from "react-native";
import { ArrowRight, Cloud } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CloudStorageDevicesArtwork from "../components/cloudence/CloudStorageDevicesArtwork";
import { theme } from "../constants/theme";
import { legalUrls } from "../constants/legalUrls";
import { useSession } from "../auth/SessionContext";
import { useToast } from "../components/cloudence/ToastProvider";

export default function SignInScreen() {
    const { width, height } = useWindowDimensions();
    const compact = height < 740 || width < 360;
    const { showToast } = useToast();
    const { error, isSigningIn, retrySessionRestore, signIn, status } =
        useSession();

    const handleSignIn = async (mode: "login" | "register" = "login") => {
        try {
            await signIn(mode);
        } catch (signInError) {
            showToast({
                title: mode === "register" ? "Sign-up failed" : "Sign-in failed",
                message:
                    signInError instanceof Error
                        ? signInError.message
                        : "Unable to sign in. Please try again.",
                variant: "error",
            });
        }
    };

    const handleRetryRestore = async () => {
        try {
            await retrySessionRestore();
        } catch (restoreError) {
            showToast({
                title: "Could not restore session",
                message:
                    restoreError instanceof Error
                        ? restoreError.message
                        : "Please try again in a moment.",
                variant: "error",
            });
        }
    };

    const openLegalPage = async (label: string, url: string) => {
        try {
            await Linking.openURL(url);
        } catch {
            showToast({
                title: `Unable to open ${label.toLowerCase()}`,
                message: "Please try again in a moment.",
                variant: "error",
            });
        }
    };

    return (
        <SafeAreaView
            style={styles.root}
            edges={["top", "bottom", "left", "right"]}
        >
            <StatusBar barStyle="dark-content" />
            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View
                    style={[styles.content, compact && styles.compactContent]}
                >
                    <View style={styles.mainContent}>
                        <View
                            style={[
                                styles.hero,
                                compact && styles.compactHero,
                            ]}
                        >
                            <Text
                                accessibilityRole="header"
                                style={[
                                    styles.title,
                                    compact && styles.compactTitle,
                                ]}
                            >
                                Your files,{"\n"}
                                <Text style={styles.titleAccent}>
                                    anywhere.
                                </Text>
                            </Text>
                            <Text style={styles.description}>
                                A secure and simple cloud space to store, sync,
                                and access your files on any device.
                            </Text>
                        </View>

                        <CloudStorageDevicesArtwork compact={compact} />
                    </View>

                    <View style={styles.signInSection}>
                        {error && (
                            <View style={styles.errorBox}>
                                <Text
                                    accessibilityLiveRegion="polite"
                                    style={styles.errorText}
                                >
                                    {error}
                                </Text>
                                {status === "error" && (
                                    <Pressable
                                        onPress={() =>
                                            void handleRetryRestore()
                                        }
                                        accessibilityRole="button"
                                        hitSlop={12}
                                        style={styles.retryButton}
                                    >
                                        <Text style={styles.retryText}>
                                            Retry
                                        </Text>
                                    </Pressable>
                                )}
                            </View>
                        )}

                        <Pressable
                            accessibilityRole="button"
                            accessibilityHint="Opens account sign-up"
                            accessibilityLabel={
                                isSigningIn
                                    ? "Signing in"
                                    : "Get started with Cloudence"
                            }
                            accessibilityState={{
                                disabled: isSigningIn,
                                busy: isSigningIn,
                            }}
                            disabled={isSigningIn}
                            onPress={() => void handleSignIn("register")}
                            style={({ pressed }) => [
                                styles.signInButton,
                                isSigningIn && styles.disabledButton,
                                pressed && styles.pressedButton,
                            ]}
                        >
                            {isSigningIn ? (
                                <View style={styles.signingInContent}>
                                    <ActivityIndicator color="#FFFFFF" />
                                    <Text style={styles.signInText}>
                                        Getting started…
                                    </Text>
                                </View>
                            ) : (
                                <>
                                    <Text style={styles.signInText}>
                                        Get Started
                                    </Text>
                                    <ArrowRight
                                        size={21}
                                        color="#FFFFFF"
                                        style={styles.signInArrow}
                                    />
                                </>
                            )}
                        </Pressable>

                        <Pressable
                            accessibilityRole="link"
                            accessibilityLabel="Already have an account? Sign in"
                            accessibilityState={{ disabled: isSigningIn }}
                            disabled={isSigningIn}
                            onPress={() => void handleSignIn()}
                            style={({ pressed }) => [
                                styles.accountLink,
                                (pressed || isSigningIn) &&
                                    styles.disabledButton,
                            ]}
                        >
                            <Text style={styles.accountPrompt}>
                                Already have an account?{" "}
                                <Text style={styles.accountLinkText}>
                                    Sign in
                                </Text>
                            </Text>
                        </Pressable>

                        <Text style={styles.legalConsent}>
                            By continuing, you agree to our{" "}
                            <Text
                                accessibilityRole="link"
                                onPress={() =>
                                    void openLegalPage(
                                        "Terms and Conditions",
                                        legalUrls.termsAndConditions,
                                    )
                                }
                                style={styles.legalLink}
                            >
                                Terms and Conditions
                            </Text>
                            {" and "}
                            <Text
                                accessibilityRole="link"
                                onPress={() =>
                                    void openLegalPage(
                                        "Privacy Policy",
                                        legalUrls.privacyPolicy,
                                    )
                                }
                                style={styles.legalLink}
                            >
                                Privacy Policy
                            </Text>
                            .
                        </Text>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: theme.colors.surface,
    },
    scroll: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        alignItems: "center",
    },
    content: {
        flexGrow: 1,
        width: "100%",
        maxWidth: 520,
        paddingHorizontal: 26,
        paddingTop: 12,
        paddingBottom: 16,
        justifyContent: "space-between",
    },
    compactContent: {
        paddingHorizontal: 22,
        paddingTop: 6,
    },
    mainContent: {
        flexGrow: 1,
    },
    brand: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 9,
        marginTop: 8,
    },
    brandName: {
        color: theme.colors.textDark,
        fontSize: 27,
        fontWeight: "800",
        letterSpacing: -0.8,
    },
    hero: {
        alignItems: "center",
        paddingHorizontal: 4,
        paddingTop: 30,
    },
    compactHero: {
        paddingTop: 20,
    },
    title: {
        color: theme.colors.textDark,
        fontSize: 45,
        lineHeight: 50,
        fontWeight: "800",
        letterSpacing: -1.7,
        textAlign: "center",
    },
    compactTitle: {
        fontSize: 39,
        lineHeight: 43,
        letterSpacing: -1.4,
    },
    titleAccent: {
        color: theme.colors.brand,
    },
    description: {
        color: theme.colors.secondaryText,
        fontSize: 14,
        lineHeight: 22,
        maxWidth: 360,
        marginTop: 16,
        textAlign: "center",
    },
    signInSection: {
        paddingTop: 16,
        paddingBottom: 4,
    },
    signInButton: {
        minHeight: 58,
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderRadius: 20,
        backgroundColor: theme.colors.brand,
        alignItems: "center",
        justifyContent: "center",
        shadowColor: theme.colors.brandDark,
        shadowOffset: { width: 0, height: 7 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
        elevation: 4,
    },
    disabledButton: {
        opacity: 0.6,
    },
    pressedButton: {
        opacity: 0.88,
    },
    signInText: {
        color: "#FFFFFF",
        fontSize: 17,
        fontWeight: "700",
        textAlign: "center",
    },
    legalConsent: {
        color: theme.colors.secondaryText,
        fontSize: 11,
        lineHeight: 16,
        textAlign: "center",
        marginTop: 10,
        paddingHorizontal: 10,
    },
    legalLink: {
        color: theme.colors.brandDark,
        fontWeight: "700",
        textDecorationLine: "underline",
    },
    signingInContent: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    signInArrow: {
        position: "absolute",
        right: 22,
    },
    accountLink: {
        minHeight: 44,
        justifyContent: "center",
    },
    accountPrompt: {
        color: theme.colors.secondaryText,
        fontSize: 13,
        lineHeight: 20,
        textAlign: "center",
    },
    accountLinkText: {
        color: theme.colors.brandDark,
        fontWeight: "700",
        textDecorationLine: "underline",
    },
    errorBox: {
        padding: 14,
        borderRadius: theme.radius.md,
        borderWidth: 1,
        borderColor: "#FECACA",
        backgroundColor: "#FEF2F2",
        marginBottom: 16,
    },
    errorText: {
        color: theme.colors.error,
        fontSize: 13,
        lineHeight: 19,
    },
    retryText: {
        color: theme.colors.brandDark,
        fontWeight: "700",
    },
    retryButton: {
        minHeight: 44,
        justifyContent: "center",
        alignSelf: "flex-start",
    },
});
