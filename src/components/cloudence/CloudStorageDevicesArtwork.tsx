import { StyleSheet, useWindowDimensions, View } from "react-native";
import { theme } from "../../constants/theme";
import {
  LaptopDashboardPreview,
  PhoneDashboardPreview,
} from "./DashboardDevicePreviews";
import TabletFilesPreview from "./TabletFilesPreview";

type Props = {
  compact?: boolean;
};

export default function CloudStorageDevicesArtwork({
  compact = false,
}: Props) {
  const { width: screenWidth } = useWindowDimensions();
  const width = Math.min(screenWidth, 520);
  const scale = Math.min(width / 390, compact ? 0.86 : 1.2);
  const height = Math.max(compact ? 230 : 280, 258 * scale);

  return (
    <View
      accessible
      accessibilityLabel="Cloud files available on a laptop, tablet, and phone"
      style={[styles.artwork, { width, height }]}
    >
      <View
        style={[
          styles.groundShadow,
          styles.leftShadow,
          { width: width * 0.26 },
        ]}
      />
      <View
        style={[
          styles.groundShadow,
          styles.rightShadow,
          { width: width * 0.38 },
        ]}
      />

      <View
        style={[
          styles.laptop,
          {
            top: 16 * scale,
            left: width * 0.2,
            width: width * 0.6,
          },
        ]}
      >
        <View
          style={[
            styles.laptopScreen,
            {
              height: 148 * scale,
              borderWidth: 4 * scale,
              borderRadius: 12 * scale,
            },
          ]}
        >
          <LaptopDashboardPreview />
        </View>
        <View
          style={[
            styles.laptopBase,
            {
              width: "110%",
              height: 11 * scale,
              marginLeft: "-5%",
              borderBottomLeftRadius: 8 * scale,
              borderBottomRightRadius: 8 * scale,
            },
          ]}
        />
      </View>

      <View
        style={[
          styles.phone,
          {
            top: 132 * scale,
            left: width * 0.17,
            width: 72 * scale,
            height: 126 * scale,
            borderWidth: 3 * scale,
            borderRadius: 16 * scale,
          },
        ]}
      >
        <View
          style={[
            styles.deviceScreen,
            { borderRadius: 10 * scale },
          ]}
        >
          <View
            style={[
              styles.phoneNotch,
              {
                width: 18 * scale,
                height: 4 * scale,
                borderRadius: 3 * scale,
              },
            ]}
          />
          <PhoneDashboardPreview />
        </View>
      </View>

      <View
        style={[
          styles.tablet,
          {
            top: 92 * scale,
            right: width * 0.15,
            width: 140 * scale,
            height: 164 * scale,
            borderWidth: 4 * scale,
            borderRadius: 16 * scale,
          },
        ]}
      >
        <View style={[styles.deviceScreen, { borderRadius: 11 * scale }]}>
          <TabletFilesPreview />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  artwork: {
    alignSelf: "center",
    position: "relative",
  },
  groundShadow: {
    position: "absolute",
    bottom: 17,
    height: 12,
    borderRadius: 999,
    backgroundColor: theme.colors.borderSubtle,
  },
  leftShadow: {
    left: "12%",
  },
  rightShadow: {
    right: "10%",
  },
  laptop: {
    position: "absolute",
    zIndex: 1,
  },
  laptopScreen: {
    width: "100%",
    padding: 5,
    borderColor: "#15171B",
    backgroundColor: theme.colors.surfaceSubtle,
  },
  laptopBase: {
    alignSelf: "center",
    backgroundColor: "#B7BEC8",
    borderBottomWidth: 3,
    borderBottomColor: "#8C95A2",
  },
  deviceScreen: {
    flex: 1,
    padding: 4,
    backgroundColor: theme.colors.surfaceSubtle,
  },
  phone: {
    position: "absolute",
    zIndex: 3,
    overflow: "hidden",
    padding: 3,
    borderColor: "#15171B",
    backgroundColor: "#15171B",
  },
  phoneNotch: {
    position: "absolute",
    top: 3,
    alignSelf: "center",
    zIndex: 1,
    backgroundColor: "#15171B",
  },
  tablet: {
    position: "absolute",
    zIndex: 2,
    overflow: "hidden",
    padding: 3,
    borderColor: "#15171B",
    backgroundColor: "#15171B",
  },
});
