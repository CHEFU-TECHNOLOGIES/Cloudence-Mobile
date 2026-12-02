import { ActivityIndicator, Image, Pressable, Text, View } from "react-native";
import { Check, Upload } from "lucide-react-native";
import { theme } from "../../constants/theme";
import type { ProcessedBackgroundImage } from "../../utils/removeBackground";
import { backgroundRemoverStyles as styles } from "./BackgroundRemover.styles";

type Props = {
    result: ProcessedBackgroundImage;
    saving: boolean;
    onSave: () => void;
};

export default function BackgroundRemovalResultCard({
    result,
    saving,
    onSave,
}: Props) {
    return (
        <View style={styles.resultCard}>
            <View style={styles.cardHeading}>
                <View>
                    <Text style={styles.sectionTitle}>Your cutout</Text>
                    <Text style={styles.sectionSubtitle}>
                        PNG · {result.width} × {result.height}
                    </Text>
                </View>
                <View style={styles.transparentBadge}>
                    <Check size={12} color={theme.colors.brandDark} />
                    <Text style={styles.transparentText}>Transparent</Text>
                </View>
            </View>
            <View style={styles.imageFrame}>
                <Image
                    source={{ uri: result.uri }}
                    style={styles.preview}
                    resizeMode="contain"
                />
            </View>
            <Pressable
                accessibilityRole="button"
                disabled={saving}
                onPress={onSave}
                style={({ pressed }) => [
                    styles.primaryButton,
                    (pressed || saving) && styles.buttonDimmed,
                ]}
            >
                {saving ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                    <Upload size={17} color="#FFFFFF" />
                )}
                <Text style={styles.primaryButtonText}>
                    {saving ? "Uploading..." : "Upload to Cloudence"}
                </Text>
            </Pressable>
        </View>
    );
}
