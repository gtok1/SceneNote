import type { VerifiedTitleAlias } from "./verifiedTitleAliases.ts";

// Reviewed against public official pages and exact, unauthenticated provider responses.
// Whitespace/punctuation variants are normalized by the matcher, not invented translations.
const VERIFIED_AT = "2026-11-27T17:14:15.568381+00:00";

export const VERIFIED_TITLE_ALIAS_RECORDS: readonly VerifiedTitleAlias[] = [
  {
    source: "anilist", externalId: "209499", media: "anime-tv", year: 2026,
    providerTitles: ["TANK CHAIR: Sensha Isu", "TANK CHAIR", "TANK CHAIR-戦車椅子-"],
    aliases: ["탱크체어", "TANK CHAIR-탱크체어-"],
    evidence: [
      "https://www.primevideo.com/-/ko/detail/0GK0BMN85HBF6Y7LZHOQBGXO6C",
      "https://www.ppi.co.jp/works/tank-chair/?l=j",
      "https://anilist.co/anime/209499"
    ], verifiedAt: VERIFIED_AT
  },
  {
    source: "anilist", externalId: "178868", media: "anime-tv", year: 2026,
    providerTitles: ["Magic Knight Rayearth (2026)", "魔法騎士レイアース (2026)"],
    aliases: ["마법기사 레이어스"],
    evidence: ["https://e-h-pro.co.jp/kr/works/", "https://anilist.co/anime/178868"],
    verifiedAt: VERIFIED_AT
  },
  {
    source: "anilist", externalId: "435", media: "anime-tv", year: 1994,
    providerTitles: ["Magic Knight Rayearth", "魔法騎士（マジックナイト）レイアース"],
    // The acquired official Korean localization evidence belongs to the 2026 adaptation.
    aliases: ["魔法騎士レイアース"],
    evidence: ["https://www.tms-e.co.jp/alltitles/1990s/080101.html", "https://anilist.co/anime/435"],
    verifiedAt: VERIFIED_AT
  },
  {
    source: "tvmaze", externalId: "90249", media: "drama-tv", year: 2026,
    providerTitles: ["100 Days of Deception"], aliases: ["100일의 거짓말"],
    evidence: [
      "https://tvn.tving.com/ko/featured-contents/100%EC%9D%BC%EC%9D%98-%EA%B1%B0%EC%A7%93%EB%A7%90/",
      "https://api.tvmaze.com/shows/90249"
    ], verifiedAt: VERIFIED_AT
  },
  {
    source: "tvmaze", externalId: "93090", media: "drama-tv", year: 2026,
    providerTitles: ["kiDnap GAME"], aliases: [],
    // No official Korean title was verified; do not add an inferred Korean reading.
    evidence: ["https://www.fujitv.co.jp/company/news/261003.html", "https://www.tvmaze.com/shows/93090/kidnap-game"],
    verifiedAt: VERIFIED_AT
  }
] as const;
