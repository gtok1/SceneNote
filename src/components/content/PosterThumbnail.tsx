import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { AppImage } from "@/components/common/AppImage";
import { colors, radius, spacing } from "@/constants/theme";
import { getPosterSource } from "@/utils/posterSource";
import type { PosterViewerImage } from "./PosterViewer";

interface PosterThumbnailProps {
  uri: string | null;
  title: string;
  accessibilityTitle?: string;
  style: StyleProp<ViewStyle>;
  onOpen: (poster: PosterViewerImage) => void;
}

export function PosterThumbnail({ uri, title, accessibilityTitle = title, style, onOpen }: PosterThumbnailProps) {
  const imageUri = uri?.trim();
  if (!imageUri) return <View accessible={false} style={style} />;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${accessibilityTitle} 포스터 확대`}
      onPress={() => onOpen(getPosterSource(title, imageUri))}
      style={({ pressed }) => [style, styles.frame, pressed && styles.pressed]}
    >
      <AppImage source={{ uri: imageUri }} contentFit="cover" style={styles.image} />
      <View pointerEvents="none" aria-hidden style={styles.expandIcon}>
        <Ionicons name="expand-outline" size={14} color={colors.textOnDark} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: "hidden" },
  pressed: { opacity: 0.85 },
  image: { width: "100%", height: "100%" },
  expandIcon: {
    position: "absolute", right: spacing.xs, bottom: spacing.xs,
    padding: spacing.xs, borderRadius: radius.pill, backgroundColor: colors.surfaceDark
  }
});
