import { ArrowDownUp } from "lucide-react-native";
import { Text, View } from "react-native";
import { theme } from "../../constants/theme";
import {
  devicePreviewStyles as styles,
  MiniFileRow,
  PreviewHeader,
  SearchPreview,
} from "./CloudStorageDevicePreviews";

export default function TabletFilesPreview() {
  return (
    <View style={styles.tabletPreview}>
      <PreviewHeader compact />
      <View style={styles.filesTitle}>
        <Text style={styles.filesHeadingText}>All Files</Text>
        <Text style={styles.filesSubtitle}>
          Manage, share, and preview files
        </Text>
      </View>
      <SearchPreview compact />
      <View style={styles.filterRow}>
        <Text style={styles.selectedFilter}>All</Text>
        <Text style={styles.filterText}>Documents</Text>
        <Text style={styles.filterText}>Images</Text>
        <Text style={styles.filterText}>Media</Text>
      </View>
      <View style={styles.fileControls}>
        <View>
          <Text style={styles.controlLabel}>Total: 29 MB</Text>
          <Text style={styles.controlSubLabel}>25 files</Text>
        </View>
        <View style={styles.sortControl}>
          <ArrowDownUp size={6} color={theme.colors.brand} />
          <Text style={styles.controlLabel}>Sort</Text>
        </View>
      </View>
      <MiniFileRow
        name="Project brief.pdf"
        detail="Today · 2.4 MB · You"
        color={theme.colors.documents.color}
        background={theme.colors.documents.background}
      />
      <MiniFileRow
        name="Team photos.png"
        detail="Yesterday · 8.1 MB · You"
        color={theme.colors.images.color}
        background={theme.colors.images.background}
      />
      <MiniFileRow
        name="Launch video.mp4"
        detail="Yesterday · 18 MB · You"
        color={theme.colors.media.color}
        background={theme.colors.media.background}
      />
    </View>
  );
}
