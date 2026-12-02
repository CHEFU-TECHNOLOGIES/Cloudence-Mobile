const assert = require('node:assert/strict');
const test = require('node:test');
const createLoader = require('./load-app-module.cjs');

function fixture() {
  const native = { StyleSheet: { create: value => value }, ActivityIndicator: 'ActivityIndicator', Pressable: 'Pressable', Text: 'Text', View: 'View' };
  const load = createLoader({
    'react-native': native, 'lucide-react-native': { Check: 'Check' },
    './client': { apiRequest: async () => { throw Error('Network access is not used in plan rendering tests'); } },
    '../library/LibraryTools': { __esModule: true, default: () => null },
  });
  return {
    Plans: load('src/components/cloudence/profile/SubscriptionPlans.tsx').default,
    current: load('src/lib/subscriptions/plans.ts').currentStoragePlan,
    replacement: load('src/lib/subscriptions/planReplacement.ts').planReplacement,
  };
}

function expand(node) {
  if (Array.isArray(node)) return node.map(expand);
  if (!node || typeof node !== 'object') return node;
  if (typeof node.type === 'function') return expand(node.type(node.props));
  return { ...node, props: { ...node.props, children: expand(node.props?.children) } };
}
function nodes(node) {
  if (Array.isArray(node)) return node.flatMap(nodes);
  if (!node || typeof node !== 'object') return [];
  return [node, ...nodes(node.props?.children)];
}
function text(node) {
  if (Array.isArray(node)) return node.map(text).join(' ').replace(/\s+/g, ' ').trim();
  if (typeof node === 'boolean') return '';
  if (!node || typeof node !== 'object') return String(node ?? '');
  return text(node.props?.children);
}
function billing(active = false) {
  return { active, subscriptions: [
    { id: 'cloudence_pro_monthly', displayPrice: 'R39.99' },
    { id: 'cloudence_pro_plus_monthly', displayPrice: 'R79.99' },
  ], billingEnabled: true, loading: false, processing: false, restoring: false, plansLoading: false,
  plansError: null, purchaseProduct() {}, manageSubscription() {}, reloadPlans() {}, restorePurchases() {} };
}

for (const [plan, gb, name] of [['free', 2, 'Free'], ['50gb', 50, 'Cloudence Pro'], ['100gb', 100, 'Cloudence Pro Plus']]) {
  test(`plans show both store prices and identify the current ${plan} tier`, () => {
    const f = fixture();
    const tree = expand(f.Plans({ usage: { plan, all: gb * 1024 ** 3 }, billing: billing(plan !== 'free') }));
    assert.match(text(tree), /R39.99/); assert.match(text(tree), /R79.99/);
    assert.match(text(tree), new RegExp(`Your current plan ${name} ${gb} GB`));
    const badges = nodes(tree).filter(node => node.type === 'Text' && node.props.children === 'Current plan');
    assert.equal(badges.length, plan === 'free' ? 0 : 1);
  });
}

test('an unavailable Plus product stays visible without offering a purchase or invented price', () => {
  const f = fixture();
  const state = billing(); state.subscriptions = state.subscriptions.slice(0, 1);
  const tree = expand(f.Plans({ usage: { plan: 'free', all: 2 * 1024 ** 3 }, billing: state }));
  assert.match(text(tree), /Cloudence Pro Plus/);
  assert.match(text(tree), /not available on Google Play yet/);
  assert.doesNotMatch(text(tree), /R79.99/);
});

test('each plan button starts checkout for its own Google Play product', () => {
  const f = fixture(); const state = billing(); const selected = [];
  state.purchaseProduct = id => selected.push(id);
  const tree = expand(f.Plans({ usage: { plan: 'free', all: 2 * 1024 ** 3 }, billing: state }));
  for (const button of nodes(tree).filter(node => node.type === 'Pressable' && node.props.accessibilityLabel?.startsWith('Get Pro'))) {
    button.props.onPress();
  }
  assert.deepEqual(selected, ['cloudence_pro_monthly', 'cloudence_pro_plus_monthly']);
});

test('paid plans describe the implemented tier benefits without unsupported sync claims', () => {
  const f = fixture();
  const copy = text(expand(f.Plans({ usage: { plan: 'free', all: 2 * 1024 ** 3 }, billing: billing() })));
  for (const benefit of ['100 MB', '250 MB', '7-day', '30-day', 'Last 5 file versions', 'Password-protected links', 'Batch background removal', 'Detailed storage insights']) {
    assert.ok(copy.includes(benefit), benefit);
  }
  assert.doesNotMatch(copy, /faster sync/);
});

test('expired cached entitlements are shown as Free', () => {
  assert.equal(fixture().current({ plan: '100gb', all: 100 * 1024 ** 3, expiresAt: '2000-01-01' }).id, 'free');
});

test('switching plans replaces the owned product and requires restoration when the token is missing', () => {
  const f = fixture();
  const usage = { plan: '50gb', all: 50 * 1024 ** 3 };
  const purchase = { productId: 'cloudence_pro_monthly', purchaseState: 'purchased', purchaseToken: 'old-token' };
  const replacement = f.replacement(usage, 'cloudence_pro_plus_monthly', [purchase]);
  assert.equal(replacement.purchaseToken, 'old-token');
  assert.equal(replacement.subscriptionProductReplacementParams.oldProductId, purchase.productId);
  assert.equal(replacement.subscriptionProductReplacementParams.replacementMode, 'with-time-proration');
  assert.throws(() => f.replacement(usage, 'cloudence_pro_plus_monthly', []), /Restore/);
  assert.throws(() => f.replacement(usage, 'cloudence_pro_monthly', [purchase]), /current plan/);
  assert.throws(() => f.replacement({ plan: 'free', all: 2 * 1024 ** 3 }, 'cloudence_pro_plus_monthly', [purchase]), /Restore/);
});
