import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

type Props = {
  contentMaxWidth: number;
  horizontalPadding: number;
  paddingTop: number;
  children: ReactNode;
};

export default function FixedTabHeader({
  contentMaxWidth,
  horizontalPadding,
  paddingTop,
  children,
}: Props) {
  return (
    <View style={styles.container}>
      <View
        style={[
          styles.content,
          { maxWidth: contentMaxWidth, paddingHorizontal: horizontalPadding, paddingTop },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%" },
  content: { width: "100%", alignSelf: "center" },
});
