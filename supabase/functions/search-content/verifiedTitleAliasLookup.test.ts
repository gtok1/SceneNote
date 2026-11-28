// Synthetic transport fixtures. Live public catalog evidence is recorded separately in docs/118.
import assert from "node:assert/strict";
import { describe, it, type TestContext } from "node:test";
import { lookupVerifiedTitleAlias } from "./verifiedTitleAliasLookup.ts";
import type { VerifiedTitleAlias } from "./verifiedTitleAliases.ts";

const anime: VerifiedTitleAlias = {
  source: "anilist", externalId: "209499", media: "anime-tv", year: 2026,
  providerTitles: ["TANK CHAIR", "TANK CHAIR: Sensha Isu", "TANK CHAIR-戦車椅子-"],
  aliases: ["탱크체어"], evidence: ["https://example.invalid/official"], verifiedAt: "2026-11-27"
};
const drama: VerifiedTitleAlias = {
  source: "tvmaze", externalId: "90249", media: "drama-tv", year: 2026,
  providerTitles: ["100 Days of Deception"], aliases: ["100일의 거짓말"],
  evidence: ["https://example.invalid/official"], verifiedAt: "2026-11-27"
};
const animeMedia = () => ({
  id: 209499, type: "ANIME", format: "TV", title: { english: "TANK CHAIR", native: "TANK CHAIR-戦車椅子-", romaji: "TANK CHAIR: Sensha Isu" },
  synonyms: [], coverImage: { large: "https://images.example.invalid/cover.jpg" },
  description: "<p>Synthetic synopsis</p>", startDate: { year: 2026, month: 10, day: 4 }, episodes: 12,
  genres: ["Action", "Mystery"], countryOfOrigin: "JP"
});
const dramaShow = () => ({
  id: 90249, name: "100 Days of Deception", type: "Scripted", language: "Korean",
  genres: ["Action", "Romance", "Thriller"], premiered: "2026-10-10", summary: "<p>Synthetic drama</p>",
  image: { original: "https://images.example.invalid/drama.jpg", medium: null }, network: { country: { code: "KR" } }
});
function stub(t: TestContext, payload: unknown, status = 200) {
  const requests: { url: string; init: RequestInit | undefined }[] = [];
  t.mock.method(globalThis, "fetch", async (input: string | URL | Request, init?: RequestInit) => {
    requests.push({ url: String(input), init });
    return new Response(JSON.stringify(payload), { status, headers: { "Content-Type": "application/json" } });
  });
  return requests;
}
const signal = () => new AbortController().signal;

describe("verified title identity transport", () => {
  it("queries one exact ANIME ID and reuses metadata normalization without translation or season calls", async t => {
    const media = animeMedia(), before = structuredClone(media), requests = stub(t, { data: { Media: media } });
    const controller = new AbortController(), result = await lookupVerifiedTitleAlias(anime, controller.signal);
    assert.equal(requests.length, 1);
    assert.equal(requests[0]?.url, "https://graphql.anilist.co");
    const init = requests[0]!.init!;
    assert.equal(init.method, "POST"); assert.equal(init.signal, controller.signal);
    const body = JSON.parse(String(init.body));
    assert.deepEqual(body.variables, { id: 209499 });
    assert.match(body.query, /Media\(id:\s*\$id,\s*type:\s*ANIME\)/);
    assert.ok(!body.query.includes("relations") && !body.query.includes("search:"));
    assert.equal(result?.external_id, "209499"); assert.equal(result?.anime_format, "TV");
    assert.equal(result?.title_primary, "TANK CHAIR"); assert.equal(result?.overview, "Synthetic synopsis");
    assert.equal(result?.air_date, "2026-10-04"); assert.deepEqual(result?.origin_country, ["JP"]);
    assert.ok(!result?.match_titles?.includes("탱크체어"), "Transport does not fabricate provider aliases");
    assert.deepEqual(media, before);
  });

  it("gets one exact Scripted show while preserving non-Drama genres and existing other classification", async t => {
    const requests = stub(t, dramaShow());
    const result = await lookupVerifiedTitleAlias(drama, signal());
    assert.equal(requests.length, 1); assert.equal(requests[0]?.url, "https://api.tvmaze.com/shows/90249");
    assert.equal(result?.content_type, "other"); assert.deepEqual(result?.genres, ["Action", "Romance", "Thriller"]);
    assert.deepEqual(result?.origin_country, ["KR"]); assert.equal(result?.title_primary, "100 Days of Deception");
    assert.equal(result?.air_date, "2026-10-10"); assert.equal(result?.episode_count, null);
  });

  it("keeps a Japanese Scripted show in its actual namespace without inventing a Korean title", async t => {
    const reference: VerifiedTitleAlias = { ...drama, externalId: "93090", providerTitles: ["kiDnap GAME"], aliases: ["kiDnap GAME"] };
    stub(t, { ...dramaShow(), id: 93090, name: "kiDnap GAME", language: "Japanese", premiered: "2026-10-06", network: { country: { code: "JP" } } });
    const result = await lookupVerifiedTitleAlias(reference, signal());
    assert.equal(result?.external_id, "93090"); assert.equal(result?.content_type, "other");
    assert.equal(result?.title_primary, "kiDnap GAME"); assert.deepEqual(result?.origin_country, ["JP"]);
  });

  for (const [name, replacement] of [
    ["manga source ID", { id: 157808, type: "MANGA" }], ["MANGA type despite the requested ID", { type: "MANGA" }],
    ["movie format", { format: "MOVIE" }], ["missing format", { format: null }], ["wrong year", { startDate: { year: 1994 } }],
    ["unknown year", { startDate: { year: null } }], ["unrelated provider titles", { title: { english: "Unrelated Show" }, synonyms: [] }]
  ] as const) {
    it(`rejects ${name} instead of accepting a Korean alias by title alone`, async t => {
      stub(t, { data: { Media: { ...animeMedia(), ...replacement } } });
      assert.equal(await lookupVerifiedTitleAlias(anime, signal()), null);
    });
  }

  it("rejects malformed metadata before passing it to normalizers", async t => {
    const fetchMock = t.mock.method(globalThis, "fetch");
    for (const replacement of [{ genres: "Action" }, { synonyms: [1] }, { title: { english: 1 } }, { coverImage: { large: [] } }, { episodes: 1.5 }, { startDate: { year: 2026, month: "10" } }]) {
      fetchMock.mock.mockImplementation(async () => new Response(JSON.stringify({ data: { Media: { ...animeMedia(), ...replacement } } })));
      assert.equal(await lookupVerifiedTitleAlias(anime, signal()), null);
    }
  });

  for (const [name, replacement] of [
    ["other ID", { id: 1 }], ["Reality type", { type: "Reality" }], ["Animation type", { type: "Animation" }],
    ["unknown show type", { type: undefined }], ["wrong premiere year", { premiered: "2025-10-10" }],
    ["missing premiere", { premiered: null }], ["unrelated name", { name: "Another drama" }], ["malformed genres", { genres: 1 }]
  ] as const) {
    it(`rejects TVmaze ${name}`, async t => {
      stub(t, { ...dramaShow(), ...replacement }); assert.equal(await lookupVerifiedTitleAlias(drama, signal()), null);
    });
  }

  it("treats missing AniList Media as absent", async t => {
    stub(t, { data: { Media: null } }); assert.equal(await lookupVerifiedTitleAlias(anime, signal()), null);
  });

  for (const reference of [anime, drama]) {
    it(`treats ${reference.source} 404 as absent`, async t => {
      stub(t, { error: "not found" }, 404); assert.equal(await lookupVerifiedTitleAlias(reference, signal()), null);
    });
    it(`distinguishes ${reference.source} service errors from absence`, async t => {
      stub(t, { message: "synthetic private provider text" }, 503);
      await assert.rejects(lookupVerifiedTitleAlias(reference, signal()), { message: `${reference.source}: verified title lookup failed` });
    });
  }

  it("rejects GraphQL errors even if partial data contains the expected ID", async t => {
    stub(t, { errors: [{ message: "synthetic raw error" }], data: { Media: animeMedia() } });
    await assert.rejects(lookupVerifiedTitleAlias(anime, signal()), { message: "anilist: verified title lookup failed" });
  });

  it("sanitizes malformed JSON and network failures without exposing request details", async t => {
    const mock = t.mock.method(globalThis, "fetch", async () => new Response("invalid JSON"));
    await assert.rejects(lookupVerifiedTitleAlias(anime, signal()), { message: "anilist: verified title lookup failed" });
    mock.mock.mockImplementation(async () => { throw new Error("sensitive synthetic URL or network detail"); });
    await assert.rejects(lookupVerifiedTitleAlias(drama, signal()), { message: "tvmaze: verified title lookup failed" });
  });

  it("does not request invalid IDs or mismatched source/media references", async t => {
    const requests = stub(t, { data: { Media: animeMedia() } });
    for (const externalId of ["0", "-1", "1.5", "209499/other", "9007199254740992", "0209499"]) {
      assert.equal(await lookupVerifiedTitleAlias({ ...anime, externalId }, signal()), null);
    }
    assert.equal(await lookupVerifiedTitleAlias({ ...anime, media: "drama-tv" }, signal()), null);
    assert.equal(await lookupVerifiedTitleAlias({ ...drama, media: "anime-tv" }, signal()), null);
    assert.equal(await lookupVerifiedTitleAlias({ ...anime, year: NaN }, signal()), null);
    assert.deepEqual(requests, []);
  });

  it("honors an already aborted caller without a request", async t => {
    const requests = stub(t, { data: { Media: animeMedia() } }), controller = new AbortController(); controller.abort();
    await assert.rejects(lookupVerifiedTitleAlias(anime, controller.signal), { name: "AbortError" });
    assert.deepEqual(requests, []);
  });

  it("never accepts a response arriving after caller cancellation", async t => {
    const controller = new AbortController();
    t.mock.method(globalThis, "fetch", async (_input: unknown, init?: RequestInit) => {
      assert.equal(init?.signal, controller.signal); controller.abort();
      return new Response(JSON.stringify({ data: { Media: animeMedia() } }));
    });
    await assert.rejects(lookupVerifiedTitleAlias(anime, controller.signal), { name: "AbortError" });
  });

  it("also rejects cancellation while the response body is being read", async t => {
    const controller = new AbortController();
    t.mock.method(globalThis, "fetch", async () => {
      const response = new Response(JSON.stringify({ data: { Media: animeMedia() } }));
      const read = response.json.bind(response);
      response.json = async () => { const payload = await read(); controller.abort(); return payload; };
      return response;
    });
    await assert.rejects(lookupVerifiedTitleAlias(anime, controller.signal), { name: "AbortError" });
  });

  it("uses only configured API bases, never registry evidence URLs", async t => {
    const requests = stub(t, dramaShow());
    await lookupVerifiedTitleAlias(drama, signal(), { tvmazeUrl: "http://127.0.0.1:12345/fixture/" });
    assert.equal(requests[0]?.url, "http://127.0.0.1:12345/fixture/shows/90249");
    assert.equal(requests.length, 1);
  });
});
