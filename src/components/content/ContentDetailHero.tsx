import type { ReactNode } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { PosterThumbnail } from "./PosterThumbnail";
import type { PosterViewerImage } from "./PosterViewer";
import { GenreBadgeList, GenreBadgeListPlaceholder } from "@/components/GenreBadge";
import { colors, elevation, radius, spacing, typography } from "@/constants/theme";

interface ContentDetailHeroProps {
  title: string; originalTitle: string | null; posterUrl: string | null;
  metaItems: string[]; genres: string[]; warning: string | null;
  poster: { width: number; height: number }; children?: ReactNode;
  genresPlaceholder?: boolean; crewPlaceholder?: boolean;
  crewLine?: string | null; crewAccessibilityLabel?: string;
  onOpenPoster: (poster: PosterViewerImage) => void;
}
export function ContentDetailHero({ title, originalTitle, posterUrl, metaItems, genres, warning, poster, children, genresPlaceholder, crewPlaceholder, crewLine, crewAccessibilityLabel, onOpenPoster }: ContentDetailHeroProps) {
  const { fontScale } = useWindowDimensions();
  const wide = poster.width >= 160;
  const crew = crewLine
    ? <Text accessibilityLabel={crewAccessibilityLabel} numberOfLines={1} style={[typography.label, styles.muted]}>{crewLine}</Text>
    : crewPlaceholder
      ? <View testID="detail-crew-placeholder" style={[styles.crewPlaceholder, { height: typography.label.lineHeight * fontScale }]}
          aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
      : null;
  return <View style={styles.card}>
    <View style={styles.header}>
      <View style={styles.row}>
        <PosterThumbnail uri={posterUrl} title={title} onOpen={onOpenPoster} style={[styles.poster, poster]} />
        <View style={styles.copy}>
          <Text style={[wide ? typography.display : typography.title, styles.text]}>{title}</Text>
          {originalTitle && originalTitle !== title ? <Text numberOfLines={2} style={[typography.body, styles.muted]}>{originalTitle}</Text> : null}
          {metaItems.length ? <View style={styles.meta}>
            <Text style={styles.badge}>{metaItems[0]}</Text>
            {metaItems.length > 1 ? <Text style={[typography.caption, styles.muted]}>{metaItems.slice(1).join(" · ")}</Text> : null}
          </View> : null}
          {genresPlaceholder ? <GenreBadgeListPlaceholder /> : genres.length ? <GenreBadgeList genres={genres} maxVisible={genres.length} /> : null}
          {wide ? crew : null}
          {warning ? <Text style={[typography.caption, { color: colors.warning }]}>{warning}</Text> : null}
          {wide ? children : null}
        </View>
      </View>
      {!wide ? crew : null}
    </View>
    {!wide ? children : null}
  </View>;
}
const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, padding: spacing.lg, gap: spacing.md, ...elevation.card },
  header: { gap: spacing.sm, minWidth: 0 },
  row: { flexDirection: "row", gap: spacing.lg },
  poster: { backgroundColor: colors.surfaceMuted, borderRadius: radius.md },
  copy: { flex: 1, minWidth: 0, gap: spacing.xs },
  meta: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: spacing.xs },
  badge: { ...typography.micro, backgroundColor: colors.primarySoft, color: colors.primary, borderRadius: radius.pill, paddingHorizontal: 8 },
  crewPlaceholder: { width: "60%", borderRadius: radius.sm, backgroundColor: colors.surfaceMuted },
  text: { color: colors.text }, muted: { color: colors.textMuted }
});
