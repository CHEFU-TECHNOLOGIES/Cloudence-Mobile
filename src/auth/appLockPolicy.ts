type SessionStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated"
  | "error";

type SettingsStatus = "loading" | "ready" | "error";

export function appLockSessionKey(
  sessionStatus: SessionStatus,
  userId: string | null | undefined,
) {
  return sessionStatus === "authenticated"
    ? `${sessionStatus}:${userId ?? "unknown"}`
    : sessionStatus;
}

export function shouldGateAuthenticatedContent(
  sessionStatus: SessionStatus,
  settingsStatus: SettingsStatus,
  enabled: boolean,
  locked: boolean,
  isSsoCallback: boolean = false,
) {
  return (
    sessionStatus === "authenticated" &&
    !isSsoCallback &&
    (settingsStatus !== "ready" || (enabled && locked))
  );
}

export function shouldLockForAppState(
  enabled: boolean,
  sessionStatus: SessionStatus,
  previousState: string | null | undefined,
  nextState: string | null | undefined,
) {
  return (
    enabled &&
    sessionStatus === "authenticated" &&
    previousState === "active" &&
    nextState !== "active"
  );
}
