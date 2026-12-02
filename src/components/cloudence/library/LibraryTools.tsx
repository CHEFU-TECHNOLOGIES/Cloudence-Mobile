import { useState } from "react";
import { ChevronRight } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useSession } from "../../../auth/SessionContext";
import { theme } from "../../../constants/theme";
import { profileStyles } from "../ProfileScreen.styles";
import StorageHealthEntry from "../storage-health/StorageHealthEntry";
import TrashPanel from "./TrashPanel";
import InsightsPanel from "./InsightsPanel";

export default function LibraryTools() {
    const [panel, setPanel] = useState<"trash" | "insights" | null>(null);
    const { user } = useSession();
    return (
        <View>
            <Text accessibilityRole="header" style={profileStyles.sectionTitle}>
                Storage tools
            </Text>
            <View style={profileStyles.optionsCard}>
                <StorageHealthEntry />
                <ToolRow
                    title="Deleted files"
                    description="Restore or permanently remove files"
                    onPress={() => setPanel("trash")}
                />
                <ToolRow
                    title="Storage insights"
                    description="Pro Plus · Breakdown, retained space and suggestions"
                    premium
                    last
                    onPress={() => setPanel("insights")}
                />
            </View>
            {panel === "trash" && (
                <TrashPanel key={user?.id} onClose={() => setPanel(null)} />
            )}
            {panel === "insights" && (
                <InsightsPanel key={user?.id} onClose={() => setPanel(null)} />
            )}
        </View>
    );
}

function ToolRow({
    title,
    description,
    premium = false,
    last = false,
    onPress,
}: {
    title: string;
    description: string;
    premium?: boolean;
    last?: boolean;
    onPress: () => void;
}) {
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={premium ? `${title}, Pro Plus` : title}
            accessibilityHint={description}
            onPress={onPress}
            style={({ pressed }) => [
                profileStyles.optionRow,
                last && profileStyles.noBorder,
                pressed && { opacity: 0.7 },
            ]}
        >
            <View style={profileStyles.optionTextBox}>
                <Text style={profileStyles.optionTitle}>{title}</Text>
                <Text style={profileStyles.optionSubtitle}>{description}</Text>
            </View>
            <ChevronRight size={18} color={theme.colors.secondaryText} />
        </Pressable>
    );
}
