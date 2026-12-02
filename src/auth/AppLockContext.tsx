import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import * as SecureStore from "expo-secure-store";
import { AppState, Platform } from "react-native";
import { useSession } from "./SessionContext";
import {
  appLockSessionKey,
  shouldLockForAppState,
} from "./appLockPolicy";

const APP_LOCK_KEY = "cloudence.app-lock.enabled.v1";
const loadLocalAuthentication = () => import("expo-local-authentication");

type SettingsStatus = "loading" | "ready" | "error";
type SettingsReadResult =
  | { success: true; enabled: boolean }
  | { success: false };
type AppLockResult = { success: true } | { success: false; message: string };

type AppLockContextValue = {
  enabled: boolean;
  locked: boolean;
  settingsStatus: SettingsStatus;
  settingsError: string | null;
  lastError: string | null;
  isUpdating: boolean;
  isAuthenticating: boolean;
  retrySettings: () => Promise<void>;
  enable: () => Promise<AppLockResult>;
  disable: () => Promise<AppLockResult>;
  unlock: () => Promise<AppLockResult>;
};

const AppLockContext = createContext<AppLockContextValue | null>(null);

function authenticationErrorMessage(error: string) {
  if (error === "user_cancel" || error === "system_cancel") {
    return "Authentication was canceled. Try again when you are ready.";
  }
  if (error === "lockout") {
    return "Authentication is temporarily locked. Use your device passcode or try again later.";
  }
  if (error === "not_enrolled" || error === "passcode_not_set") {
    return "Set up biometrics or a device passcode in your device settings, then try again.";
  }
  return "Device authentication did not complete. Please try again.";
}

export function AppLockProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { status, user } = useSession();
  const sessionKey = appLockSessionKey(status, user?.id);

  return (
    <AppLockStateProvider key={sessionKey} sessionStatus={status}>
      {children}
    </AppLockStateProvider>
  );
}

export function AppLockStateProvider({
  children,
  sessionStatus,
}: {
  children: React.ReactNode;
  sessionStatus: ReturnType<typeof useSession>["status"];
}) {
  const supportsNativeAppLock =
    Platform.OS === "ios" || Platform.OS === "android";
  const [settingsStatus, setSettingsStatus] =
    useState<SettingsStatus>(supportsNativeAppLock ? "loading" : "ready");
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [locked, setLocked] = useState(sessionStatus === "authenticated");
  const [lastError, setLastError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [foregroundSequence, setForegroundSequence] = useState(0);
  const lockedRef = useRef(sessionStatus === "authenticated");
  const appStateRef = useRef(AppState.currentState);
  const authenticateRef = useRef(false);
  const updateRef = useRef(false);
  const autoPromptPendingRef = useRef(sessionStatus === "authenticated");

  const setLockState = useCallback((nextLocked: boolean) => {
    lockedRef.current = nextLocked;
    setLocked(nextLocked);
  }, []);

  const readSettings = useCallback(async (): Promise<SettingsReadResult> => {
    if (!supportsNativeAppLock) return { success: true, enabled: false };
    try {
      const savedValue = await SecureStore.getItemAsync(APP_LOCK_KEY);
      return { success: true, enabled: savedValue === "enabled" };
    } catch {
      return { success: false };
    }
  }, [supportsNativeAppLock]);

  const applySettingsResult = useCallback((result: SettingsReadResult) => {
    if (result.success) {
      setEnabled(result.enabled);
      setSettingsError(null);
      setSettingsStatus("ready");
      return;
    }
    setSettingsError("We couldn't check the app lock setting. Please retry.");
    setSettingsStatus("error");
  }, []);

  useEffect(() => {
    let active = true;
    void readSettings().then((result) => {
      if (active) applySettingsResult(result);
    });
    return () => {
      active = false;
    };
  }, [applySettingsResult, readSettings]);

  const retrySettings = useCallback(async () => {
    setSettingsStatus("loading");
    setSettingsError(null);
    applySettingsResult(await readSettings());
  }, [applySettingsResult, readSettings]);

  const performAuthentication = useCallback(
    async (
      promptMessage: string,
      localAuthentication?: typeof import("expo-local-authentication"),
    ): Promise<AppLockResult> => {
      if (authenticateRef.current) {
        return {
          success: false,
          message: "Authentication is already in progress.",
        };
      }

      authenticateRef.current = true;
      setIsAuthenticating(true);
      try {
        const authentication =
          localAuthentication ?? (await loadLocalAuthentication());
        const result = await authentication.authenticateAsync({
          promptMessage,
          disableDeviceFallback: false,
        });
        if (!result.success) {
          const message = authenticationErrorMessage(result.error ?? "unknown");
          setLastError(message);
          return { success: false, message };
        }
        setLastError(null);
        return { success: true };
      } catch {
        const message =
          "Device authentication is unavailable in this app build. Please update Cloudence and retry.";
        setLastError(message);
        return { success: false, message };
      } finally {
        authenticateRef.current = false;
        setIsAuthenticating(false);
      }
    },
    [],
  );

  const unlock = useCallback(async () => {
    const result = await performAuthentication("Unlock Cloudence");
    if (result.success) setLockState(false);
    return result;
  }, [performAuthentication, setLockState]);

  const enable = useCallback(async (): Promise<AppLockResult> => {
    if (enabled) return { success: true };
    if (Platform.OS !== "ios" && Platform.OS !== "android") {
      return {
        success: false,
        message: "App lock is available on iOS and Android devices.",
      };
    }
    if (updateRef.current) {
      return { success: false, message: "Please wait for the current action." };
    }

    updateRef.current = true;
    setIsUpdating(true);
    try {
      let localAuthentication: typeof import("expo-local-authentication");
      try {
        localAuthentication = await loadLocalAuthentication();
      } catch {
        const message =
          "Device authentication is unavailable in this app build. Please update Cloudence and retry.";
        setLastError(message);
        return { success: false, message };
      }

      let hasHardware: boolean;
      let isEnrolled: boolean;
      try {
        [hasHardware, isEnrolled] = await Promise.all([
          localAuthentication.hasHardwareAsync(),
          localAuthentication.isEnrolledAsync(),
        ]);
      } catch {
        const message = "Could not check device biometrics. Please try again.";
        setLastError(message);
        return { success: false, message };
      }
      if (!hasHardware || !isEnrolled) {
        return {
          success: false,
          message:
            "Set up Face ID, fingerprint, or another biometric on your device before enabling app lock.",
        };
      }

      const authentication = await performAuthentication(
        "Enable Cloudence app lock",
        localAuthentication,
      );
      if (!authentication.success) return authentication;

      try {
        await SecureStore.setItemAsync(APP_LOCK_KEY, "enabled");
      } catch {
        const message = "Could not save the app lock setting. Please try again.";
        setLastError(message);
        return { success: false, message };
      }
      setEnabled(true);
      setLockState(false);
      setLastError(null);
      return { success: true };
    } finally {
      updateRef.current = false;
      setIsUpdating(false);
    }
  }, [enabled, performAuthentication, setLockState]);

  const disable = useCallback(async (): Promise<AppLockResult> => {
    if (!enabled) return { success: true };
    if (updateRef.current) {
      return { success: false, message: "Please wait for the current action." };
    }

    updateRef.current = true;
    setIsUpdating(true);
    try {
      const authentication = await performAuthentication(
        "Turn off Cloudence app lock",
      );
      if (!authentication.success) return authentication;

      await SecureStore.deleteItemAsync(APP_LOCK_KEY);
      setEnabled(false);
      setLockState(false);
      setLastError(null);
      return { success: true };
    } catch {
      const message = "Could not update the app lock setting. Please retry.";
      setLastError(message);
      return { success: false, message };
    } finally {
      updateRef.current = false;
      setIsUpdating(false);
    }
  }, [enabled, performAuthentication, setLockState]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      const previousState = appStateRef.current;
      appStateRef.current = nextState;

      if (previousState !== "active" && nextState === "active") {
        setForegroundSequence((sequence) => sequence + 1);
      }
      if (authenticateRef.current) {
        if (
          nextState === "background" &&
          enabled &&
          sessionStatus === "authenticated"
        ) {
          setLockState(true);
          setLastError(null);
          autoPromptPendingRef.current = true;
        }
        return;
      }
      if (
        shouldLockForAppState(
          enabled,
          sessionStatus,
          previousState,
          nextState,
        )
      ) {
        setLockState(true);
        setLastError(null);
        autoPromptPendingRef.current = true;
      } else if (
        previousState !== "active" &&
        nextState === "active" &&
        enabled &&
        sessionStatus === "authenticated" &&
        lockedRef.current
      ) {
        autoPromptPendingRef.current = true;
      }
    });
    return () => subscription.remove();
  }, [enabled, setLockState, sessionStatus]);

  useEffect(() => {
    if (
      !autoPromptPendingRef.current ||
      settingsStatus !== "ready" ||
      !enabled ||
      !locked ||
      sessionStatus !== "authenticated" ||
      isAuthenticating ||
      AppState.currentState !== "active" ||
      authenticateRef.current
    ) {
      return;
    }
    autoPromptPendingRef.current = false;
    void unlock();
  }, [
    enabled,
    foregroundSequence,
    isAuthenticating,
    locked,
    sessionStatus,
    settingsStatus,
    unlock,
  ]);

  const value: AppLockContextValue = {
    enabled,
    locked,
    settingsStatus,
    settingsError,
    lastError,
    isUpdating,
    isAuthenticating,
    retrySettings,
    enable,
    disable,
    unlock,
  };

  return (
    <AppLockContext.Provider value={value}>
      {children}
    </AppLockContext.Provider>
  );
}

export function useAppLock() {
  const value = useContext(AppLockContext);
  if (!value) {
    throw new Error("useAppLock must be used within an AppLockProvider.");
  }
  return value;
}
