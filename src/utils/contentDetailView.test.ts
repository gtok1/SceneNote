import * as choiceContract from "./contentDetailView";
import { it } from "node:test";
import assert from "node:assert/strict";
import { EPISODE_PROGRESS_COMPLETED_COPY, MANUAL_PROGRESS_COPY, manualProgressSavedToast, isEpisodeProgressCompletedMode, getContentDetailLayout, createContentDetailMetaItems, pinListLabel, createWatchStatusControlModel, contentDetailSections, CONTENT_DETAIL_SIDE_WIDTH, PRIMARY_WATCH_STATUSES, SECONDARY_WATCH_STATUSES } from "./contentDetailView";

const mobile = { gutter: 16, contentWidth: 343, gap: 12, columns: 1, mainWidth: 343, sideWidth: 343, poster: { width: 96, height: 144 } };
it("L-1: layout at 375", () => assert.deepEqual(getContentDetailLayout(375), mobile));
it("L-2: layout at 599", () => assert.deepEqual(getContentDetailLayout(599), { ...mobile, contentWidth: 567, mainWidth: 567, sideWidth: 567 }));
it("L-3: layout at 600", () => assert.deepEqual(getContentDetailLayout(600), { gutter: 24, contentWidth: 552, gap: 16, columns: 1, mainWidth: 552, sideWidth: 552, poster: { width: 160, height: 240 } }));
it("L-4: layout at 960", () => assert.deepEqual(getContentDetailLayout(960), { gutter: 24, contentWidth: 912, gap: 16, columns: 2, mainWidth: 536, sideWidth: 360, poster: { width: 160, height: 240 } }));
it("L-5: capped layout at 1440 and 2000", () => { for (const width of [1440, 2000]) assert.deepEqual(getContentDetailLayout(width), { gutter: 24, contentWidth: 1152, gap: 16, columns: 2, mainWidth: 776, sideWidth: 360, poster: { width: 160, height: 240 } }); });
it("L-6: invalid widths use mobile fallback", () => { for (const width of [NaN, 0, -1]) assert.deepEqual(getContentDetailLayout(width), mobile); });
it("M-1: Korean anime metadata", () => assert.deepEqual(createContentDetailMetaItems({ contentType: "anime", airDateLabel: "2026.07", episodeLabel: "26화" }), ["애니", "2026.07", "26화"]));
it("M-2: omit missing metadata", () => {
  assert.deepEqual(createContentDetailMetaItems({ contentType: "movie", airDateLabel: null, episodeLabel: null }), ["영화"]);
  assert.deepEqual(createContentDetailMetaItems({ contentType: "kdrama", airDateLabel: "", episodeLabel: "16화" }), ["한국 드라마", "16화"]);
  assert.deepEqual(createContentDetailMetaItems({ contentType: "other", airDateLabel: "2020", episodeLabel: null }), ["기타", "2020"]);
});
it("P-1: pin counts", () => assert.deepEqual([undefined, null, 0, 3, 1234].map(pinListLabel), ["핀 목록", "핀 목록", "핀 목록", "핀 목록 3", "핀 목록 1,234"]));
const primary = [{ status: "wishlist", label: "보고 싶음", selected: false }, { status: "watching", label: "보는 중", selected: false }, { status: "dropped", label: "보류", selected: false }, { status: "completed", label: "완료", selected: false }];
it("S-1: registered status model", () => assert.deepEqual(createWatchStatusControlModel(["completed", "recommended"], true), { title: "내 상태", hint: null, primary: primary.map(option => ({ ...option, selected: option.status === "completed" })), secondary: [{ status: "recommended", label: "추천", selected: true }, { status: "not_recommended", label: "비추천", selected: false }] }));
it("S-2: unregistered status model", () => assert.deepEqual(createWatchStatusControlModel([], false), { title: "내 목록에 추가", hint: "상태를 고르면 내 목록에 추가돼요.", primary, secondary: [] }));
const input = { columns: 2 as const, inLibrary: true, isSeries: true, hasCast: true, peopleEnabled: true };
it("C-1: registered series two columns", () => assert.deepEqual(contentDetailSections(input), { main: ["progress", "overview", "review", "cast"], side: ["providers", "watchCount", "danger"] }));
it("C-2: registered series one column", () => assert.deepEqual(contentDetailSections({ ...input, columns: 1 }), { main: ["progress", "watchCount", "providers", "overview", "review", "cast", "danger"], side: [] }));
it("C-3: movie without cast", () => assert.deepEqual(contentDetailSections({ ...input, isSeries: false, hasCast: false }), { main: ["overview", "review"], side: ["providers", "watchCount", "danger"] }));
it("C-4: unregistered sections at both widths", () => {
  assert.deepEqual(contentDetailSections({ ...input, inLibrary: false }), { main: ["overview", "cast"], side: ["providers"] });
  assert.deepEqual(contentDetailSections({ ...input, inLibrary: false, columns: 1 }), { main: ["providers", "overview", "cast"], side: [] });
});
it("C-5: disabled people features", () => assert.deepEqual(contentDetailSections({ ...input, peopleEnabled: false }), { main: ["progress", "overview", "review"], side: ["providers", "watchCount", "danger"] }));
it("K-1: layout and status constants", () => {
  assert.equal(CONTENT_DETAIL_SIDE_WIDTH, 360);
  assert.deepEqual(PRIMARY_WATCH_STATUSES, ["wishlist", "watching", "dropped", "completed"]);
  assert.deepEqual(SECONDARY_WATCH_STATUSES, ["recommended", "not_recommended"]);
});

it("C-1 exposes the exact completed and manual progress copy", () => {
  assert.deepEqual(EPISODE_PROGRESS_COMPLETED_COPY, {
    modeLabel:"완료로 표시됨", summary:"모든 화 시청 완료",
    hint:"완료 상태라 모든 화를 본 것으로 계산해요. 다시 보고 있다면 상태를 '보는 중'으로 바꾸면 진행 위치를 고칠 수 있어요."
  });
  assert.deepEqual(MANUAL_PROGRESS_COPY, {
    undo:"되돌리기", saveFailed:"시청 진행을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.",
    completedNotice:"완료 상태라 모든 화를 본 것으로 표시돼요. 상태를 '보는 중'으로 바꾸면 진행 위치를 정할 수 있어요.",
    resetTitle:"시청 진행 되돌리기", resetMessage:"직접 설정한 진행 위치를 지우고 에피소드 체크 기준으로 되돌릴까요?",
    resetConfirm:"되돌리기", reviewSaveFailed:"감상 기록을 저장하지 못했어요. 잠시 후 다시 시도해 주세요."
  });
});
it("C-2 formats saved progress toasts with integer episode numbers", () => {
  assert.equal(manualProgressSavedToast(3),"3화까지 봤음으로 표시했어요.");
  assert.equal(manualProgressSavedToast(0),"0화까지 봤음으로 표시했어요.");
  assert.equal(manualProgressSavedToast(2.7),"2화까지 봤음으로 표시했어요.");
});
it("C-3 enables completed mode only with a positive known total", () => {
  assert.equal(isEpisodeProgressCompletedMode({statuses:["completed"],totalEpisodes:10}),true);
  assert.equal(isEpisodeProgressCompletedMode({statuses:["completed"],totalEpisodes:null}),false);
  assert.equal(isEpisodeProgressCompletedMode({statuses:["completed"],totalEpisodes:0}),false);
  assert.equal(isEpisodeProgressCompletedMode({statuses:["watching"],totalEpisodes:10}),false);
  assert.equal(isEpisodeProgressCompletedMode({statuses:["completed","recommended"],totalEpisodes:1}),true);
});

it("episode choices use only explicit published rows, including gaps", async () => {
  const { episodeChoiceNumbers } = await import("./contentDetailView");
  assert.deepEqual(episodeChoiceNumbers([{ episode_number: 3 }, { episode_number: 1 }, { episode_number: 3 }]), [1, 3]);
  assert.deepEqual(episodeChoiceNumbers([]), []);
  assert.deepEqual(episodeChoiceNumbers([{ episode_number: 0 }, { episode_number: -1 }, { episode_number: Number.NaN }]), []);
});
it("episode choices use the actual single season of a standalone AniList sequel", async () => {
  const { episodeChoiceSeasonNumber } = await import("./contentDetailView");
  assert.equal(episodeChoiceSeasonNumber(null, 3, [{ season_number: 1 }]), 1);
  assert.equal(episodeChoiceSeasonNumber(2, 3, [{ season_number: 1 }, { season_number: 2 }]), 2);
  assert.equal(episodeChoiceSeasonNumber(null, 3, [{ season_number: 1 }, { season_number: 3 }]), 3);
});

it("EC-1 shows every numbered choice when API total is 26 or one", () => {
  assert.deepEqual(choiceContract.resolveEpisodeChoiceMode({ seasonEpisodeCount: null, totalEpisodes: 26, releasedEpisodes: [] }), { kind: "count", numbers: Array.from({ length: 26 }, (_, i) => i + 1) });
  assert.deepEqual(choiceContract.resolveEpisodeChoiceMode({ seasonEpisodeCount: null, totalEpisodes: 1, releasedEpisodes: [] }), { kind: "count", numbers: [1] });
});
it("EC-2 prefers selected season count over total and released rows", () => {
  assert.deepEqual(choiceContract.resolveEpisodeChoiceMode({ seasonEpisodeCount: 12, totalEpisodes: 24, releasedEpisodes: [{ episode_number: 1 }] }), { kind: "count", numbers: Array.from({ length: 12 }, (_, i) => i + 1) });
});
it("EC-3 uses sorted distinct released numbers without filling gaps", () => {
  for (const releasedEpisodes of [[3, 1, 3], [1, 3]]) assert.deepEqual(choiceContract.resolveEpisodeChoiceMode({ seasonEpisodeCount: null, totalEpisodes: null, releasedEpisodes: releasedEpisodes.map(episode_number => ({ episode_number })) }), { kind: "released", numbers: [1, 3] });
});
it("EC-4 uses manual input when neither count nor list exists", () => {
  assert.deepEqual(choiceContract.resolveEpisodeChoiceMode({ seasonEpisodeCount: null, totalEpisodes: null, releasedEpisodes: [] }), { kind: "manual" });
});
it("EC-5 falls back to released rows or manual above the 200 choice limit", () => {
  assert.deepEqual(choiceContract.resolveEpisodeChoiceMode({ seasonEpisodeCount: null, totalEpisodes: 1100, releasedEpisodes: [{ episode_number: 1 }, { episode_number: 2 }] }), { kind: "released", numbers: [1, 2] });
  assert.deepEqual(choiceContract.resolveEpisodeChoiceMode({ seasonEpisodeCount: null, totalEpisodes: 1100, releasedEpisodes: [] }), { kind: "manual" });
});
it("EC-6 rejects zero, negative and fractional episode counts", () => {
  for (const totalEpisodes of [0, -3, 2.5]) assert.deepEqual(choiceContract.resolveEpisodeChoiceMode({ seasonEpisodeCount: null, totalEpisodes, releasedEpisodes: [] }), { kind: "manual" });
});
it("EI-1 hides list status in count mode even while fetching or failed", () => {
  assert.equal(choiceContract.episodeChoiceInfoText({ mode: { kind: "count", numbers: [1] }, totalEpisodes: 26, isFetching: true, isError: true }), null);
});
it("EI-2 describes released rows and unknown total separately", () => {
  assert.equal(choiceContract.episodeChoiceInfoText({ mode: { kind: "released", numbers: [1, 2, 3] }, totalEpisodes: null, isFetching: false, isError: false }), "공개된 회차 3개 · 최근 3화 · 총 화수 미정");
  assert.equal(choiceContract.episodeChoiceInfoText({ mode: { kind: "released", numbers: [1, 2] }, totalEpisodes: 1100, isFetching: false, isError: false }), "공개된 회차 2개 · 최근 2화");
});
it("EI-3 explains manual input when no API count is available", () => {
  assert.equal(choiceContract.episodeChoiceInfoText({ mode: { kind: "manual" }, totalEpisodes: null, isFetching: false, isError: false }), choiceContract.EPISODE_CHOICE_MANUAL_COPY);
  assert.equal(choiceContract.EPISODE_CHOICE_MANUAL_COPY, "아직 화수 정보가 없어요. 본 회차를 직접 입력해 주세요.");
});
it("EI-4 shows error before loading in manual mode", () => {
  assert.equal(choiceContract.episodeChoiceInfoText({ mode: { kind: "manual" }, totalEpisodes: null, isFetching: false, isError: true }), "공개 회차를 불러오지 못했어요.");
  assert.equal(choiceContract.episodeChoiceInfoText({ mode: { kind: "manual" }, totalEpisodes: null, isFetching: true, isError: false }), "공개된 회차를 확인하고 있어요.");
});


const progressSeasons = [{ season_number: 1, episode_count: 10 }, { season_number: 2, episode_count: 10 }];
const seasonProgressItem = {
  source_api: "tmdb" as const, season_number: 2 as number | null,
  season_episode_counts: progressSeasons,
  manual_watched_season_number: null as number | null,
  manual_watched_episode_number: null as number | null,
  progress_source: "episode_progress" as const,
  effective_watched_through: 3,
  episode_count: 10
};

it("season progress draft keeps episode three in season two without an absolute offset", () => {
  const before = structuredClone(seasonProgressItem);
  const draft = choiceContract.createEpisodeProgressDraft(seasonProgressItem);
  assert.deepEqual(draft, { seasonNumber: 2, episodeNumber: 3 });
  assert.equal(choiceContract.progressDraftWatchedThrough(seasonProgressItem, draft), 3);
  assert.deepEqual(seasonProgressItem, before);
});

it("a whole-work draft converts absolute episode thirteen back to season two episode three", () => {
  const item = { ...seasonProgressItem, season_number: null, effective_watched_through: 13, episode_count: 20 };
  const draft = choiceContract.createEpisodeProgressDraft(item);
  assert.deepEqual(draft, { seasonNumber: 2, episodeNumber: 3 });
  assert.equal(choiceContract.progressDraftWatchedThrough(item, draft), 13);
});

it("season manual drafts retain the actual season for saving with a hidden season picker", () => {
  const item = { ...seasonProgressItem, progress_source: "manual" as const, manual_watched_season_number: 2, manual_watched_episode_number: 3 };
  assert.deepEqual(choiceContract.createEpisodeProgressDraft(item), { seasonNumber: 2, episodeNumber: 3 });
  const sequel = { ...item, source_api: "anilist" as const, season_number: 3, manual_watched_season_number: 1, season_episode_counts: [{ season_number: 1, episode_count: 12 }] };
  assert.deepEqual(choiceContract.createEpisodeProgressDraft(sequel), { seasonNumber: 1, episodeNumber: 3 });
  assert.equal(choiceContract.progressDraftWatchedThrough(sequel, { seasonNumber: 1, episodeNumber: 3 }), 3);
});

it("an unset season draft selects its own season and does not borrow previous season progress", () => {
  assert.deepEqual(choiceContract.createEpisodeProgressDraft({ ...seasonProgressItem, progress_source: "none", effective_watched_through: 0 }), { seasonNumber: 2, episodeNumber: 0 });
});

it("progress denominator preserves the library scope including an unknown season total", () => {
  assert.equal(choiceContract.progressEpisodeCount({ episode_count: 10 }, 20), 10);
  assert.equal(choiceContract.progressEpisodeCount({ episode_count: 20 }, 24), 20);
  assert.equal(choiceContract.progressEpisodeCount({ episode_count: null }, 20), null);
  assert.equal(choiceContract.progressEpisodeCount(undefined, 20), 20);
});

it("completion suggestions use local season progress and cumulative whole-work progress", async () => {
  const { getProgressStatusSuggestion } = await import("./progressStatusSuggestion");
  const suggest = (item: typeof seasonProgressItem, episodeNumber: number) => getProgressStatusSuggestion({
    statuses: ["watching"],
    absoluteWatchedThrough: choiceContract.progressDraftWatchedThrough(item, { seasonNumber: 2, episodeNumber }),
    totalEpisodes: choiceContract.progressEpisodeCount(item, 20)
  });
  assert.equal(suggest(seasonProgressItem, 3), null);
  assert.equal(suggest(seasonProgressItem, 10), "mark_completed");
  assert.equal(suggest({ ...seasonProgressItem, season_number: null, episode_count: 20 }, 3), null);
  assert.equal(suggest({ ...seasonProgressItem, season_number: null, episode_count: 20 }, 10), "mark_completed");
});

it("71 T-1: known season and total counts do not need a released-episode lookup", () => {
  assert.equal(choiceContract.needsReleasedEpisodeLookup({ seasonEpisodeCount: 12, totalEpisodes: 12 }), false);
});

it("71 T-2: unknown season and total counts need a released-episode lookup", () => {
  for (const seasonEpisodeCount of [null, undefined]) {
    assert.equal(choiceContract.needsReleasedEpisodeLookup({ seasonEpisodeCount, totalEpisodes: null }), true);
  }
});

it("71 T-3: counts above the choice limit still need released episodes", () => {
  for (const input of [{ seasonEpisodeCount: null, totalEpisodes: 1100 }, { seasonEpisodeCount: 201, totalEpisodes: null }]) {
    assert.equal(choiceContract.needsReleasedEpisodeLookup(input), true);
  }
});

it("71 T-4: zero, fractional and negative counts need released episodes", () => {
  for (const seasonEpisodeCount of [0, 1.5, -1]) {
    assert.equal(choiceContract.needsReleasedEpisodeLookup({ seasonEpisodeCount, totalEpisodes: null }), true);
  }
});

it("71 T-5: the nullish fallback and the one-to-two-hundred boundaries avoid lookup", () => {
  for (const input of [{ seasonEpisodeCount: null, totalEpisodes: 24 }, { seasonEpisodeCount: 200, totalEpisodes: null }, { seasonEpisodeCount: 1, totalEpisodes: null }]) {
    assert.equal(choiceContract.needsReleasedEpisodeLookup(input), false);
  }
});

it("71 T-6: the lookup predicate and count choice mode always use the same eligibility", () => {
  const cases = [
    { seasonEpisodeCount: 12, totalEpisodes: 12 },
    { seasonEpisodeCount: null, totalEpisodes: null },
    { seasonEpisodeCount: undefined, totalEpisodes: null },
    { seasonEpisodeCount: null, totalEpisodes: 1100 },
    { seasonEpisodeCount: 201, totalEpisodes: null },
    { seasonEpisodeCount: 0, totalEpisodes: null },
    { seasonEpisodeCount: 1.5, totalEpisodes: null },
    { seasonEpisodeCount: -1, totalEpisodes: null },
    { seasonEpisodeCount: null, totalEpisodes: 24 },
    { seasonEpisodeCount: 200, totalEpisodes: null },
    { seasonEpisodeCount: 1, totalEpisodes: null }
  ];
  for (const input of cases) {
    assert.equal(
      choiceContract.resolveEpisodeChoiceMode({ ...input, releasedEpisodes: [] }).kind === "count",
      choiceContract.needsReleasedEpisodeLookup(input) === false
    );
  }
});

it("71 T-7: unknown-total released copy uses user-facing wording", () => {
  assert.equal(choiceContract.episodeChoiceInfoText({ mode: { kind: "released", numbers: [1, 2, 3] }, totalEpisodes: null, isFetching: false, isError: false }), "공개된 회차 3개 · 최근 3화 · 총 화수 미정");
});

it("71 T-8: released copy with a known large total omits the unknown-total hint", () => {
  assert.equal(choiceContract.episodeChoiceInfoText({ mode: { kind: "released", numbers: [1, 2] }, totalEpisodes: 1100, isFetching: false, isError: false }), "공개된 회차 2개 · 최근 2화");
});

it("71 T-9: manual-entry copy explains the missing count without developer terminology", () => {
  assert.equal(choiceContract.EPISODE_CHOICE_MANUAL_COPY, "아직 화수 정보가 없어요. 본 회차를 직접 입력해 주세요.");
});

const spec71ReleasedMode = { kind: "released" as const, numbers: [1, 2, 3, 4, 5, 6, 7] };

it("71 T-10: a known total keeps the existing progress summary and denominator", () => {
  assert.deepEqual(choiceContract.episodeProgressHeader({ watchedThrough: 4, draftEpisodeNumber: 4, totalEpisodes: 8, mode: { kind: "count", numbers: [1, 2, 3, 4, 5, 6, 7, 8] }, hasSeasonSelector: false }), { summary: "4 / 8화", barMax: 8, barNow: 4 });
});

it("71 T-11: a single unknown-total season uses its latest published episode", () => {
  assert.deepEqual(choiceContract.episodeProgressHeader({ watchedThrough: 7, draftEpisodeNumber: 7, totalEpisodes: null, mode: spec71ReleasedMode, hasSeasonSelector: false }), { summary: "7 / 공개 7화", barMax: 7, barNow: 7 });
});

it("71 T-12: no watched episodes produces an empty published-episode bar", () => {
  assert.deepEqual(choiceContract.episodeProgressHeader({ watchedThrough: 0, draftEpisodeNumber: 0, totalEpisodes: null, mode: spec71ReleasedMode, hasSeasonSelector: false }), { summary: "0 / 공개 7화", barMax: 7, barNow: 0 });
});

it("71 T-13: multi-season cumulative progress does not use a season-local denominator", () => {
  assert.deepEqual(choiceContract.episodeProgressHeader({ watchedThrough: 15, draftEpisodeNumber: 5, totalEpisodes: null, mode: spec71ReleasedMode, hasSeasonSelector: true }), { summary: "15화까지 시청", barMax: null, barNow: 15 });
});

it("71 T-14: manual mode without published episodes keeps its unbounded summary", () => {
  assert.deepEqual(choiceContract.episodeProgressHeader({ watchedThrough: 3, draftEpisodeNumber: 3, totalEpisodes: null, mode: { kind: "manual" }, hasSeasonSelector: false }), { summary: "3화까지 시청", barMax: null, barNow: 3 });
});

it("71 T-15: saved progress beyond the published frontier does not overflow the bar", () => {
  assert.deepEqual(choiceContract.episodeProgressHeader({ watchedThrough: 9, draftEpisodeNumber: 9, totalEpisodes: null, mode: spec71ReleasedMode, hasSeasonSelector: false }), { summary: "9 / 공개 7화", barMax: 7, barNow: 7 });
});


it("150: an unresolved season read is not confirmed empty episode metadata", () => {
  const mode = { kind: "manual" as const };
  assert.equal(choiceContract.episodeChoiceInfoText({ mode, totalEpisodes: null, isFetching: false, isError: false, isPending: true }), "공개된 회차를 확인하고 있어요.");
  assert.equal(choiceContract.episodeChoiceInfoText({ mode, totalEpisodes: null, isFetching: false, isError: false, isPending: true, isPaused: true }), "인터넷 연결을 확인한 뒤 다시 시도해 주세요.");
  assert.equal(choiceContract.episodeChoiceInfoText({ mode, totalEpisodes: null, isFetching: false, isError: true, isPending: true }), "공개 회차를 불러오지 못했어요.");
  assert.equal(choiceContract.episodeChoiceInfoText({ mode, totalEpisodes: null, isFetching: false, isError: true, isPaused: true }), "인터넷 연결을 확인한 뒤 다시 시도해 주세요.");
  assert.equal(choiceContract.episodeChoiceInfoText({ mode, totalEpisodes: null, isFetching: false, isError: false, isPending: false }), choiceContract.EPISODE_CHOICE_MANUAL_COPY);
});

it("150: a failed refresh reports stale published choices without discarding their identity", () => {
  const numbers = Object.freeze([1, 3]);
  const mode = { kind: "released" as const, numbers: [...numbers] };
  assert.equal(choiceContract.episodeChoiceInfoText({ mode, totalEpisodes: null, isFetching: false, isError: true }), "공개 회차를 새로 불러오지 못했어요. 이전에 불러온 회차를 표시해요.");
  assert.deepEqual(mode.numbers, numbers);
  assert.equal(choiceContract.episodeChoiceInfoText({ mode, totalEpisodes: null, isFetching: true, isError: false }), "공개된 회차 2개 · 최근 3화 · 총 화수 미정");
  assert.equal(choiceContract.episodeChoiceInfoText({ mode, totalEpisodes: null, isFetching: false, isError: false }), "공개된 회차 2개 · 최근 3화 · 총 화수 미정");
});

it("150: fixed-count choices still omit remote-read feedback in all states", () => {
  const mode = { kind: "count" as const, numbers: [1, 2] };
  assert.equal(choiceContract.episodeChoiceInfoText({ mode, totalEpisodes: 2, isFetching: true, isError: true, isPending: true, isPaused: true }), null);
  assert.deepEqual(mode.numbers, [1, 2]);
});

for (const isExternal of [false, true]) {
  for (const hasLibraryItem of [false, true]) {
    for (const [libraryLoaded, libraryError] of [[false, false], [true, false], [false, true], [true, true]] as const) {
      const input = { isExternal, hasLibraryItem, libraryLoaded, libraryError };
      it(`160 T-1 status slot ${JSON.stringify(input)}`, () => {
        const expected = hasLibraryItem ? { kind: "control", inLibrary: true }
          : libraryError ? { kind: "error", message: isExternal
            ? "내 목록 등록 여부를 확인하지 못했어요. 다시 불러온 뒤 추가해 주세요."
            : "내 상태를 불러오지 못했어요. 다시 불러와 주세요." }
          : !libraryLoaded ? { kind: "loading", inLibrary: !isExternal }
          : isExternal ? { kind: "control", inLibrary: false }
          : { kind: "none" };
        assert.deepEqual(choiceContract.contentDetailStatusSlot(input), expected);
      });
    }
  }
}

it("161 T-1 reserves only missing search hero lines during an active detail read", () => {
  const waiting = {
    hasDetailTarget: true,
    detail: { hasData: false, isError: false, isPaused: false }, genresCount: 0, crewText: ""
  };
  for (const [change, genres, crew] of [
    [{}, "reserve", "reserve"],
    [{ genresCount: 2, crewText: "감독 A" }, "show", "show"],
    [{ detail: { ...waiting.detail, hasData: true } }, "none", "none"],
    [{ detail: { ...waiting.detail, isError: true } }, "none", "none"],
    [{ detail: { ...waiting.detail, isPaused: true } }, "none", "none"],
    [{ hasDetailTarget: false }, "none", "none"],
    [{ crewText: "  " }, "reserve", "reserve"],
    [{ genresCount: 1 }, "show", "reserve"]
  ] as const) {
    assert.deepEqual(choiceContract.contentDetailHeroLines({ ...waiting, ...change }), { genres, crew });
  }
});

it("161 T-2 holds the lower sections only while an unpaused library read is pending", () => {
  for (const slot of [
    { kind: "loading", inLibrary: true },
    { kind: "control", inLibrary: true },
    { kind: "error", message: "오류" },
    { kind: "none" }
  ] as const) {
    for (const libraryPaused of [false, true]) {
      assert.equal(choiceContract.contentDetailSectionsHeld({ slot, libraryPaused }), slot.kind === "loading" && !libraryPaused);
    }
  }
});

it("162 T-1 reserves missing hero lines on either entry route", () => {
  const waiting = { hasDetailTarget: true,
    detail: { hasData: false, isError: false, isPaused: false }, genresCount: 0, crewText: "" };
  for (const [change, genres, crew] of [
    [{}, "reserve", "reserve"],
    [{ genresCount: 2, crewText: "감독 A" }, "show", "show"],
    [{ detail: { ...waiting.detail, hasData: true } }, "none", "none"],
    [{ detail: { ...waiting.detail, isError: true } }, "none", "none"],
    [{ detail: { ...waiting.detail, isPaused: true } }, "none", "none"],
    [{ hasDetailTarget: false }, "none", "none"],
    [{ crewText: "  " }, "reserve", "reserve"],
    [{ genresCount: 1 }, "show", "reserve"],
    [{ crewText: "감독 A" }, "reserve", "show"]
  ] as const) assert.deepEqual(choiceContract.contentDetailHeroLines({ ...waiting, ...change }), { genres, crew });
});

const switches162 = [false, true] as const;
it("162 T-2 waits only for an online subscribed action that may still arrive", () => {
  for (const offline of switches162) for (const subscriptionsLoading of switches162)
    for (const subscribedCount of [0, 2]) for (const providersLoading of switches162) {
      assert.equal(choiceContract.contentDetailWatchActionPending({ offline, subscriptionsLoading, subscribedCount, providersLoading }),
        !offline && (subscriptionsLoading || (subscribedCount > 0 && providersLoading)));
    }
  assert.equal(choiceContract.CONTENT_DETAIL_WATCH_HOLD_MS, 1500);
});
const slots162 = [{ kind: "loading", inLibrary: true }, { kind: "control", inLibrary: true },
  { kind: "error", message: "오류" }, { kind: "none" }] as const;
it("162 T-3 combines library and bounded watch holds until release", () => {
  for (const slot of slots162) for (const libraryPaused of switches162)
    for (const watchActionPending of switches162) for (const watchHoldExpired of switches162) for (const released of switches162) {
      assert.equal(choiceContract.contentDetailSectionsHeld({ slot, libraryPaused, watchActionPending, watchHoldExpired, released }),
        !released && ((slot.kind === "loading" && !libraryPaused) || (watchActionPending && !watchHoldExpired)));
    }
});
it("162 T-3 preserves the original eight library-only hold results", () => {
  for (const slot of slots162) for (const libraryPaused of switches162) {
    assert.equal(choiceContract.contentDetailSectionsHeld({ slot, libraryPaused }), slot.kind === "loading" && !libraryPaused);
  }
});

it("162 T-4 distinguishes untouched, changed, confirmed, and blocked progress", () => {
  const completed = EPISODE_PROGRESS_COMPLETED_COPY.modeLabel;
  for (const [progressSource, hasManualValue, completedMode, initial, episodeNumber, seasonNumber, rawEmpty, blocked, statusLabel, saveDisabled] of [
    ["none", false, false, 0, 0, 1, false, false, null, false],
    ["none", false, false, 0, 3, 1, false, false, "저장 전", false],
    ["none", false, false, 0, 0, 1, true, false, null, true],
    ["episode_progress", false, false, 5, 5, 1, false, false, "에피소드 체크 기준", true],
    ["episode_progress", false, false, 5, 6, 1, false, false, "저장 전", false],
    ["manual", true, false, 5, 5, 1, false, false, "직접 설정함", true],
    ["manual", true, false, 5, 6, 1, false, false, "저장 전", false],
    ["manual", true, false, 5, 5, 2, false, false, "저장 전", false],
    ["completed", true, true, 5, 5, 1, false, false, completed, true],
    ["completed", false, true, 5, 5, 1, false, false, completed, false],
    ["none", false, false, 0, 3, 1, false, true, "저장 전", true]
  ] as const) {
    assert.deepEqual(choiceContract.episodeProgressSaveState({
      progressSource, hasManualValue, completedMode, initialDraft: { seasonNumber: 1, episodeNumber: initial },
      draft: { seasonNumber, episodeNumber }, rawEmpty, blocked
    }), { statusLabel, saveDisabled });
  }
});
