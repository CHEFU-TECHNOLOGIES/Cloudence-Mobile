import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { theme } from "../../../constants/theme";
import { profileStyles } from "../ProfileScreen.styles";

export default function StorageHealthEntry() {
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel="Storage Health Center"
            accessibilityHint="Review file suggestions and reclaim storage"
            style={({ pressed }) => [
                profileStyles.optionRow,
                pressed && { opacity: 0.7 },
            ]}
            onPress={() => router.push("/storage-health")}
        >
            <View style={profileStyles.optionTextBox}>
                <Text style={profileStyles.optionTitle}>Storage Health Center</Text>
                <Text style={profileStyles.optionSubtitle}>Review files and reclaim space</Text>
            </View>
            <ChevronRight size={18} color={theme.colors.secondaryText} />
        </Pressable>
    );
}
