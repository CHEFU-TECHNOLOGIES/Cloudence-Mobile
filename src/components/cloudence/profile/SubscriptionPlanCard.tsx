import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { theme } from '../../../constants/theme';
import type { CloudenceUsage } from '../../../lib/api/files';
import type { PaidPlan } from '../../../lib/subscriptions/plans';
import type { useCloudenceSubscription } from './useCloudenceSubscription';
import SubscriptionPlanOverview from './SubscriptionPlanOverview';
import { subscriptionStyles as styles } from './subscription.styles';

type Props = { plan: PaidPlan; current: boolean; usage: CloudenceUsage; billing: ReturnType<typeof useCloudenceSubscription> };

export default function SubscriptionPlanCard({ plan, current, usage, billing }: Props) {
  const { loading, billingEnabled, processing, restoring, subscriptions, plansLoading, plansError } = billing;
  const product = subscriptions.find(item => item.id === plan.productId);
  const busy = processing || restoring;
  const label = current ? 'Manage subscription' : billing.active ? `Switch to ${plan.name.replace('Cloudence ', '')}` : `Get ${plan.name.replace('Cloudence ', '')}`;
  return (
    <View style={[styles.planCard, current && styles.currentPlanCard]}>
      <SubscriptionPlanOverview plan={plan} current={current} price={product?.displayPrice} expiresAt={current ? usage.expiresAt : null} />
      <View style={styles.planActions}>
        {loading || (plansLoading && !current) ? (
          <ActivityIndicator color={theme.colors.brand} accessibilityLabel="Loading subscription price" />
        ) : current ? (
          <Pressable accessibilityRole="button" disabled={busy} onPress={() => void billing.manageSubscription()} style={styles.button}>
            <Text style={styles.buttonText}>{label}</Text>
          </Pressable>
        ) : !billingEnabled ? (
          <Text style={styles.secondaryText}>Google Play subscriptions are not available yet.</Text>
        ) : plansError ? (
          <Text style={styles.secondaryText}>{plansError}</Text>
        ) : product ? (
          <>
            <Pressable
              accessibilityRole="button" accessibilityLabel={`${label} for ${product.displayPrice} per month`}
              disabled={busy} onPress={() => void billing.purchaseProduct(plan.productId)}
              style={({ pressed }) => [styles.button, busy && styles.disabled, pressed && styles.pressed]}
            >
              <Text style={styles.buttonText}>{processing ? 'Processing...' : label}</Text>
            </Pressable>
            <Text style={styles.billingNote}>Renews monthly. Cancel anytime.</Text>
          </>
        ) : <Text style={styles.secondaryText}>This plan is not available on Google Play yet.</Text>}
      </View>
      {!current && billing.active && usage.used > plan.storageGb * 1024 ** 3 && (
        <Text style={styles.billingNote}>Your files will stay. Uploads will pause until your storage is within the new limit.</Text>
      )}
      <View style={styles.benefitList}>
        {[
          `${plan.storageGb} GB of secure cloud storage`,
          plan.id === '100gb' ? 'Uploads up to 250 MB per file' : 'Uploads up to 100 MB per file',
          plan.id === '100gb' ? '30-day deleted file recovery' : '7-day deleted file recovery',
          'AI background removal',
          ...(plan.id === '100gb' ? ['Last 5 file versions', 'Password-protected links with expiry and download limits', 'Batch background removal', 'Detailed storage insights'] : []),
        ].map(benefit => (
          <View key={benefit} style={styles.benefitRow}>
            <Check size={15} color={theme.colors.brand} accessible={false} />
            <Text style={styles.benefitText}>{benefit}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
