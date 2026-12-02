import { StyleSheet } from "react-native";
import { theme } from "../../../constants/theme";

export const planOverviewStyles = StyleSheet.create({
    planHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" },
    planName: { fontSize: 15, fontWeight: "700", color: theme.colors.brandDark },
    badge: { backgroundColor: theme.colors.brandLight, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
    badgeText: { fontSize: 11, fontWeight: "700", color: theme.colors.brandDark },
    price: { fontSize: 28, fontWeight: "800", letterSpacing: -0.6, color: theme.colors.text, marginTop: 12, marginBottom: 12 },
    period: { fontSize: 13, fontWeight: "500", color: theme.colors.secondaryText },
    expiry: { fontSize: 12, color: theme.colors.brandDark, marginBottom: 10 },
});
