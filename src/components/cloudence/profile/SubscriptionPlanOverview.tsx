import { Text, View } from 'react-native';
import type { PaidPlan } from '../../../lib/subscriptions/plans';
import { planOverviewStyles as styles } from './SubscriptionPlanOverview.styles';

type Props = { plan: PaidPlan; current: boolean; price?: string; expiresAt?: string | null };

export default function SubscriptionPlanOverview({ plan, current, price, expiresAt }: Props) {
  const expiry = expiresAt ? new Date(expiresAt) : null;
  const expiryLabel = expiry && Number.isFinite(expiry.getTime()) ? expiry.toLocaleDateString() : null;
  return (
    <View>
      <View style={styles.planHeading}>
        <Text accessibilityRole="header" style={styles.planName}>{plan.name}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{current ? 'Current plan' : 'Monthly'}</Text>
        </View>
      </View>
      <Text style={styles.price}>
        {price ?? plan.storageGb}<Text style={styles.period}>{price ? ' / month' : ' GB'}</Text>
      </Text>
      {current && expiryLabel ? <Text style={styles.expiry}>Access until {expiryLabel}</Text> : null}
    </View>
  );
}
