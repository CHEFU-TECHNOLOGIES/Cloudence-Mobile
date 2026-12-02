import type { CloudenceUsage } from '../api/files';
import type { CloudencePlayProductId } from '../api/cloudenceBilling';

export const PAID_PLANS = [
  { id: '50gb', name: 'Cloudence Pro', storageGb: 50, productId: 'cloudence_pro_monthly' },
  { id: '100gb', name: 'Cloudence Pro Plus', storageGb: 100, productId: 'cloudence_pro_plus_monthly' },
] as const satisfies readonly { id: string; name: string; storageGb: number; productId: CloudencePlayProductId }[];
export type PaidPlan = (typeof PAID_PLANS)[number];
const FREE_PLAN = { id: 'free', name: 'Free', storageGb: 2, productId: null } as const;

export function currentStoragePlan(usage: Pick<CloudenceUsage, 'plan' | 'all' | 'expiresAt'>, now = Date.now()) {
  if (usage.expiresAt && !(Date.parse(usage.expiresAt) > now)) return FREE_PLAN;
  if (usage.plan === '100gb' || usage.all >= 100 * 1024 ** 3) return PAID_PLANS[1];
  if (usage.plan === '50gb' || usage.all > 2 * 1024 ** 3) return PAID_PLANS[0];
  return FREE_PLAN;
}
