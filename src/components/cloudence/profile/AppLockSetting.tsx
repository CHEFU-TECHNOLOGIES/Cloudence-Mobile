import { ShieldCheck } from "lucide-react-native";
import { ActivityIndicator, Platform, Switch, Text, View } from "react-native";
import { useAppLock } from "../../../auth/AppLockContext";
import { theme } from "../../../constants/theme";
import { useToast } from "../ToastProvider";
import { profileStyles as styles } from "../ProfileScreen.styles";

export default function AppLockSetting() {
  const { showToast } = useToast();
  const { enabled, settingsStatus, isUpdating, enable, disable } = useAppLock();
  const supported = Platform.OS === "android" || Platform.OS === "ios";
  const disabled = !supported || settingsStatus !== "ready" || isUpdating;

  const updateAppLock = async (value: boolean) => {
    const result = value ? await enable() : await disable();
    if (!result.success) {
      showToast({
        title: value ? "Could not enable app lock" : "Could not disable app lock",
        message: result.message,
        variant: "error",
      });
    }
  };

  return (
    <>
      <Text accessibilityRole="header" style={styles.sectionTitle}>
        Security
      </Text>
      <View style={styles.optionsCard}>
        <View style={styles.optionRow}>
          <View style={styles.securityIcon}>
            <ShieldCheck size={18} color={theme.colors.brand} />
          </View>
          <View style={styles.optionTextBox}>
            <Text style={styles.optionTitle}>App lock</Text>
            <Text style={styles.optionSubtitle}>
              {supported
                ? "Require biometrics or your device passcode when reopening."
                : "Available on iOS and Android devices."}
            </Text>
          </View>
          {isUpdating ? (
            <ActivityIndicator
              accessibilityLabel="Updating app lock"
              color={theme.colors.brand}
              size="small"
            />
          ) : (
            <Switch
              accessibilityLabel="App lock"
              accessibilityRole="switch"
              accessibilityState={{ checked: enabled, disabled }}
              disabled={disabled}
              onValueChange={(value) => void updateAppLock(value)}
              trackColor={{
                false: theme.colors.border,
                true: theme.colors.brand,
              }}
              thumbColor="#FFFFFF"
              value={enabled}
            />
          )}
        </View>
      </View>
    </>
  );
}
