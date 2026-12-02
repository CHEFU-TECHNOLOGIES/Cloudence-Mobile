import { ActivityIndicator, Image, Pressable, Text, View } from "react-native";
import { ImagePlus, RefreshCw, Sparkles } from "lucide-react-native";
import { theme } from "../../constants/theme";
import { backgroundRemoverStyles as styles } from "./BackgroundRemover.styles";

type Props = {
    imageUri: string | null;
    busy: boolean;
    processing: boolean;
    unsupported: boolean;
    onChooseImage: () => void;
    onRemoveBackground: () => void;
};

export default function BackgroundRemovalImageCard({
    imageUri,
    busy,
    processing,
    unsupported,
    onChooseImage,
    onRemoveBackground,
}: Props) {
    if (!imageUri) {
        return (
            <View style={styles.emptyCard}>
                <View style={styles.emptyIcon}>
                    <ImagePlus size={27} color={theme.colors.brand} />
                </View>
                <Text style={styles.emptyTitle}>Choose a photo</Text>
                <Text style={styles.emptyDescription}>
                    Pick an image with a clear subject for the best result.
                </Text>
                <Pressable
                    accessibilityRole="button"
                    disabled={busy || unsupported}
                    onPress={onChooseImage}
                    style={({ pressed }) => [
                        styles.primaryButton,
                        (pressed || busy || unsupported) && styles.buttonDimmed,
                    ]}
                >
                    <ImagePlus size={17} color="#FFFFFF" />
                    <Text style={styles.primaryButtonText}>Choose image</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <View style={styles.imageCard}>
            <View style={styles.cardHeading}>
                <View>
                    <Text style={styles.sectionTitle}>Original image</Text>
                    <Text style={styles.sectionSubtitle}>
                        Ready for background removal
                    </Text>
                </View>
                <Pressable
                    accessibilityRole="button"
                    disabled={busy || unsupported}
                    onPress={onChooseImage}
                    style={({ pressed }) => [
                        styles.changeButton,
                        (pressed || busy || unsupported) &&
                            styles.buttonDimmed,
                    ]}
                >
                    <RefreshCw size={13} color={theme.colors.brand} />
                    <Text style={styles.changeButtonText}>Change</Text>
                </Pressable>
            </View>
            <View style={styles.imageFrame}>
                <Image
                    source={{ uri: imageUri }}
                    style={styles.preview}
                    resizeMode="contain"
                />
            </View>
            <Pressable
                accessibilityRole="button"
                disabled={busy || unsupported}
                onPress={onRemoveBackground}
                style={({ pressed }) => [
                    styles.primaryButton,
                    (pressed || busy || unsupported) && styles.buttonDimmed,
                ]}
            >
                {processing ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                    <Sparkles size={17} color="#FFFFFF" />
                )}
                <Text style={styles.primaryButtonText}>
                    {processing ? "Removing background..." : "Remove background"}
                </Text>
            </Pressable>
        </View>
    );
}
