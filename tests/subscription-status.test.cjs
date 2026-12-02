const assert = require('node:assert/strict');
const test = require('node:test');
const createLoader = require('./load-app-module.cjs');
const hookHost = require('./hook-host.cjs');

const element = (type, props) => ({ type, props: props || {} });

function findText(node, text) {
  if (Array.isArray(node)) return node.some(child => findText(child, text));
  if (!node || typeof node !== 'object') return false;
  if (node.type === 'Text' && node.props.children === text) return true;
  return Object.values(node.props || {}).some(value => findText(value, text));
}

function render(usage) {
  const host = hookHost();
  const load = createLoader({
    react: host.react,
    'react/jsx-runtime': { jsx: element, jsxs: element },
    'react-native': {
      Platform: { OS: 'android' },
      Pressable: 'Pressable',
      Text: 'Text',
      View: 'View',
    },
    'expo-router': {
      router: { setParams() {} },
      useLocalSearchParams: () => ({}),
    },
    'lucide-react-native': { ChevronRight: 'ChevronRight' },
    '../../../constants/theme': { theme: { colors: { secondaryText: '#678184', success: '#10B981' } } },
    './SubscriptionSheet': { __esModule: true, default: 'SubscriptionSheet' },
    './SubscriptionPlans': { __esModule: true, default: 'SubscriptionPlans' },
    './useCloudenceSubscription': {
      useCloudenceSubscription: () => ({ active: usage.plan !== 'free' }),
    },
    './subscription.styles': { subscriptionStyles: { summaryCard: {}, pressed: {}, activeStatus: {} } },
    '../ProfileScreen.styles': {
      profileStyles: { optionTextBox: {}, optionTitle: {}, optionSubtitle: {} },
    },
  });
  const CloudenceSubscriptionCard = load('src/components/cloudence/profile/CloudenceSubscriptionCard.tsx').default;
  const tree = host.start(() => CloudenceSubscriptionCard({
    usage,
    onEntitlementUpdated: async () => true,
  }));
  host.unmount();
  return tree;
}

test('paid plan summary identifies active access and its end date', () => {
  const expiresAt = '2030-05-06T12:00:00.000Z';
  const tree = render({ plan: '50gb', all: 50 * 1024 ** 3, expiresAt });
  const date = new Date(expiresAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  assert.ok(findText(tree, `Active · Access through ${date}`));
});

test('free plan summary explicitly states that no subscription is active', () => {
  const tree = render({ plan: 'free', all: 2 * 1024 ** 3, expiresAt: null });
  assert.ok(findText(tree, 'No active subscription'));
});
