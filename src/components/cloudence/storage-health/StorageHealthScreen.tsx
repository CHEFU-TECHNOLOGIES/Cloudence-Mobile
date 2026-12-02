import { useState } from 'react';
import { router } from 'expo-router';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react-native';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSession } from '../../../auth/SessionContext';
import { useResponsiveLayout } from '../../../hooks/useResponsiveLayout';
import {
  HEALTH_CATEGORIES,
  type HealthCategory,
  type HealthItem,
} from '../../../lib/api/storageHealth';
import { convertFileSize } from '../../../utils/fileUtils';
import { theme } from '../../../constants/theme';
import { useStorageHealth } from './useStorageHealth';
import { healthStyles as styles } from './storageHealth.styles';
import HealthFileReview from './HealthFileReview';

const copy: Record<HealthCategory, { title: string; tab: string; description: string; empty: string }> = {
  duplicates: {
    title: 'Duplicate copies',
    tab: 'Duplicates',
    description: 'Matching content. Keep the original listed for each copy.',
    empty: 'No confirmed duplicate copies found.',
  },
  versions: {
    title: 'Possible older versions',
    tab: 'Versions',
    description: 'Based on v1, v2 and similar filenames. Compare before deleting.',
    empty: 'No older version names found.',
  },
  largeMedia: {
    title: 'Large photos & media',
    tab: 'Large media',
    description: 'Photos over 10 MB; video and audio over 25 MB. Check compressed copies before removing originals.',
    empty: 'No media above these size thresholds.',
  },
  olderFiles: {
    title: 'Older files',
    tab: 'Older files',
    description: 'Unshared and unchanged for 90+ days. This does not mean unused.',
    empty: 'No older unshared files found.',
  },
};

export default function StorageHealthScreen() {
  const layout = useResponsiveLayout();
  const health = useStorageHealth();
  const { user } = useSession();
  const [category, setCategory] = useState<HealthCategory | null>(null);
  const [selection, setSelection] = useState<{ userId: string; item: HealthItem } | null>(null);
  const report = health.report;
  const selected = selection && selection.userId === user?.id ? selection.item : null;
  const bucket = report && category ? report.categories[category] : null;
  const scannedDate = report
    ? new Date(report.scannedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    : '';

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            width: '100%',
            maxWidth: layout.contentMaxWidth,
            alignSelf: 'center',
            paddingHorizontal: layout.horizontalPadding,
          },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={health.loading}
            onRefresh={() => void health.scan()}
            tintColor={theme.colors.brand}
          />
        }
      >
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={category ? 'Back to suggestions' : 'Back'}
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}
            onPress={() => {
              if (category) setCategory(null);
              else if (router.canGoBack()) router.back();
              else router.replace('/');
            }}
          >
            <ChevronLeft size={22} color={theme.colors.text} />
          </Pressable>
          <View style={styles.headerCopy}>
            <Text accessibilityRole="header" style={styles.title}>Storage Health Center</Text>
            <Text style={styles.headerSubtitle}>Review possible space savings safely</Text>
          </View>
        </View>

        {health.error && (
          <View style={styles.errorCard}>
            <View style={styles.errorIcon}>
              <AlertTriangle size={18} color="#B42318" />
            </View>
            <View style={styles.errorCopy}>
              <Text style={styles.cardTitle}>Scan couldn&apos;t finish</Text>
              <Text accessibilityRole="alert" style={styles.error}>{health.error}</Text>
              <Pressable
                accessibilityRole="button"
                style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
                onPress={() => void health.scan()}
              >
                <RefreshCw size={14} color={theme.colors.brandDark} />
                <Text style={styles.retryText}>Try again</Text>
              </Pressable>
            </View>
          </View>
        )}

        {health.loading && !report && !health.error && (
          <View style={styles.loadingCard}>
            <ActivityIndicator color={theme.colors.brand} />
            <View style={styles.grow}>
              <Text style={styles.cardTitle}>Checking your files</Text>
              <Text style={styles.muted}>This may take a little while.</Text>
            </View>
          </View>
        )}

        {report && !category && (
          <>
            <View style={styles.summary}>
              <Text style={styles.summaryNumber}>{convertFileSize(report.reviewedBytes)}</Text>
              <Text style={styles.summaryDetail}>
                These are suggestions, not guaranteed savings. You decide what stays.
              </Text>
              <View style={styles.summaryMetrics}>
                <View style={styles.summaryMetric}>
                  <Text style={styles.summaryMetricValue}>{convertFileSize(report.duplicateBytes)}</Text>
                  <Text style={styles.summaryMetricLabel}>duplicate copies</Text>
                </View>
                <View style={styles.summaryMetricDivider} />
                <View style={styles.summaryMetric}>
                  <Text style={styles.summaryMetricValue}>{report.scannedFiles.toLocaleString()}</Text>
                  <Text style={styles.summaryMetricLabel}>files checked</Text>
                </View>
              </View>
            </View>

            <View style={styles.sectionHeading}>
              <View style={styles.grow}>
                <Text style={styles.heading}>Review suggestions</Text>
                <Text style={styles.muted}>Choose a group to inspect its files.</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Rescan storage"
                style={({ pressed }) => [styles.scanBadge, pressed && styles.pressed]}
                onPress={() => void health.scan()}
              >
                <RefreshCw size={12} color={theme.colors.secondaryText} />
                <Text style={styles.scanBadgeText}>Rescan</Text>
              </Pressable>
            </View>

            {HEALTH_CATEGORIES.map(key => {
              const bucket = report.categories[key];
              return (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={`Review ${copy[key].title}`}
                  style={({ pressed }) => [styles.categoryCard, pressed && styles.pressed]}
                  onPress={() => setCategory(key)}
                >
                  <View style={styles.categoryCopy}>
                    <Text style={styles.categoryTitle}>{copy[key].title}</Text>
                    <Text style={styles.categoryMeta}>{bucket.count.toLocaleString()} {bucket.count === 1 ? 'file' : 'files'}</Text>
                  </View>
                  <View style={styles.categoryAmount}>
                    <Text style={styles.amount}>{convertFileSize(bucket.bytes)}</Text>
                    <Text style={styles.amountCaption}>to review</Text>
                  </View>
                  <ChevronRight size={18} color={theme.colors.secondaryText} />
                </Pressable>
              );
            })}

            {(report.truncated || report.unhashedFiles > 0) && (
              <View style={styles.noticeCard}>
                <AlertTriangle size={17} color="#9A6700" />
                <View style={styles.grow}>
                  {report.truncated && (
                    <Text style={styles.noticeText}>Partial scan: the first 10,000 records were checked.</Text>
                  )}
                  {report.unhashedFiles > 0 && (
                    <Text style={styles.noticeText}>
                      {report.unhashedFiles.toLocaleString()} files could not be checked for duplicates.
                    </Text>
                  )}
                </View>
              </View>
            )}

            <View style={styles.safetyNote}>
              <CheckCircle2 size={17} color={theme.colors.brandDark} />
              <Text style={styles.safetyText}>
                Nothing is deleted automatically. Review each suggestion and keep important originals or shared copies.
              </Text>
            </View>

            <Text style={styles.scanDate}>Last scanned {scannedDate}</Text>
          </>
        )}

        {report && category && bucket && (
          <>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tabs}
            >
              {HEALTH_CATEGORIES.map(key => (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityState={{ selected: category === key }}
                  onPress={() => setCategory(key)}
                  style={({ pressed }) => [
                    styles.tab,
                    category === key && styles.activeTab,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[styles.tabText, category === key && styles.activeTabText]}>
                    {copy[key].tab}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.detailSummary}>
              <View style={styles.detailHeadingRow}>
                <View style={styles.grow}>
                  <Text style={styles.heading}>{copy[category].title}</Text>
                  <Text style={styles.detailCount}>
                    {bucket.count.toLocaleString()} {bucket.count === 1 ? 'file' : 'files'}
                  </Text>
                </View>
                <Text style={styles.amount}>{convertFileSize(bucket.bytes)}</Text>
              </View>
              <Text style={styles.muted}>{copy[category].description}</Text>
              {bucket.count > bucket.items.length && (
                <Text style={styles.detailHint}>
                  Showing the first {bucket.items.length} suggestions. Rescan after cleanup to see more.
                </Text>
              )}
            </View>

            {bucket.items.length > 0 ? (
              <View style={styles.fileList}>
                {bucket.items.map((item, index) => (
                  <Pressable
                    key={item.file.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Review ${item.file.name}`}
                    style={({ pressed }) => [
                      styles.fileRow,
                      index === bucket.items.length - 1 && styles.lastFileRow,
                      pressed && styles.pressed,
                    ]}
                    onPress={() => {
                      if (user?.id) setSelection({ userId: user.id, item });
                    }}
                  >
                    <View style={styles.fileCopy}>
                      <Text numberOfLines={1} style={styles.fileName}>{item.file.name}</Text>
                      <Text style={styles.fileMeta}>{convertFileSize(item.file.size)} · {item.reason}</Text>
                      {item.keepName && (
                        <Text numberOfLines={1} style={styles.keepName}>Keep: {item.keepName}</Text>
                      )}
                      {!!item.file.users.length && (
                        <Text style={styles.shared}>Shared file · review with care</Text>
                      )}
                    </View>
                    <ChevronRight size={17} color={theme.colors.secondaryText} />
                  </Pressable>
                ))}
              </View>
            ) : (
              <View style={styles.emptyCard}>
                <View style={styles.emptyIcon}>
                  <CheckCircle2 size={22} color={theme.colors.brandDark} />
                </View>
                <Text style={styles.cardTitle}>You&apos;re all clear</Text>
                <Text style={styles.muted}>{copy[category].empty}</Text>
              </View>
            )}

            <View style={styles.safetyNote}>
              <ShieldCheck size={17} color={theme.colors.brandDark} />
              <Text style={styles.safetyText}>
                Suggestions are not removed automatically. Open a file to compare it before deciding.
              </Text>
            </View>
          </>
        )}
      </ScrollView>
      {selected && (
        <HealthFileReview
          key={`${user?.id}:${selected.file.id}`}
          item={selected}
          offline={health.isOffline}
          onClose={() => setSelection(null)}
          onDelete={health.deleteReviewedFile}
          onOpen={health.download}
        />
      )}
    </SafeAreaView>
  );
}
