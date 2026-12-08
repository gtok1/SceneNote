import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { anilistKoreanNameInput, tmdbKoreanNameInput } from "./personNames.ts";

describe("tmdbKoreanNameInput", () => {
  it("N-1 takes native name from the ja translation and romaji from en", () => {
    assert.deepEqual(
      tmdbKoreanNameInput({
        name: "長瀬智也",
        also_known_as: [],
        translations: {
          translations: [
            { iso_639_1: "en", iso_3166_1: "US", data: { name: "Tomoya Nagase" } },
            { iso_639_1: "ja", iso_3166_1: "JP", data: { name: "長瀬智也" } }
          ]
        }
      }),
      {
        nativeName: "長瀬智也",
        localizedName: "長瀬智也",
        aliases: [],
        romaji: { text: "Tomoya Nagase", order: "given-family" }
      }
    );
  });

  it("N-2 falls back to a CJK alias for the native name and trims aliases", () => {
    assert.deepEqual(
      tmdbKoreanNameInput({
        name: "사카이 마사토",
        also_known_as: ["Сакаи Масато", "さかい まさと", "堺 雅人", " "],
        translations: { translations: [] }
      }),
      {
        nativeName: "堺 雅人",
        localizedName: "사카이 마사토",
        aliases: ["Сакаи Масато", "さかい まさと", "堺 雅人"],
        romaji: null
      }
    );
  });

  it("N-5 tolerates missing fields", () => {
    assert.deepEqual(tmdbKoreanNameInput({ name: null }), {
      nativeName: null,
      localizedName: null,
      aliases: [],
      romaji: null
    });
    assert.deepEqual(tmdbKoreanNameInput({ name: "長瀬智也", also_known_as: null, translations: null }), {
      nativeName: "長瀬智也",
      localizedName: "長瀬智也",
      aliases: [],
      romaji: null
    });
  });
});

describe("anilistKoreanNameInput", () => {
  it("N-3 builds family-given romaji from first/last", () => {
    assert.deepEqual(
      anilistKoreanNameInput({
        first: "Natsuki",
        last: "Hanae",
        full: "Natsuki Hanae",
        native: "花江夏樹",
        alternative: ["Hana-chan", null, "하나에 나츠키"]
      }),
      {
        nativeName: "花江夏樹",
        localizedName: null,
        aliases: ["Hana-chan", "하나에 나츠키"],
        romaji: { text: "Hanae Natsuki", order: "family-given" }
      }
    );
  });

  it("N-4 falls back to full name, and handles null", () => {
    assert.deepEqual(anilistKoreanNameInput({ full: "Nana Mizuki", native: "水樹奈々" }), {
      nativeName: "水樹奈々",
      localizedName: null,
      aliases: [],
      romaji: { text: "Nana Mizuki", order: "given-family" }
    });
    assert.deepEqual(anilistKoreanNameInput(null), {
      nativeName: null,
      localizedName: null,
      aliases: [],
      romaji: null
    });
  });
});

describe("TMDB original names", () => {
  const cast = [
    { id: 1, original_title: "さくら" },
    { id: 2, original_name: "ナツ" },
    { id: 3, origin_country: ["JP"] },
    { id: 4, original_name: "한국 작품", origin_country: ["KR"] }
  ];
  const japaneseAliases = ["中村悠一", "Yuichi Nakamura"];

  it("158 T-1 skips both Han and kana aliases of a Korean-born person", async () => {
    const { isJapaneseTmdbPerson, pickTmdbOriginalName } = await import("./personNames.ts");
    const profile = { place_of_birth: "Seoul, South Korea", combined_credits: { cast }, also_known_as: ["李静恩", "イ・ジョンウン", "Lee Jung-eun"] };
    assert.equal(isJapaneseTmdbPerson(profile), false);
    assert.equal(pickTmdbOriginalName("이정은", profile), "Lee Jung-eun");
  });

  it("158 T-2 keeps the first Japanese-script alias for Japanese birthplaces", async () => {
    const { isJapaneseTmdbPerson, pickTmdbOriginalName } = await import("./personNames.ts");
    const profile = { place_of_birth: "Osaka, Japan", combined_credits: { cast: [] }, also_known_as: ["堺雅人", "さかい まさと", "Masato Sakai"] };
    assert.equal(pickTmdbOriginalName("사카이 마사토", profile), "堺雅人");
    assert.equal(isJapaneseTmdbPerson({ ...profile, place_of_birth: "日本・宮崎県" }), true);
  });

  it("158 T-3 falls back to a strict Japanese credit majority with no birthplace", async () => {
    const { isJapaneseTmdbPerson, pickTmdbOriginalName } = await import("./personNames.ts");
    const profile = { place_of_birth: null, combined_credits: { cast }, also_known_as: japaneseAliases };
    assert.equal(isJapaneseTmdbPerson(profile), true);
    assert.equal(pickTmdbOriginalName("나카무라 유이치", profile), "中村悠一");
    const tied = { ...profile, combined_credits: { cast: [cast[0]!, cast[2]!, cast[3]!, { id: 5, original_title: "영화" }] } };
    assert.equal(isJapaneseTmdbPerson(tied), false);
    assert.equal(pickTmdbOriginalName("나카무라 유이치", tied), "Yuichi Nakamura");
    assert.equal(isJapaneseTmdbPerson({ ...profile, combined_credits: { cast: [] } }), false);
  });

  it("158 T-4 selects the Latin alias for a Hong Kong birthplace", async () => {
    const { pickTmdbOriginalName } = await import("./personNames.ts");
    assert.equal(pickTmdbOriginalName("주성치", { place_of_birth: "Hong Kong", combined_credits: { cast: [] }, also_known_as: ["周星驰", "Stephen Chow"] }), "Stephen Chow");
  });

  it("158 T-5 omits missing, duplicate, or inapplicable aliases", async () => {
    const { pickTmdbOriginalName } = await import("./personNames.ts");
    for (const also_known_as of [[], [" ", "이정은"], ["李静恩"]]) {
      assert.equal(pickTmdbOriginalName("이정은", { place_of_birth: "Korea", combined_credits: { cast: [] }, also_known_as }), null);
    }
  });
});
