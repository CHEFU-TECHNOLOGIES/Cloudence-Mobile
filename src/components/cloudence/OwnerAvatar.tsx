import { useState } from "react";
import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";
import { theme } from "../../constants/theme";
import type { CloudFile } from "../../types/file";

type Props = {
  owner: CloudFile["owner"];
  size: number;
};

export default function OwnerAvatar({ owner, size }: Props) {
  const avatarUrl = owner.avatar?.trim();
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const initial = owner.fullName.trim().charAt(0).toUpperCase() || "U";

  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      {avatarUrl && failedUrl !== avatarUrl ? (
        <Image
          source={{ uri: avatarUrl, cacheKey: `${owner.id}:avatar:${avatarUrl}` }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          cachePolicy="memory-disk"
          accessible={false}
          onError={() => setFailedUrl(avatarUrl)}
        />
      ) : (
        <Text style={{ fontSize: Math.max(8, size * 0.5), ...styles.initial }}>
          {initial}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    backgroundColor: theme.colors.brandLight,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  initial: {
    fontWeight: "800",
    color: theme.colors.brandDark,
  },
});
