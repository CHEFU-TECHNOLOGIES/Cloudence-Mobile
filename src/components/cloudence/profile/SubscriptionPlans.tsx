import { Pressable, Text, View } from "react-native";
import type { CloudenceUsage } from "../../../lib/api/files";
import {
    currentStoragePlan,
    PAID_PLANS,
} from "../../../lib/subscriptions/plans";
import type { useCloudenceSubscription } from "./useCloudenceSubscription";
import SubscriptionPlanCard from "./SubscriptionPlanCard";
import { subscriptionStyles as styles } from "./subscription.styles";

type Props = {
    usage: CloudenceUsage;
    billing: ReturnType<typeof useCloudenceSubscription>;
};

export default function SubscriptionPlans({ usage, billing }: Props) {
    const current = currentStoragePlan(usage);
    const busy = billing.processing || billing.restoring;
    return (
        <View>
            <View style={styles.summaryCard}>
                <View style={styles.summaryText}>
                    <Text style={styles.currentPlanLabel}>
                        Your current plan
                    </Text>
                    <Text
                        accessibilityRole="header"
                        style={styles.currentPlanName}
                    >
                        {current.name}
                    </Text>
                    <Text style={styles.secondaryText}>
                        {current.storageGb} GB of storage
                    </Text>
                </View>
            </View>
            {PAID_PLANS.map((plan) => (
                <SubscriptionPlanCard
                    key={plan.id}
                    plan={plan}
                    current={current.id === plan.id}
                    usage={usage}
                    billing={billing}
                />
            ))}
            {billing.billingEnabled && (
                <Pressable
                    accessibilityRole="button"
                    disabled={busy || billing.plansLoading}
                    onPress={() => void billing.restorePurchases()}
                    style={styles.restoreButton}
                >
                    <Text style={styles.restoreText}>
                        {billing.restoring
                            ? "Restoring..."
                            : "Restore purchases"}
                    </Text>
                </Pressable>
            )}
        </View>
    );
}
