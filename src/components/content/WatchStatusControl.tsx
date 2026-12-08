import type { Ref } from "react";
import { Platform, Pressable, StyleSheet, Text, View, type GestureResponderEvent } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, elevation, radius, spacing, typography } from "@/constants/theme";
import type { WatchStatus } from "@/types/library";
import { CONTENT_DETAIL_STATUS_COPY, type createWatchStatusControlModel } from "@/utils/contentDetailView";
import { selectionAriaProps } from "@/utils/selectionAria";

interface WatchStatusControlProps { model: ReturnType<typeof createWatchStatusControlModel>; pending: boolean; loading?: boolean; onSelect: (status: WatchStatus, event?: GestureResponderEvent) => void; focusRef?: Ref<Text> }
export function WatchStatusControl({ model, pending, loading = false, onSelect, focusRef }: WatchStatusControlProps) {
  const disabled = pending || loading;
  return <View aria-busy={loading || undefined} style={[styles.control, disabled ? { opacity: 0.6 } : null]}>
    <Text ref={focusRef} {...(focusRef && Platform.OS === "web" ? { accessibilityRole: "header" as const, tabIndex: -1 } : {})} accessibilityLiveRegion={loading ? "polite" : undefined} style={[typography.label, styles.muted]}>{loading ? CONTENT_DETAIL_STATUS_COPY.loading : model.title}</Text>
    {model.hint ? <Text style={[typography.caption, styles.muted]}>{model.hint}</Text> : null}
    <View style={styles.row}>
      <View style={styles.track}>{model.primary.map(({ status, label, selected }) => <Pressable key={status} accessibilityRole="button" {...(!loading ? selectionAriaProps("button", selected, Platform.OS) : {})} aria-disabled={disabled} disabled={disabled} onPress={event => !disabled && onSelect(status, event)} style={[styles.segment, selected ? styles.selected : null]}>
        <Text style={[typography.label, { color: selected ? colors.text : colors.textMuted }]}>{label}</Text>
      </Pressable>)}</View>
      {model.secondary.map(({ status, label, selected }) => {
        const positive = status === "recommended";
        const color = selected ? positive ? colors.success : colors.danger : colors.textMuted;
        return <Pressable key={status} accessibilityRole="button" {...(!loading ? selectionAriaProps("button", selected, Platform.OS) : {})} aria-disabled={disabled} disabled={disabled} onPress={event => !disabled && onSelect(status, event)} hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }} style={[styles.toggle, selected ? { backgroundColor: positive ? colors.successSoft : colors.dangerSoft, borderColor: positive ? colors.successSoft : colors.dangerSoft } : null]}>
          <Ionicons name={positive ? "thumbs-up-outline" : "thumbs-down-outline"} size={14} color={color} />
          <Text style={[typography.label, { color }]}>{label}</Text>
        </Pressable>;
      })}
    </View>
  </View>;
}
const styles = StyleSheet.create({
  control: { gap: spacing.sm }, muted: { color: colors.textMuted },
  row: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: spacing.sm },
  track: { flexGrow: 1, minWidth: 260, flexDirection: "row", backgroundColor: colors.surfaceMuted, borderRadius: radius.pill, padding: 4, height: 44 },
  segment: { flex: 1, justifyContent: "center", alignItems: "center", borderRadius: radius.pill },
  selected: { backgroundColor: colors.surface, ...elevation.card },
  toggle: { height: 32, flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: spacing.md, borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }
});
