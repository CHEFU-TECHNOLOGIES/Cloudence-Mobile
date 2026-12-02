import React, { useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Sparkles, X } from "lucide-react-native";
import BackgroundRemover, {
    type BackgroundRemovalSaveResult,
} from "../BackgroundRemover";
import { useCloudenceData } from "../../data/CloudenceDataProvider";
import { theme } from "../../constants/theme";
import type { ProcessedBackgroundImage } from "../../utils/removeBackground";
import { useToast } from "./ToastProvider";
import BatchBackgroundRemover from '../background-remover/BatchBackgroundRemover';
import { useSession } from '../../auth/SessionContext';

export default function BackgroundRemoverTool() {
    const [visible, setVisible] = useState(false);
    const [batch, setBatch] = useState(false);
    const { user } = useSession();
    const { upload } = useCloudenceData();
    const { showToast } = useToast();

    const saveProcessedImage = async (
        image: ProcessedBackgroundImage,
    ): Promise<BackgroundRemovalSaveResult> => {
        const uploaded = await upload(
            {
                uri: image.uri,
                name: image.name,
                size: image.size,
                mimeType: image.mimeType,
                lastModified: Date.now(),
            },
            image.name,
        );
        return uploaded.duplicate ? "duplicate" : "uploaded";
    };

    const handleSaveComplete = (result: BackgroundRemovalSaveResult) => {
        setVisible(false);
        showToast(
            result === "duplicate"
                ? {
                      title: "Already uploaded",
                      message:
                          "An identical image is already in your Cloudence storage.",
                      variant: "info",
                  }
                : {
                      title: "Upload complete",
                      message:
                          "The transparent PNG was saved to your Cloudence files.",
                      variant: "success",
                  },
        );
    };

    return (
        <>
            <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open AI background remover"
                accessibilityHint="Choose a photo and make its background transparent"
                onPress={() => setVisible(true)}
                style={({ pressed }) => [
                    styles.toolButton,
                    pressed && styles.pressed,
                ]}
            >
                <Sparkles size={20} color={theme.colors.brandDark} />
            </Pressable>

            <Modal
                visible={visible}
                animationType="slide"
                onRequestClose={() => setVisible(false)}
            >
                <SafeAreaView
                    style={styles.modal}
                    edges={["top", "bottom", "left", "right"]}
                >
                    <View style={styles.header}>
                        <Text style={styles.heading}>Background remover</Text>
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Close background remover"
                            onPress={() => setVisible(false)}
                            hitSlop={8}
                            style={styles.close}
                        >
                            <X size={21} color={theme.colors.secondaryText} />
                        </Pressable>
                    </View>
                    <View style={{ flexDirection: 'row', gap: 16, padding: 16 }}>
                        <Pressable accessibilityRole="button" accessibilityState={{ selected: !batch }} onPress={() => setBatch(false)}><Text style={styles.heading}>Single image</Text></Pressable>
                        <Pressable accessibilityRole="button" accessibilityState={{ selected: batch }} onPress={() => setBatch(true)}><Text style={styles.heading}>Batch · Pro Plus</Text></Pressable>
                    </View>
                    {visible && batch ? <BatchBackgroundRemover key={user?.id} onSave={saveProcessedImage} /> : visible ? (
                        <BackgroundRemover
                            onSave={saveProcessedImage}
                            onComplete={handleSaveComplete}
                        />
                    ) : null}
                </SafeAreaView>
            </Modal>
        </>
    );
}

const styles = {
    toolButton: {
        width: 42,
        height: 42,
        alignItems: "center" as const,
        justifyContent: "center" as const,
        borderRadius: theme.radius.md,
        borderWidth: 1,
        borderColor: theme.colors.brandLight,
        backgroundColor: theme.colors.brandLight,
    },
    pressed: {
        opacity: 0.75,
        transform: [{ scale: 0.96 }],
    },
    modal: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    header: {
        flexDirection: "row" as const,
        alignItems: "center" as const,
        justifyContent: "space-between" as const,
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.borderSubtle,
    },
    heading: {
        color: theme.colors.text,
        fontSize: 17,
        fontWeight: "700" as const,
    },
    close: {
        padding: 4,
    },
};
