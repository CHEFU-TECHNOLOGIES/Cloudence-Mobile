import {
  Film,
  FileText,
  Image as ImageIcon,
  MoreHorizontal,
  Plus,
  Search,
} from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { theme } from "../../constants/theme";

export function PreviewHeader({
  compact = false,
  plusAtEnd = false,
}: {
  compact?: boolean;
  plusAtEnd?: boolean;
}) {
  return (
    <View style={[styles.previewHeader, compact && styles.compactPreviewHeader]}>
      <View style={styles.brandCopy}>
        <Text style={[styles.previewBrandText, compact && styles.compactBrand]}>
          Cloudence
        </Text>
        {!compact && <Text style={styles.brandSubtitle}>Cloud Workspace</Text>}
      </View>
      <View style={styles.headerActions}>
        {!compact && (
          <View style={styles.uploadButton}>
            <Plus size={6} color="#FFFFFF" />
            <Text style={styles.uploadLabel}>Upload</Text>
          </View>
        )}
        {compact && !plusAtEnd && <CompactUploadIcon />}
        <View style={styles.previewAvatar} />
        {compact && plusAtEnd && <CompactUploadIcon />}
      </View>
    </View>
  );
}

function CompactUploadIcon() {
  return (
    <View style={styles.compactUpload}>
      <Plus size={4} color="#FFFFFF" />
    </View>
  );
}

export function SearchPreview({ compact = false }: { compact?: boolean }) {
  return (
    <View style={[styles.previewSearch, compact && styles.compactSearch]}>
      <Search size={compact ? 5 : 7} color={theme.colors.secondaryText} />
      <Text style={styles.previewSearchText}>Search your files...</Text>
    </View>
  );
}

type MiniFileRowProps = {
  name: string;
  detail: string;
  color?: string;
  background?: string;
  compact?: boolean;
};

export function MiniFileRow({
  name,
  detail,
  color = theme.colors.documents.color,
  background = theme.colors.documents.background,
  compact = false,
}: MiniFileRowProps) {
  const FileIcon = name.endsWith(".png")
    ? ImageIcon
    : name.endsWith(".mp4")
      ? Film
      : FileText;

  return (
    <View style={[styles.miniFileRow, compact && styles.compactMiniFileRow]}>
      <View
        style={[
          styles.miniFileIcon,
          compact && styles.compactMiniFileIcon,
          { backgroundColor: background },
        ]}
      >
        <FileIcon size={compact ? 6 : 9} color={color} strokeWidth={2.2} />
      </View>
      <View style={styles.miniFileCopy}>
        <Text
          numberOfLines={1}
          style={[styles.miniFileName, compact && styles.compactMiniText]}
        >
          {name}
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.miniFileDetail, compact && styles.compactMiniDetail]}
        >
          {detail}
        </Text>
      </View>
      <MoreHorizontal
        size={compact ? 6 : 8}
        color={theme.colors.secondaryText}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  laptopPreview: {
    flex: 1,
    gap: 3,
  },
  previewHeader: {
    height: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  compactPreviewHeader: {
    height: 7,
  },
  brandCopy: {
    justifyContent: "center",
  },
  brandSubtitle: {
    color: theme.colors.secondaryText,
    fontSize: 4,
    lineHeight: 5,
  },
  previewBrandText: {
    color: theme.colors.text,
    fontSize: 5.5,
    fontWeight: "800",
  },
  compactBrand: {
    fontSize: 5,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  uploadButton: {
    height: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingHorizontal: 4,
    borderRadius: 6,
    backgroundColor: theme.colors.brand,
  },
  uploadLabel: {
    color: "#FFFFFF",
    fontSize: 4,
    fontWeight: "700",
  },
  compactUpload: {
    width: 7,
    height: 7,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 5,
    backgroundColor: theme.colors.brand,
  },
  previewAvatar: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: theme.colors.brandLight,
  },
  previewSearch: {
    height: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 5,
    borderRadius: 4,
    backgroundColor: theme.colors.borderSubtle,
  },
  previewSearchText: {
    color: theme.colors.secondaryText,
    fontSize: 5,
  },
  compactSearch: {
    height: 8,
    paddingHorizontal: 3,
  },
  storagePreview: {
    minHeight: 34,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 6,
    borderRadius: 8,
    backgroundColor: theme.colors.brand,
  },
  compactStorage: {
    minHeight: 16,
    gap: 3,
    paddingHorizontal: 3,
    paddingVertical: 2,
    borderRadius: 6,
  },
  storageCopy: {
    flex: 1,
    gap: 2,
  },
  storageTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  storageTitleText: {
    color: "#FFFFFF",
    fontSize: 5,
    fontWeight: "700",
  },
  storageAmount: {
    color: "#FFFFFF",
    fontSize: 7,
    fontWeight: "800",
  },
  storageLimit: {
    fontSize: 4.5,
    fontWeight: "500",
  },
  storageFeature: {
    color: "rgba(255,255,255,0.78)",
    fontSize: 4,
  },
  storageGauge: {
    width: 21,
    height: 21,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderRadius: 11,
    borderColor: "rgba(255,255,255,0.75)",
  },
  compactGauge: {
    width: 11,
    height: 11,
    borderWidth: 1,
  },
  storageGaugeText: {
    color: "#FFFFFF",
    fontSize: 4,
    fontWeight: "800",
  },
  compactStorageAmount: {
    color: "#FFFFFF",
    fontSize: 3.5,
    fontWeight: "700",
  },
  categoryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoryHeaderText: {
    color: theme.colors.text,
    fontSize: 3.5,
    fontWeight: "700",
  },
  compactSection: {
    fontSize: 3.5,
  },
  sectionLabel: {
    color: theme.colors.text,
    fontSize: 5.5,
    fontWeight: "800",
  },
  categoryLink: {
    color: theme.colors.brand,
    fontSize: 5,
    fontWeight: "700",
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 3,
  },
  phoneCategoryGrid: {
    flexDirection: "row",
    gap: 3,
  },
  miniCategory: {
    width: "48%",
    minHeight: 17,
    justifyContent: "center",
    gap: 1,
    paddingHorizontal: 3,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
    borderRadius: 4,
    backgroundColor: theme.colors.surface,
  },
  compactMiniCategory: {
    minHeight: 16,
    paddingHorizontal: 2,
  },
  miniCategoryText: {
    color: theme.colors.text,
    fontSize: 3.5,
    fontWeight: "700",
  },
  miniCategoryDetail: {
    color: theme.colors.secondaryText,
    fontSize: 3.5,
  },
  tabletPreview: {
    flex: 1,
    gap: 3,
  },
  filesTitle: {
    gap: 1,
  },
  filesHeadingText: {
    color: theme.colors.text,
    fontSize: 7.5,
    fontWeight: "800",
  },
  filesSubtitle: {
    color: theme.colors.secondaryText,
    fontSize: 4.5,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  selectedFilter: {
    overflow: "hidden",
    color: "#FFFFFF",
    fontSize: 4,
    fontWeight: "700",
    paddingHorizontal: 3,
    paddingVertical: 2,
    borderRadius: 3,
    backgroundColor: theme.colors.brand,
  },
  filterText: {
    color: theme.colors.secondaryText,
    fontSize: 4,
  },
  fileControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  controlLabel: {
    color: theme.colors.text,
    fontSize: 4.5,
    fontWeight: "700",
  },
  controlSubLabel: {
    color: theme.colors.secondaryText,
    fontSize: 4,
  },
  sortControl: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingHorizontal: 3,
    paddingVertical: 2,
    borderWidth: 1,
    borderRadius: 3,
    borderColor: theme.colors.border,
  },
  miniFileRow: {
    minHeight: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.borderSubtle,
  },
  miniFileIcon: {
    width: 15,
    height: 15,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 4,
  },
  miniFileCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  miniFileName: {
    color: theme.colors.text,
    fontSize: 5,
    fontWeight: "700",
  },
  miniFileDetail: {
    color: theme.colors.secondaryText,
    fontSize: 4,
  },
  phonePreview: {
    flex: 1,
    gap: 3,
    paddingTop: 4,
  },
  compactMiniFileRow: {
    minHeight: 16,
    gap: 2,
  },
  compactMiniFileIcon: {
    width: 11,
    height: 11,
    borderRadius: 2,
  },
  compactMiniText: {
    fontSize: 4,
  },
  compactMiniDetail: {
    fontSize: 3.5,
  },
});

export { styles as devicePreviewStyles };
