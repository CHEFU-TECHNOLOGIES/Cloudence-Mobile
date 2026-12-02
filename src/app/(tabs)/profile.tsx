import { useState } from "react";
import { router } from "expo-router";
import {
    Platform,
    RefreshControl,
    ScrollView,
    StatusBar,
    Text,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Constants from "expo-constants";

import { useSession } from "../../auth/SessionContext";
import ProfileIdentityCard from "../../components/cloudence/profile/ProfileIdentityCard";
import FixedTabHeader from "../../components/cloudence/FixedTabHeader";
import ProfileSettingsSection from "../../components/cloudence/profile/ProfileSettingsSection";
import StorageBreakdownCard from "../../components/cloudence/profile/StorageBreakdownCard";
import AccountStorageSkeleton from "../../components/cloudence/skeletons/AccountStorageSkeleton";
import { profileStyles as styles } from "../../components/cloudence/ProfileScreen.styles";
import WorkspaceStatus from "../../components/cloudence/WorkspaceStatus";
import { theme } from "../../constants/theme";
import { useCloudenceData } from "../../data/CloudenceDataProvider";
import { useResponsiveLayout } from "../../hooks/useResponsiveLayout";
import ConfirmDialog from "../../components/cloudence/ConfirmDialog";
import { useToast } from "../../components/cloudence/ToastProvider";
import CloudenceSubscriptionCard from "../../components/cloudence/profile/CloudenceSubscriptionCard";
import LibraryTools from "../../components/cloudence/library/LibraryTools";

export default function ProfileScreen() {
    const layout = useResponsiveLayout();
    const { user, signOut, signIn, isSigningIn } = useSession();
    const [isSignOutDialogVisible, setIsSignOutDialogVisible] = useState(false);
    const { showToast } = useToast();
    const { usage, isLoading, isRefreshing, isOffline, error, refresh } =
        useCloudenceData();

    const handleSignOut = async () => {
        setIsSignOutDialogVisible(false);
        try {
            await signOut();
        } catch (signOutError) {
            showToast({
                title: "Sign out failed",
                message:
                    signOutError instanceof Error
                        ? signOutError.message
                        : "Your session could not be cleared.",
                variant: "error",
            });
        }
    };

    const handleSwitchAccount = async () => {
        try {
            await signIn();
        } catch (switchError) {
            showToast({
                title: "Could not switch account",
                message:
                    switchError instanceof Error
                        ? switchError.message
                        : "Please try again in a moment.",
                variant: "error",
            });
        }
    };

    const handleRefresh = async () => {
        const succeeded = await refresh();
        if (!succeeded) {
            showToast({
                title: "Refresh failed",
                message:
                    "We couldn't refresh your workspace. Please try again.",
                variant: "error",
            });
        }
    };

    return (
        <SafeAreaView style={styles.root} edges={["top", "left", "right"]}>
            <StatusBar barStyle="dark-content" />

            <FixedTabHeader
                contentMaxWidth={layout.contentMaxWidth}
                horizontalPadding={layout.horizontalPadding}
                paddingTop={10}
            >
                <Text style={styles.title}>Account & Workspace</Text>
                <Text style={styles.subtitle}>
                    Manage your personal profile, storage quota, and security.
                </Text>
                <WorkspaceStatus
                    error={error}
                    offline={isOffline}
                    onRetry={handleRefresh}
                />
            </FixedTabHeader>

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={[
                    styles.content,
                    {
                        width: "100%",
                        maxWidth: layout.contentMaxWidth,
                        alignSelf: "center",
                        paddingHorizontal: layout.horizontalPadding,
                        paddingTop: 0,
                    },
                ]}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={() => void handleRefresh()}
                        tintColor={theme.colors.brand}
                        colors={[theme.colors.brand]}
                    />
                }
            >
                <ProfileIdentityCard user={user} />
                {usage || isLoading ? (
                    <Text accessibilityRole="header" style={styles.sectionTitle}>Storage &amp; Plan</Text>
                ) : null}
                {usage ? (
                    <>
                        <StorageBreakdownCard usage={usage} />
                        {Platform.OS === "android" ? (
                            <CloudenceSubscriptionCard
                                usage={usage}
                                onEntitlementUpdated={refresh}
                            />
                        ) : null}
                    </>
                ) : isLoading ? (
                    <AccountStorageSkeleton />
                ) : null}
                <LibraryTools />
                <ProfileSettingsSection
                    onSharedAccessPress={() => router.push("/shared-access")}
                    onNotificationsPress={() =>
                        router.push("/notifications-settings")
                    }
                    onWorkspacePreferencesPress={() =>
                        router.push("/workspace-preferences")
                    }
                    onSwitchAccount={() => void handleSwitchAccount()}
                    isSwitchingAccount={isSigningIn}
                    onSignOut={() => setIsSignOutDialogVisible(true)}
                />
                <Text style={styles.versionText}>
                    Version {Constants.expoConfig?.version ?? "1.0.0"}
                </Text>
            </ScrollView>
            <ConfirmDialog
                visible={isSignOutDialogVisible}
                title="Sign out?"
                message="Are you sure you want to sign out of your Cloudence workspace?"
                confirmLabel="Sign Out"
                destructive
                onCancel={() => setIsSignOutDialogVisible(false)}
                onConfirm={() => void handleSignOut()}
            />
        </SafeAreaView>
    );
}
