import { ActivityIndicator, Image, StyleSheet, Text, View } from "react-native";
import { ShieldCheck } from "lucide-react-native";
import CloudenceLogo from "../CloudenceLogo";
import { theme } from "../../../constants/theme";

export default function CenteredPageSkeleton() {
    return (
        <View
            style={styles.container}
            accessibilityLabel="Loading Cloudence"
            accessibilityState={{ busy: true }}
        >
            <View style={styles.glow} />
            <View style={styles.content}>
                <View style={styles.brand}>
                    <View style={styles.brandMark}>
                        <Image
                            source={require("../../../../assets/images/cloudence-favicon.png")}
                            style={styles.logo}
                            resizeMode="contain"
                            accessibilityLabel="Cloudence logo"
                        />
                        <View style={styles.secureBadge}>
                            <ShieldCheck
                                size={14}
                                color={theme.colors.brandDark}
                            />
                        </View>
                    </View>
                    <CloudenceLogo showText textSize={21} />
                </View>

                <View style={styles.card}>
                    <ActivityIndicator
                        size="large"
                        color={theme.colors.brand}
                        accessibilityLabel="Loading"
                    />
                    <Text style={styles.title}>
                        Getting your workspace ready
                    </Text>
                    <Text style={styles.description}>
                        We are securely connecting your account and files.
                    </Text>
                    <View style={styles.status}>
                        <View style={styles.statusDot} />
                        <Text style={styles.statusText}>
                            Connecting securely
                        </Text>
                    </View>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: theme.colors.background,
        overflow: "hidden",
        paddingHorizontal: 24,
    },
    glow: {
        position: "absolute",
        width: 280,
        height: 280,
        top: -150,
        right: -100,
        borderRadius: 140,
        backgroundColor: theme.colors.brandSurface,
    },
    content: {
        width: "100%",
        maxWidth: 390,
        alignItems: "center",
    },
    brand: {
        flexDirection: "row",
        alignItems: "center",
        gap: 13,
        marginBottom: 38,
    },
    brandMark: {
        width: 58,
        height: 58,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 19,
        backgroundColor: theme.colors.brand,
        ...theme.shadows.floating,
    },
    logo: {
        width: "100%",
        height: "100%",
        borderRadius: 19,
    },
    secureBadge: {
        position: "absolute",
        right: -5,
        bottom: -5,
        width: 24,
        height: 24,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 2,
        borderColor: theme.colors.background,
        borderRadius: 12,
        backgroundColor: theme.colors.surface,
    },
    card: {
        width: "100%",
        alignItems: "center",
        paddingHorizontal: 24,
        paddingVertical: 30,
        borderWidth: 1,
        borderColor: theme.colors.borderSubtle,
        borderRadius: 24,
        backgroundColor: theme.colors.surface,
        ...theme.shadows.card,
    },
    title: {
        marginTop: 22,
        color: theme.colors.text,
        fontSize: 20,
        fontWeight: "800",
        letterSpacing: -0.5,
        textAlign: "center",
    },
    description: {
        maxWidth: 285,
        marginTop: 9,
        color: theme.colors.secondaryText,
        fontSize: 14,
        lineHeight: 21,
        textAlign: "center",
    },
    status: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginTop: 25,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: theme.radius.full,
        backgroundColor: theme.colors.brandLight,
    },
    statusDot: {
        width: 7,
        height: 7,
        borderRadius: 4,
        backgroundColor: theme.colors.brand,
    },
    statusText: {
        color: theme.colors.brandDark,
        fontSize: 12,
        fontWeight: "700",
    },
});
