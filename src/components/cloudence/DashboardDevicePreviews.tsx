import { HardDrive } from "lucide-react-native";
import { Text, View } from "react-native";
import { theme } from "../../constants/theme";
import {
  devicePreviewStyles as styles,
  MiniFileRow,
  PreviewHeader,
  SearchPreview,
} from "./CloudStorageDevicePreviews";

export function LaptopDashboardPreview() {
  return (
    <View style={styles.laptopPreview}>
      <PreviewHeader />
      <SearchPreview />
      <Text style={styles.sectionLabel}>Storage</Text>
      <StorageCardPreview />
      <PreviewSectionHeading title="Browse by category" />
      <View style={styles.categoryGrid}>
        <MiniCategory label="Documents" detail="12 files · Using 2.4 MB" />
        <MiniCategory label="Images" detail="8 files · Using 8.1 MB" />
        <MiniCategory label="Media" detail="3 files · Using 18 MB" />
        <MiniCategory label="Others" detail="2 files · Using 640 KB" />
      </View>
    </View>
  );
}

export function PhoneDashboardPreview() {
  return (
    <View style={styles.phonePreview}>
      <PreviewHeader compact plusAtEnd />
      <SearchPreview compact />
      <StorageCardPreview compact />
      <PreviewSectionHeading title="Browse by category" compact />
      <View style={styles.phoneCategoryGrid}>
        <MiniCategory compact label="Documents" detail="12 files" />
        <MiniCategory compact label="Images" detail="8 files" />
      </View>
      <PreviewSectionHeading title="Recent files" compact />
      <MiniFileRow
        compact
        name="Project brief.pdf"
        detail="Today · 2.4 MB"
        color={theme.colors.documents.color}
        background={theme.colors.documents.background}
      />
    </View>
  );
}

function StorageCardPreview({ compact = false }: { compact?: boolean }) {
  return (
    <View style={[styles.storagePreview, compact && styles.compactStorage]}>
      <View style={[styles.storageGauge, compact && styles.compactGauge]}>
        <Text style={styles.storageGaugeText}>1%</Text>
      </View>
      <View style={styles.storageCopy}>
        {compact ? (
          <Text style={styles.compactStorageAmount}>598 MB / 50 GB</Text>
        ) : (
          <>
            <View style={styles.storageTitle}>
              <HardDrive size={7} color="#FFFFFF" />
              <Text style={styles.storageTitleText}>Available Storage</Text>
            </View>
            <Text style={styles.storageAmount}>
              598 MB <Text style={styles.storageLimit}>/ 50 GB</Text>
            </Text>
            <Text style={styles.storageFeature}>Max 50MB per file</Text>
          </>
        )}
      </View>
    </View>
  );
}

function PreviewSectionHeading({
  title,
  compact = false,
}: {
  title: string;
  compact?: boolean;
}) {
  return (
    <View style={styles.categoryHeader}>
      <Text style={[styles.categoryHeaderText, compact && styles.compactSection]}>
        {title}
      </Text>
      {!compact && <Text style={styles.categoryLink}>See all</Text>}
    </View>
  );
}

type MiniCategoryProps = {
  label: string;
  detail: string;
  compact?: boolean;
};

function MiniCategory({ label, detail, compact = false }: MiniCategoryProps) {
  return (
    <View style={[styles.miniCategory, compact && styles.compactMiniCategory]}>
      <Text style={styles.miniCategoryText}>{label}</Text>
      <Text style={styles.miniCategoryDetail}>{detail}</Text>
    </View>
  );
}
