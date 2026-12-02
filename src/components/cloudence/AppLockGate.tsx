import { Fingerprint, LockKeyhole } from "lucide-react-native";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { theme } from "../../constants/theme";

type Props = {
  loading: boolean;
  settingsError: string | null;
  lastError: string | null;
  busy: boolean;
  onRetry: () => void;
  onUnlock: () => void;
};

export default function AppLockGate({
  loading,
  settingsError,
  lastError,
  busy,
  onRetry,
  onUnlock,
}: Props) {
  const settingFailed = Boolean(settingsError);

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          {loading ? (
            <ActivityIndicator size="large" color={theme.colors.brand} />
          ) : settingFailed ? (
            <LockKeyhole size={34} color={theme.colors.brand} />
          ) : (
            <Fingerprint size={36} color={theme.colors.brand} />
          )}
        </View>
        <Text accessibilityRole="header" style={styles.title}>
          {loading
            ? "Checking app security"
            : settingFailed
              ? "App security unavailable"
              : "Cloudence is locked"}
        </Text>
        <Text style={styles.description}>
          {loading
            ? "Please wait while we check your app lock setting."
            : settingFailed
              ? settingsError
              : "Authenticate to protect your files and workspace. Your account stays signed in."}
        </Text>
        {lastError && !settingFailed ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {lastError}
          </Text>
        ) : null}
        {!loading ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={settingFailed ? "Retry app security check" : "Unlock Cloudence"}
            disabled={busy}
            onPress={settingFailed ? onRetry : onUnlock}
            style={({ pressed }) => [
              styles.button,
              (pressed || busy) && styles.buttonPressed,
            ]}
          >
            {busy ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>
                {settingFailed ? "Retry" : "Unlock Cloudence"}
              </Text>
            )}
          </Pressable>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: theme.colors.background,
    padding: 24,
  },
  content: {
    alignItems: "center",
    alignSelf: "center",
    width: "100%",
    maxWidth: 420,
    padding: 28,
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  iconCircle: {
    width: 76,
    height: 76,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 38,
    backgroundColor: theme.colors.brandLight,
    marginBottom: 20,
  },
  title: {
    color: theme.colors.text,
    fontSize: 21,
    fontWeight: "800",
    textAlign: "center",
  },
  description: {
    color: theme.colors.secondaryText,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
    textAlign: "center",
  },
  error: {
    color: theme.colors.error,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 14,
    textAlign: "center",
  },
  button: {
    minHeight: 48,
    minWidth: 190,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.brand,
    marginTop: 24,
    paddingHorizontal: 22,
  },
  buttonPressed: { opacity: 0.72 },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});
