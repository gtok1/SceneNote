import { useEffect, useRef, useState, type ReactNode } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { colors, radius, spacing, typography } from "@/constants/theme";
import { getExternalContentDetail } from "@/services/contentSearch";
import type { SearchResult } from "@/types/content";
import { parseProviderContentReference, providerContentLookupResult } from "@/utils/providerContentLookup";
import { selectionAriaProps } from "@/utils/selectionAria";

interface ProviderContentLookupProps {
  enabled: boolean;
  renderResult: (result: SearchResult) => ReactNode;
}

/** Explicit provider lookup supplements title search; it never invents work metadata. */
export function ProviderContentLookup({ enabled, renderResult }: ProviderContentLookupProps) {
  const [expanded, setExpanded] = useState(false);
  const [address, setAddress] = useState("");
  const [result, setResult] = useState<SearchResult | null>(null);
  const [seasons, setSeasons] = useState<number[]>([]);
  const [season, setSeason] = useState<number | undefined>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const generation = useRef(0);
  const inFlight = useRef(false);
  const failedIdentity = useRef<string | null>(null);
  const input = useRef<TextInput>(null);

  useEffect(() => () => { generation.current++; }, []);
  useEffect(() => {
    if (enabled) return;
    generation.current++;
    inFlight.current = false;
    setPending(false);
  }, [enabled]);

  const changeAddress = (value: string) => {
    generation.current++;
    inFlight.current = false;
    setPending(false);
    setAddress(value);
    setError(null);
    setResult(null);
    setSeasons([]);
    setSeason(undefined);
  };
  const lookup = async () => {
    if (!enabled || inFlight.current) return;
    const reference = parseProviderContentReference(address);
    if (!reference) {
      setResult(null);
      setError("AniList 애니, TMDB TV·영화 또는 TVmaze 작품의 https 주소를 입력해 주세요.");
      input.current?.focus();
      return;
    }
    const identity = JSON.stringify(reference);
    const request = ++generation.current;
    inFlight.current = true;
    setPending(true);
    setError(null);
    setResult(null);
    try {
      const detail = await getExternalContentDetail({
        ...reference,
        ...(failedIdentity.current === identity ? { forceRefresh: true } : {})
      });
      if (request !== generation.current) return;
      const verified = providerContentLookupResult(reference, detail);
      if (!verified) throw new Error("PROVIDER_IDENTITY_UNVERIFIED");
      const choices = [...new Set((Array.isArray(detail.seasons) ? detail.seasons : [])
        .map(item => item?.season_number)
        .filter(value => Number.isInteger(value) && value > 0 && value <= 999))].sort((a, b) => a - b);
      setSeasons(verified.has_seasons ? choices : []);
      setSeason(verified.has_seasons && choices.length === 1 ? choices[0] : undefined);
      setResult(verified);
      failedIdentity.current = null;
    } catch {
      if (request !== generation.current) return;
      failedIdentity.current = identity;
      setError("작품 정보를 확인하지 못했어요. 주소를 확인하고 다시 시도해 주세요. 제공처에 없는 작품은 이 방법으로 등록할 수 없어요.");
    } finally {
      if (request === generation.current) {
        inFlight.current = false;
        setPending(false);
      }
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.hint}>찾는 작품이 없거나 다른 결과만 나오나요? 원제나 작품 주소로 확인해 보세요.</Text>
      <Pressable accessibilityRole="button" aria-expanded={expanded}
        onPress={() => setExpanded(value => !value)} style={styles.toggle}>
        <Text style={styles.buttonText}>{expanded ? "작품 주소 입력 닫기" : "작품 주소로 찾기"}</Text>
      </Pressable>
      {expanded ? <View style={styles.form}>
        <Text style={styles.hint}>AniList 애니 · TMDB TV/영화 · TVmaze의 작품 주소를 붙여 넣으세요. 제목·연도·시즌을 확인한 뒤 등록할 수 있어요. 검색 필터는 이 확인 결과에 적용하지 않아요.</Text>
        <TextInput ref={input} accessibilityLabel="작품 주소" autoCapitalize="none" autoCorrect={false}
          editable={enabled} inputMode="url" keyboardType="url" maxLength={2048}
          onChangeText={changeAddress} onSubmitEditing={() => void lookup()} returnKeyType="search"
          placeholder="https://anilist.co/anime/…" placeholderTextColor={colors.textSubtle}
          style={styles.input} value={address} />
        <Pressable accessibilityRole="button" aria-busy={pending} disabled={!enabled || pending}
          onPress={() => void lookup()} style={[styles.lookup, (!enabled || pending) && styles.disabled]}>
          <Text style={styles.buttonText}>{pending ? "작품 확인 중" : error ? "주소 다시 확인" : "주소 확인"}</Text>
        </Pressable>
        {!enabled ? <Text style={styles.hint}>연결과 로그인을 확인한 뒤 다시 시도해 주세요.</Text> : null}
        {error ? <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text> : null}
        {result ? <View style={styles.form}>
          <Text accessibilityRole="header" style={styles.heading}>주소에서 확인한 작품</Text>
          {seasons.length ? <View>
            <Text style={styles.hint}>등록할 범위</Text>
            <ScrollView horizontal keyboardShouldPersistTaps="handled">
              <View role="radiogroup" accessibilityLabel="등록할 시즌" style={styles.seasons}>
                {[undefined, ...seasons].map(number => <Pressable key={number ?? "whole"} accessibilityRole="radio"
                  {...selectionAriaProps("radio", season === number, Platform.OS)}
                  onPress={() => setSeason(number)} style={[styles.season, season === number && styles.selected]}>
                  <Text style={styles.buttonText}>{number === undefined ? "작품 전체" : `시즌 ${number}`}</Text>
                </Pressable>)}
              </View>
            </ScrollView>
          </View> : null}
          {renderResult({ ...result, ...(season === undefined ? {} : { season_number: season }) })}
        </View> : null}
      </View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs, paddingVertical: spacing.sm },
  form: { gap: spacing.sm },
  hint: { ...typography.caption, color: colors.textMuted },
  heading: { ...typography.headline, color: colors.text },
  toggle: { alignSelf: "flex-start", minHeight: 44, justifyContent: "center", paddingHorizontal: spacing.sm },
  lookup: { alignSelf: "flex-start", minHeight: 44, justifyContent: "center", paddingHorizontal: spacing.lg, borderRadius: radius.md, backgroundColor: colors.primarySoft },
  buttonText: { ...typography.label, color: colors.primary },
  input: { ...typography.body, color: colors.text, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, minHeight: 44, paddingHorizontal: spacing.md },
  error: { ...typography.caption, color: colors.danger },
  seasons: { flexDirection: "row", gap: spacing.xs },
  season: { minHeight: 44, justifyContent: "center", paddingHorizontal: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
  selected: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  disabled: { opacity: 0.5 }
});
