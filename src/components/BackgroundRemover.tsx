import React, { useState } from "react";
import {
    Alert,
    ScrollView,
    Text,
    View,
} from "react-native";
import { ShieldCheck, Sparkles } from "lucide-react-native";
import * as DocumentPicker from "expo-document-picker";
import { theme } from "../constants/theme";
import {
    getBackgroundRemovalUnsupportedReason,
    removeImageBackground,
    type ProcessedBackgroundImage,
} from "../utils/removeBackground";
import BackgroundRemovalImageCard from "./background-remover/BackgroundRemovalImageCard";
import BackgroundRemovalResultCard from "./background-remover/BackgroundRemovalResultCard";
import { backgroundRemoverStyles as styles } from "./background-remover/BackgroundRemover.styles";

export type BackgroundRemovalSaveResult = "uploaded" | "duplicate";

interface Props {
    onSave: (file: ProcessedBackgroundImage) => Promise<BackgroundRemovalSaveResult>;
    onComplete: (result: BackgroundRemovalSaveResult) => void;
}

export default function BackgroundRemover({ onSave, onComplete }: Props) {
    const [originalUri, setOriginalUri] = useState<string | null>(null);
    const [result, setResult] = useState<ProcessedBackgroundImage | null>(null);
    const [processing, setProcessing] = useState(false);
    const [saving, setSaving] = useState(false);

    const busy = processing || saving;
    const unsupportedReason = getBackgroundRemovalUnsupportedReason();

    const selectImage = async () => {
        try {
            const picked = await DocumentPicker.getDocumentAsync({
                type: "image/*",
                copyToCacheDirectory: true,
                multiple: false,
            });

            const asset = picked.assets?.[0];
            if (!picked.canceled && asset) {
                setOriginalUri(asset.uri);
                setResult(null);
            }
        } catch {
            Alert.alert("Error", "Unable to select an image.");
        }
    };

    const handleRemoveBackground = async () => {
        if (!originalUri || busy || unsupportedReason) return;

        try {
            setProcessing(true);
            setResult(null);

            const output = await removeImageBackground(originalUri);
            setResult(output);
        } catch (error: unknown) {
            const errorCode =
                error instanceof Error &&
                "code" in error &&
                typeof error.code === "string"
                    ? error.code
                    : null;
            const errorMessage =
                error instanceof Error ? error.message.toLowerCase() : "";
            const isSegmentationModulePending =
                errorCode === "SEGMENTATION_FAILED" &&
                errorMessage.includes(
                    "waiting for the subject segmentation optional module to be downloaded",
                );

            if (isSegmentationModulePending) {
                Alert.alert(
                    "Preparing background removal",
                    "The on-device model is still downloading through Google Play services. Keep your device online and try again in a moment.",
                );
                return;
            }

            console.error("Background removal failed:", error);
            Alert.alert(
                "Background removal",
                errorCode === "NO_SUBJECT_FOUND"
                    ? "No foreground subject was detected. Try another image."
                    : errorCode === "UNSUPPORTED_OS" || unsupportedReason
                      ? unsupportedReason ??
                        "Background removal is not supported on this device."
                      : "Unable to process this image. On Android, the model may need an internet connection the first time.",
            );
        } finally {
            setProcessing(false);
        }
    };

    const handleSave = async () => {
        if (!result || busy) return;

        let saveResult: BackgroundRemovalSaveResult;
        try {
            setSaving(true);
            saveResult = await onSave(result);
        } catch (error: unknown) {
            Alert.alert(
                "Unable to upload image",
                error instanceof Error
                    ? error.message
                    : "Please try again.",
            );
            return;
        } finally {
            setSaving(false);
        }

        onComplete(saveResult);
    };

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
        >
            <View style={styles.intro}>
                <View style={styles.introIcon}>
                    <Sparkles size={20} color={theme.colors.brand} />
                </View>
                <Text style={styles.title}>Remove image backgrounds</Text>
                <Text style={styles.description}>
                    Create a clean, transparent cutout from any photo.
                </Text>
            </View>

            {unsupportedReason ? (
                <View style={styles.unsupportedCard}>
                    <Text style={styles.unsupported}>{unsupportedReason}</Text>
                </View>
            ) : null}

            <BackgroundRemovalImageCard
                imageUri={originalUri}
                busy={busy}
                processing={processing}
                unsupported={Boolean(unsupportedReason)}
                onChooseImage={() => void selectImage()}
                onRemoveBackground={() => void handleRemoveBackground()}
            />

            {result && (
                <BackgroundRemovalResultCard
                    result={result}
                    saving={saving}
                    onSave={() => void handleSave()}
                />
            )}

            <View style={styles.privacyNote}>
                <ShieldCheck size={15} color={theme.colors.brand} />
                <Text style={styles.privacyText}>
                    Processed on your device. Nothing is uploaded until you choose
                    to save it.
                </Text>
            </View>
        </ScrollView>
    );
}
