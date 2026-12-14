import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { getReadRetryCopy } from "../src/utils/readRetry";

const root = process.cwd();
const sources = ["app", "src"].flatMap(dir => (fs.readdirSync(path.join(root, dir), { recursive: true }) as string[])
  .filter(file => /\.(ts|tsx)$/.test(file) && !/\.test\.(ts|tsx)$/.test(file)).map(file => path.join(dir, file)));
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8");

test("166 T-2: both pin save modes check the account before edit-only lifetime checks", () => {
  const composer = read("src/components/pins/PinComposer.tsx");
  assert.doesNotMatch(composer, /editSaveIsCurrent/);
  const guard = composer.match(/const saveIsCurrent = \(\) => \{([\s\S]*?)\n  \};/)?.[1];
  assert.ok(guard);
  const account = guard.indexOf("pinSaveAccountCurrent(");
  const edit = guard.indexOf('mode !== "edit"');
  assert.ok(account >= 0 && account < edit);
  assert.doesNotMatch(guard.slice(0, edit), /isFocused|editMounted/);
  assert.equal(composer.match(/\bsaveIsCurrent\(\)/g)?.length, 4);
});

test("166 T-4: screens read one online source and keep the web input focus outline", () => {
  const matching = (pattern: RegExp) => sources.filter(file => pattern.test(read(file)));
  assert.deepEqual(matching(/from\s*["']expo-network["']/), ["src/lib/onlineStatus.ts"]);
  assert.deepEqual(matching(/isInternetReachable/), ["src/utils/networkStatus.ts"]);
  const progress = "src/components/content/EpisodeProgressCard.tsx";
  for (const file of ["app/search.tsx", "app/content/[id].tsx", progress,
    "src/components/content/ContentReviewEditor.tsx", "src/components/pins/PinComposer.tsx"]) {
    assert.match(read(file), /useNetworkOnline\(/, file);
  }
  assert.doesNotMatch(read(progress), /isOffline\s*\?\s*:/);
  assert.deepEqual(matching(/\bisOffline\s*=/).filter(file => file.startsWith("app/")), []);
  assert.deepEqual(matching(/outlineStyle\s*:\s*["']none["']/), ["app/_layout.tsx"]);
});

test("165 T-6: network status has one owner, detail reads recover and choice rails wait for placement", () => {
  const owner = "src/lib/onlineStatus.ts";
  for (const call of ["onlineManager.setOnline(", "onlineManager.setEventListener(", "addNetworkStateListener(", "getNetworkStateAsync("]) {
    assert.deepEqual(sources.filter(file => read(file).includes(call)), [owner], call);
  }
  assert.doesNotMatch(read("src/hooks/useNetworkOnline.ts"), /expo-network|isConnected/);
  assert.match(read("src/providers/AppProviders.tsx"), /startOnlineStatus\(/);
  assert.match(read(owner), /createNetworkStatusListener\(/);
  assert.doesNotMatch(read(owner), /isConnected/);

  const content = read("app/content/[id].tsx");
  const pausedContent = content.indexOf("isUncachedReadPaused(content)");
  assert.ok(pausedContent >= 0 && pausedContent < content.indexOf("콘텐츠를 찾을 수 없어요"));
  const person = read("app/people/[id].tsx");
  const invalidAddress = person.indexOf("if (!parsed.source");
  const pausedPerson = person.indexOf("isUncachedReadPaused(detail)");
  assert.ok(invalidAddress >= 0 && invalidAddress < pausedPerson && pausedPerson < person.lastIndexOf("인물 정보를 찾을 수 없어요"));

  const rail = read("src/components/content/EpisodeProgressCard.tsx");
  assert.match(rail, /choiceRailPlacement\(/);
  assert.match(rail, /CHOICE_RAIL_REVEAL_FALLBACK_MS/);
  assert.doesNotMatch(rail, /aria-hidden|accessibilityElementsHidden/);
  const tests = fs.readdirSync(path.join(root, "src"), { recursive: true, encoding: "utf8" })
    .filter(file => file.endsWith(".test.ts"));
  assert.deepEqual(tests.filter(file => /\b(?:isInitialPinListReadPaused|PIN_LIST_OFFLINE_MESSAGE)\b/.test(read(path.join("src", file)))), []);
});

test("164 T-8: offline reads, rail lookahead, composing feedback and poster formats use their shared contracts", () => {
  const retiredPinNames = /\b(?:PIN_LIST_OFFLINE_MESSAGE|isInitialPinListReadPaused)\b/;
  assert.deepEqual(sources.filter(file => retiredPinNames.test(read(file))), []);
  const screens = sources.filter(file => file.startsWith("app/") && file.endsWith(".tsx"));
  assert.deepEqual(screens.filter(file => read(file).includes("인터넷 연결을 확인한 뒤 다시 시도해 주세요.")), []);

  const episodes = read("app/content/[id]/episodes.tsx");
  assert.match(episodes, /isUncachedReadPaused\(seasons\)/);
  assert.match(episodes, /isUncachedReadPaused\(episodes\)/);
  const card = read("src/components/content/EpisodeProgressCard.tsx");
  assert.ok([...card.matchAll(/\bhasNextChoice=/g)].length >= 2);
  assert.match(card, /visibleChoiceOffset\(offset, viewport, end, left, width, lookahead\)/);
  assert.doesNotMatch(read("src/utils/posterFileData.ts"), /svg/i);
  assert.match(read("app/search.tsx"), /isComposingSubmitBlocked\(/);
});

test("153 T-8: read retry buttons and focus moves live in one place", () => {
  const retryLiterals = sources.flatMap(file => Array.from(read(file).matchAll(/accessibilityLabel="[^"]*다시 불러오기"/g), () => file)).sort();
  const focusCopies = sources.filter(file => file !== "src/hooks/useModalFocus.ts")
    .flatMap(file => Array.from(read(file).matchAll(/contains\(document\.activeElement\)/g), () => file)).sort();
  assert.deepEqual({ retryLiterals, focusCopies }, { retryLiterals: [], focusCopies: [] },
    `${retryLiterals.length} retry literals, ${focusCopies.length} focus copies`);
  assert.ok(read("src/hooks/useModalFocus.ts").includes("contains(document.activeElement)"));
});

test("155 T-5: library reads omit content_titles and display titles are composed only in the service", () => {
  assert.equal(read("src/services/library.ts").includes("content_titles"), false, "library.ts reads content_titles");
  const allowed = ["src/utils/seasonDisplay.ts", "src/services/library.ts"];
  assert.deepEqual(sources.filter(file => !allowed.includes(file) && /\bcreate(?:Season|Library)DisplayTitle\s*\(/.test(read(file))), []);
});

test("155 T-6: provider names come from the shared formatter", () => {
  assert.deepEqual(sources.filter(file => /["'`]TVmaze["'`]/.test(read(file))), ["src/utils/providerName.ts"]);
});

test("155 T-8: all nine search retry actions use ReadRetryButton", () => {
  const search = read("app/search.tsx");
  assert.equal(Array.from(search.matchAll(/<ReadRetryButton\b/g)).length, 9);
  assert.doesNotMatch(search, /["'>](?:다시 시도|다시 찾기|처음부터 다시 찾기|1개 다시 불러오기)["'<]/);
  assert.doesNotMatch(search, /styles\.inlineRetryButton/);
});

test("156 T-2: reaching the end delegates keyword paging and passes the last page error", () => {
  const source = read("app/search.tsx");
  const handler = source.match(/onEndReached=\{([\s\S]*?)onEndReachedThreshold/)?.[1];
  assert.ok(handler, "onEndReached handler missing");
  assert.match(handler, /shouldAutoFetchNextSearchPage\(/);
  assert.match(handler, /isFetchNextPageError:\s*search\.isFetchNextPageError\b/);
  assert.doesNotMatch(handler, /search\.hasNextPage\s*&&/);
});

test("156 T-3: limited-filter empty copy names the visible retry action", () => {
  const source = read("app/search.tsx");
  const { text } = getReadRetryCopy({ subject: "작품 정보", isFetching: false, compact: true });
  const expected = `검색어와 필터는 유지돼요. ${text}를 눌러 작품 정보를 확인해 주세요.`;
  assert.ok(source.includes(expected), expected);
  assert.ok(!source.includes("다시 시도를 눌러"));
});

test("156 T-4: each search retry button is disabled when its handler cannot run", () => {
  const buttons = read("app/search.tsx").split("<ReadRetryButton").slice(1).map(part => part.split("/>")[0]!);
  assert.equal(buttons.length, 9);
  for (const button of buttons) assert.match(button, /\bdisabled=\{/);
  for (const [subject, disabled] of [
    ['subject="다음 검색 결과"', "disabled={!online || !focused}"],
    ['"새 추천 12개"', "disabled={recommendationActionsDisabled}"],
    ['"빈 추천 자리"', "disabled={recommendationActionsDisabled}"]
  ] as const) {
    assert.ok(buttons.find(button => button.includes(subject))?.includes(disabled), subject);
  }
});

const htmlTextConsumers = [
  "supabase/functions/_shared/externalContent.ts",
  "supabase/functions/search-content/adapters/normalize.ts",
  "supabase/functions/_shared/recommendationProviders.ts",
  "supabase/functions/popular-recommendations/index.ts",
  "supabase/functions/similar-content/index.ts",
  "supabase/functions/search-person-content/index.ts",
  "supabase/functions/get-person-detail/index.ts",
  "src/utils/recommendationPresentation.ts"
];

test("157 T-12①: broad tag stripping does not remove bracketed names", () => {
  const functions = "supabase/functions";
  const edgeSources = (fs.readdirSync(functions, { recursive: true }) as string[])
    .filter(file => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
    .map(file => path.join(functions, file));
  const broadStrip = /\/<\[\^>\][*+]>\//;
  assert.deepEqual([...sources, ...edgeSources].filter(file =>
    file !== functions + "/_shared/htmlText.ts" && broadStrip.test(read(file))), []);
});

test("157 T-12②: every overview formatter imports stripHtmlTags", () => {
  for (const file of htmlTextConsumers) {
    const source = read(file);
    assert.match(source, /import\s*\{[^}]*\bstripHtmlTags\b[^}]*\}\s*from\s*["'][^"']*\/htmlText(?:\.ts)?["']/, file);
    assert.match(source, /\bstripHtmlTags\(/, file);
  }
});

test("157 T-12③: library card actions never contain another Pressable", async () => {
  const ts = await import("typescript");
  const file = "src/components/content/ContentCard.tsx";
  const tree = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  function check(node: import("typescript").Node, depth: number) {
    const tag = ts.isJsxElement(node) ? node.openingElement.tagName :
      ts.isJsxSelfClosingElement(node) ? node.tagName : undefined;
    const level = depth + Number(tag?.getText(tree) === "Pressable");
    assert.ok(level < 2, "ContentCard has nested Pressable elements");
    ts.forEachChild(node, child => check(child, level));
  }
  check(tree, 0);
});

test("157 T-12④: all episode-title displays use meaningfulEpisodeTitle", () => {
  for (const file of ["src/utils/pinLabels.ts", "src/components/pins/PinTimelineItem.tsx",
    "src/components/pins/PinShareCard.tsx", "src/components/content/EpisodeSelector.tsx"]) {
    assert.match(read(file), /\bmeaningfulEpisodeTitle\(/, file);
  }
});

test("157 T-12⑤: the episode screen uses the common registration and season selectors", () => {
  const source = read("app/content/[id]/episodes.tsx");
  assert.match(source, /\bfindEpisodeScreenLibraryItem\(/);
  assert.match(source, /\binitialEpisodeSeasonNumber\(/);
  assert.doesNotMatch(source, /library\.data\?\.find\(/);
});

test("158 T-6: fresh and saved TMDB details select the original name from the profile", () => {
  const source = read("supabase/functions/get-person-detail/index.ts");
  assert.doesNotMatch(source, /\bpickTmdbAlias\b|function\s+(?:hasJapanese|hasLatin)\s*\(/);
  assert.equal([...source.matchAll(/\bpickTmdbOriginalName\(/g)].length, 2);
  const cached = source.slice(source.indexOf('if (source === "tmdb" && cached.fromCache)'), source.indexOf("return json({ ...person"));
  assert.match(cached, /if\s*\(profile\)\s*\{[\s\S]*?original_name:\s*pickTmdbOriginalName\(person\.name,\s*profile\)/);
  assert.match(cached, /await readSavedTmdbPersonProfile\(/);
  assert.doesNotMatch(cached, /getStoredTmdbPersonProfile\(|\bfetch\(/);
});

test("158 T-9: library cards and shared library rows use the default positive watch count", () => {
  for (const file of ["src/components/content/ContentCard.tsx", "src/components/content/ContentGalleryCard.tsx",
    "src/components/library/LibraryShareScreenContent.tsx"]) {
    assert.ok(!read(file).includes("includeZero"), file);
    assert.match(read(file), /createWatchCountLabel\(item\.watch_count\)/, file);
  }
});

test("158 T-13: recent pins share the pin date and credit rows share the spoken link label", () => {
  const recent = read("src/components/pins/RecentPinCard.tsx");
  const person = read("app/people/[id].tsx");
  for (const source of [recent, person]) assert.doesNotMatch(source, /function\s+(?:formatPinDate|formatDate)\(/);
  assert.match(recent, /import\s*\{[^}]*\bformatPinRelativeDate\b[^}]*\}\s*from\s*["'][^"']*\/pinListUi["']/);
  assert.match(recent, /formatPinRelativeDate\(pin\.created_at\)/);
  assert.doesNotMatch(person, /styles\.statusBadge/);
  assert.match(person, /personCreditLinkLabel\(/);
});

test("159 T-1: input hints have enough color declarations and every color uses textSubtle", async () => {
  const ts = await import("typescript");
  const issues: string[] = [];
  for (const file of sources) {
    const source = read(file);
    if (!source.includes("placeholder")) continue;
    const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
    let hints = 0;
    let colors = 0;
    function visit(node: import("typescript").Node) {
      if (ts.isJsxAttribute(node)) {
        const name = node.name.getText(tree);
        if (name === "placeholder") hints++;
        if (name === "placeholderTextColor") {
          colors++;
          const value = node.initializer?.getText(tree) ?? "(missing value)";
          if (!/^\{\s*colors\.textSubtle\s*\}$/.test(value)) {
            const { line } = tree.getLineAndCharacterOfPosition(node.getStart(tree));
            issues.push(`${file}:${line + 1}: expected {colors.textSubtle}, found ${value}`);
          }
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(tree);
    if (hints > colors) issues.push(`${file}: ${hints} hints but only ${colors} color declarations`);
  }
  assert.deepEqual(issues, []);
});

test("159 T-7: profile and episode screens use their display-name helpers", () => {
  const profile = read("app/(tabs)/profile.tsx");
  assert.match(profile, /\bresolveProfileDisplayName\(/);
  assert.doesNotMatch(profile, /\|\|\s*fallbackDisplayName\b/);
  assert.match(read("src/components/content/EpisodeSelector.tsx"), /\bepisodeRowLinkLabel\(/);
});

test("160 T-2 detail uses the shared status slot and exposes busy state", () => {
  const detail = read("app/content/[id].tsx");
  assert.match(detail, /contentDetailStatusSlot\(/);
  assert.doesNotMatch(detail, /내 목록 등록 여부를/);
  assert.match(read("src/components/content/WatchStatusControl.tsx"), /aria-busy/);
});

test("160 T-5 only image errors switch the poster source", () => {
  const viewer = read("src/components/content/PosterViewer.tsx");
  assert.match(viewer, /posterFilePlan\(/);
  const fallbacks = viewer.split("\n").filter(line => /onFallback\s*(\?\.)?\(/.test(line));
  assert.ok(fallbacks.length);
  for (const line of fallbacks) assert.match(line, /onError/);
  assert.match(read("src/utils/posterFile.ts"), /"no-store"/);
});

test("160 T-10 server marks only individual failed resolutions", () => {
  const server = read("supabase/functions/resolve-person-names/index.ts");
  const body = server.split("async function resolvePerson(")[1]!.split("async function resolveTmdb(")[0]!;
  const [normal, failed] = body.split("} catch {");
  assert.doesNotMatch(normal!, /failed:/);
  assert.match(failed!, /return\s*\{[^}]*failed:\s*true/);
});

test("160 T-15 recovery is conditional and home starts with continue watching", () => {
  for (const [file, subjects] of [
    ["app/(tabs)/index.tsx", ["최근 핀", "이어보기"]],
    ["app/(tabs)/profile.tsx", ["감상 기록"]],
    ["app/(tabs)/people.tsx", ["좋아하는 인물"]],
    ["app/people/[id].tsx", ["감상 기록"]],
    ["app/settings/subscribed-otts.tsx", ["구독 OTT"]],
    ["app/settings/library-shares.tsx", ["공유 링크"]]
  ] as const) {
    const source = read(file);
    assert.match(source, /useReadRecoveryVisibility\(/, file);
    const lines = source.split("\n");
    for (const subject of subjects) {
      const buttons = lines.map((line, index) => ({ line, index }))
        .filter(({ line }) => line.includes(`<ReadRetryButton subject="${subject}"`));
      assert.ok(buttons.length, `${file}: ${subject}`);
      for (const { line, index } of buttons) {
        assert.match(lines.slice(0, index + 1).findLast(text => text.includes("<View")) ?? "", /visible\s*\?/);
        assert.match(line, /\.keep\(\)/);
      }
    }
  }
  for (const [file, subject] of [["app/content/[id].tsx", "작품 정보"], ["app/people/[id].tsx", "인물 정보"]]) {
    const line = read(file!).split("\n").find(text => text.includes(`subject="${subject}"`));
    assert.ok(line);
    assert.doesNotMatch(line, /\.keep\(\)/);
  }
  const home = read("app/(tabs)/index.tsx");
  const first = home.indexOf('title="이어보기"');
  assert.ok(first >= 0 && first < home.indexOf('title="최근 핀"'));
});

test("160 T-21 only the poster hook owns browser history", () => {
  const hook = "src/hooks/usePosterViewer.ts";
  assert.deepEqual(sources.filter(file => /\bpushState\(/.test(read(file))), [hook]);
  assert.doesNotMatch(read("src/components/content/PosterViewer.tsx"), /popstate/);
  assert.match(read(hook), /history\.back\(\)/);
});

test("161 T-3 detail wires the reserved lines, held sections and parsed stored crew", () => {
  const detail = read("app/content/[id].tsx");
  for (const text of ["contentDetailHeroLines(", "contentDetailSectionsHeld(", "dbContent?.crew"]) {
    assert.ok(detail.includes(text), text);
  }
  const hero = read("src/components/content/ContentDetailHero.tsx");
  for (const text of ["genresPlaceholder", "crewPlaceholder", "GenreBadgeListPlaceholder"]) {
    assert.ok(hero.includes(text), text);
  }
  const placeholder = read("src/components/GenreBadge.tsx").split("export function GenreBadgeListPlaceholder(")[1]?.split("const styles")[0];
  assert.match(placeholder ?? "", /aria-hidden/);
  assert.match(placeholder ?? "", /accessibilityElementsHidden/);
  assert.match(placeholder ?? "", /importantForAccessibility="no-hide-descendants"/);
  const library = read("src/services/library.ts").split("export async function getContentById(")[1]?.split("export async function")[0];
  assert.match(library ?? "", /crew:\s*parseStoredCrew\(/);
  const content = read("src/types/content.ts").split("export interface Content {")[1]?.split("}")[0];
  assert.match(content ?? "", /crew\?: CrewMember\[\]/);
});

test("163 T-6 fixes crew line sizing, scroll anchor selection, and library row identification", () => {
  const hero = read("src/components/content/ContentDetailHero.tsx");
  assert.match(hero, /<Text accessibilityLabel=\{crewAccessibilityLabel\} numberOfLines=\{1\}/);
  assert.doesNotMatch(hero, /<Text accessibilityLabel=\{crewAccessibilityLabel\} numberOfLines=\{2\}/);
  assert.match(hero, /height: typography\.label\.lineHeight \* fontScale/);
  const hook = read("src/hooks/usePinListReturn.ts").split("onScroll: () => {")[1]?.split("\n    }")[0];
  assert.match(hook ?? "", /pinListScrollAnchorId\(/);
  for (const file of ["ContentCard", "ContentGalleryCard"]) {
    assert.ok(read(`src/components/content/${file}.tsx`).includes('testID={`library-card-${item.library_item_id}`}'));
  }
  const journey = read("scripts/qa/libraryRecentWatched.cjs");
  assert.match(journey, /library-card-/);
  assert.doesNotMatch(journey, /rawDisplayTitle\(r\)/);
});

test("162 T-8 routes detail holds, progress, share names and screen copy through shared contracts", () => {
  const detail = read("app/content/[id].tsx");
  for (const token of ["contentDetailWatchActionPending(", "useHoldDeadline(", "CONTENT_DETAIL_WATCH_HOLD_MS", "released:"]) assert.ok(detail.includes(token), token);
  const hero = detail.split("contentDetailHeroLines({")[1]?.split("});")[0];
  assert.ok(hero);
  assert.doesNotMatch(hero, /isExternal/);
  assert.doesNotMatch(detail.split("\n").find(line => line.includes("const watchAction =")) ?? "", /isRefreshing/);
  assert.match(detail.split("\n").find(line => line.includes('subject="작품 정보"')) ?? "", /sectionsHeld/);
  const hold = read("src/hooks/useHoldDeadline.ts");
  assert.match(hold, /setTimeout\(/);
  assert.match(hold, /clearTimeout\(/);
  const progress = read("src/components/content/EpisodeProgressCard.tsx");
  assert.match(progress, /episodeProgressSaveState\(/);
  assert.doesNotMatch(progress, /const unchanged/);
  const shares = read("app/settings/library-shares.tsx");
  assert.match(shares, /libraryShareActionLabel\(copy\.resend/);
  assert.match(shares, /libraryShareActionLabel\(copy\.stop/);
  assert.match(shares, /libraryShareStopConfirm\(title, createdAt\)/);
  assert.doesNotMatch(shares, /\$\{copy\.stop\}, \$\{share\.title\}/);
  assert.match(shares, /details:\s*\{[^}]*flexGrow:\s*1/);
  const library = read("app/(tabs)/library.tsx");
  assert.match(library, /librarySearchPlaceholder\(/);
  assert.doesNotMatch(library, /출연자 검색/);
  const episodes = read("app/content/[id]/episodes.tsx");
  assert.match(episodes, /episodeScreenHeading\(/);
  assert.doesNotMatch(episodes, /"시즌 선택"/);
});
