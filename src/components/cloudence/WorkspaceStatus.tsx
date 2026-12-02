import React, { useState } from "react";
import { useIsFocused } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { X } from "lucide-react-native";
import PersistentStatusToast from "./PersistentStatusToast";
import { useToast } from "./ToastProvider";
import { theme } from "../../constants/theme";

type Props = {
  error: string | null;
  offline?: boolean;
  onRetry: () => void | Promise<unknown>;
};

export default function WorkspaceStatus({
  error,
  offline = false,
  onRetry,
}: Props) {
  const { showToast } = useToast();
  const isFocused = useIsFocused();
  const [offlineState, setOfflineState] = useState({
    offline,
    dismissed: false,
  });

  if (offlineState.offline !== offline) {
    setOfflineState({ offline, dismissed: false });
  }

  if (!isFocused) return null;

  if (offline) {
    if (offlineState.dismissed) return null;

    return (
      <View
        pointerEvents="box-none"
        accessibilityRole="summary"
        accessibilityLiveRegion="polite"
        style={styles.offlineBanner}
      >
        <Text pointerEvents="none" style={styles.offlineText}>
          You&apos;re offline. Some features may be unavailable.
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss offline message"
          accessibilityHint="The message will return if you go offline again."
          hitSlop={8}
          onPress={() => setOfflineState({ offline: true, dismissed: true })}
          style={({ pressed }) => [
            styles.dismissButton,
            pressed && styles.dismissButtonPressed,
          ]}
        >
          <X size={16} color={theme.colors.secondaryText} />
        </Pressable>
      </View>
    );
  }

  if (!error) return null;

  const retry = async () => {
    try {
      const result = await onRetry();
      if (result === false) {
        showToast({
          title: "Refresh failed",
          message: "We couldn't refresh your workspace. Please try again.",
          variant: "error",
        });
      }
    } catch (retryError) {
      showToast({
        title: "Refresh failed",
        message:
          retryError instanceof Error
            ? retryError.message
            : "We couldn't refresh your workspace. Please try again.",
        variant: "error",
      });
    }
  };

  return (
    <PersistentStatusToast
      message={error ?? ""}
      isError
      onRetry={() => void retry()}
    />
  );
}

const styles = StyleSheet.create({
  offlineBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginVertical: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceSubtle,
  },
  offlineText: {
    flex: 1,
    color: theme.colors.secondaryText,
    fontSize: 12,
    lineHeight: 16,
  },
  dismissButton: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.full,
  },
  dismissButtonPressed: {
    backgroundColor: theme.colors.borderSubtle,
  },
});
