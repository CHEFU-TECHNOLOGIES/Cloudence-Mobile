import type { Purchase, SubscriptionProductReplacementParamsAndroid } from 'expo-iap';
import type { CloudenceUsage } from '../api/files';
import { isCloudencePlayProductId, type CloudencePlayProductId } from '../api/cloudenceBilling';
import { currentStoragePlan } from './plans';

export function planReplacement(usage: CloudenceUsage, target: CloudencePlayProductId, purchases: Purchase[]): {
  purchaseToken?: string;
  subscriptionProductReplacementParams?: SubscriptionProductReplacementParamsAndroid;
} {
  const current = currentStoragePlan(usage);
  const owned = purchases.filter(item => isCloudencePlayProductId(item.productId) && item.purchaseState === 'purchased');
  if (!current.productId) {
    if (owned.length) throw new Error('Restore your existing subscription before choosing a different plan.');
    return {};
  }
  if (current.productId === target) throw new Error('This is your current plan. Use Manage subscription instead.');
  const existing = owned.find(item => item.productId === current.productId && item.purchaseToken);
  if (!existing?.purchaseToken) throw new Error('Restore your current subscription before changing plans.');
  return {
    purchaseToken: existing.purchaseToken,
    subscriptionProductReplacementParams: { oldProductId: current.productId, replacementMode: 'with-time-proration' },
  };
}
