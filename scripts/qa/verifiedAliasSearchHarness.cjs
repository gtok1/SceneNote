// Executes the real Edge handler in an isolated Node VM with synthetic providers/cache/auth.
// This is not Deno, Supabase Auth/JWT verification, PostgREST, SQL/RLS or live-provider QA.
/* global __dirname */
const assert = require("node:assert/strict");
const path = require("node:path");
const vm = require("node:vm");
const { webcrypto } = require("node:crypto");
const { build } = require("esbuild");

const copy = value => structuredClone(value);
const compact = value => String(value || "").normalize("NFKC").toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, "");
const anime = (id, title, native, year, month, day, synonyms = []) => ({
  id, type: "ANIME", format: "TV", title: { english: title, romaji: title, native }, synonyms,
  startDate: { year, month, day }, episodes: null, genres: ["Action"], countryOfOrigin: "JP",
  coverImage: { large: null }, description: "Synthetic public-metadata fixture", relations: { edges: [] }
});
const catalogue = [
  { ...anime(209499, "TANK CHAIR", "TANK CHAIR-戦車椅子-", 2026, 10, 4), title: { english: "TANK CHAIR", romaji: "TANK CHAIR: Sensha Isu", native: "TANK CHAIR-戦車椅子-" } },
  anime(435, "Magic Knight Rayearth", "魔法騎士（マジックナイト）レイアース", 1994, 10, 17, ["Mahou Kishi Rayearth"]),
  anime(178868, "Magic Knight Rayearth (2026)", "魔法騎士レイアース (2026)", 2026, 10, 7, ["Magical Knight Rayearth New Project"])
];
const shows = [
  { id: 90249, name: "100 Days of Deception", type: "Scripted", language: "Korean", genres: ["Action", "Romance", "Thriller"], premiered: "2026-10-10", network: { country: { code: "KR" } }, image: null, summary: "Synthetic drama fixture" },
  { id: 93090, name: "kiDnap GAME", type: "Scripted", language: "Japanese", genres: [], premiered: "2026-10-06", network: null, image: null, summary: "Synthetic drama fixture" }
];
const unrelated = [2028, 2018].map((year, index) => ({
  id: 991181 + index, media_type: "tv", name: "무관한 합성 결과 " + year,
  original_name: "Unrelated synthetic work " + year, original_language: "ko", origin_country: ["KR"],
  first_air_date: year + "-01-01", genre_ids: [18], poster_path: null, overview: "Synthetic unrelated search result"
}));

async function createSearchHarness(options = {}) {
  const entryPath = path.resolve(options.entryPath || path.join(__dirname, "../../supabase/functions/search-content/index.ts"));
  const fetchCalls = [], cacheReads = [], cacheWrites = [], unexpectedRequests = [];
  const cache = new Map(), providerModes = new Map(), lookupModes = new Map(), searchModes = new Map();
  let handler, cacheMode = "normal", closed = false;
  const settings = {
    SUPABASE_URL: "https://fixture.invalid", SUPABASE_ANON_KEY: "synthetic-anon-key",
    SUPABASE_SERVICE_ROLE_KEY: "synthetic-service-key", TMDB_API_KEY: "synthetic-tmdb-key",
    ANILIST_API_URL: "https://graphql.anilist.co", TVMAZE_API_URL: "https://api.tvmaze.com",
    KITSU_API_URL: "https://kitsu.io/api/edge", ENABLE_PHASE2_SEARCH_SOURCES: options.phase2 ? "true" : "false"
  };
  const response = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  const modeFor = (source, identity, fallback) => lookupModes.get(source + ":" + identity) || lookupModes.get(source) || fallback;
  function altered(value, mode) {
    const item = copy(value);
    if (mode === "wrong-id") item.id = 999999;
    if (mode === "manga") { item.id = 157808; item.type = "MANGA"; item.format = "MANGA"; }
    if (mode === "movie") item.format = "MOVIE";
    if (mode === "wrong-year") { if (item.startDate) item.startDate.year = 2000; else item.premiered = "2000-01-01"; }
    if (mode === "wrong-title") { item.title = { native: "別の作品", english: "Different work", romaji: "Different work" }; item.name = "Different work"; }
    if (mode === "reality") item.type = "Reality";
    return item;
  }
  async function fakeFetch(input, init = {}) {
    const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url);
    const signal = init.signal || input?.signal;
    if (signal?.aborted) throw new DOMException("Synthetic request aborted", "AbortError");
    const body = typeof init.body === "string" ? JSON.parse(init.body) : null;
    const source = url.hostname === "graphql.anilist.co" ? "anilist" : url.hostname === "api.themoviedb.org" ? "tmdb"
      : url.hostname === "api.tvmaze.com" ? "tvmaze" : url.hostname === "kitsu.io" ? "kitsu" : null;
    const id = source === "anilist" ? body?.variables?.id : source === "tvmaze" ? url.pathname.match(/^\/shows\/(\d+)$/)?.[1] : null;
    const lookup = id !== null && id !== undefined;
    const call = { source, url: url.href, method: init.method || "GET", body: copy(body), lookup, status: null };
    fetchCalls.push(call);
    const finish = (data, status = 200) => { call.status = status; return response(data, status); };
    if (!source) { unexpectedRequests.push(url.href); throw new Error("Unexpected network request in synthetic harness"); }
    const providerMode = providerModes.get(source) || "normal";
    if (["fail", "503"].includes(providerMode)) return finish({ message: "synthetic provider failure" }, 503);
    if (lookup) {
      const mode = modeFor(source, String(id), "normal");
      if (["fail", "503"].includes(mode)) return finish({ message: "synthetic lookup failure" }, 503);
      if (mode === "404") return finish({ message: "synthetic absent item" }, 404);
      const value = (source === "anilist" ? catalogue : shows).find(item => String(item.id) === String(id));
      const item = !value || ["missing", "null"].includes(mode) ? null : altered(value, mode);
      if (source === "anilist") return finish(mode === "graphql-error" ? { errors: [{ message: "synthetic GraphQL error" }] } : { data: { Media: item } });
      return item ? finish(item) : finish({ message: "synthetic absent item" }, 404);
    }
    const searchMode = searchModes.get(source) || "normal";
    if (["fail", "503"].includes(searchMode)) return finish({ message: "synthetic search failure" }, 503);
    const query = source === "anilist" ? body?.variables?.search : url.searchParams.get("q") || url.searchParams.get("query") || url.searchParams.get("filter[text]") || "";
    const key = compact(query), empty = searchMode === "empty";
    if (source === "anilist") {
      assert.ok(body?.query?.includes("ANIME"), "AniList requests must retain the anime namespace");
      const media = empty || searchMode === "unrelated" ? [] : key.includes("tankchair") || key.includes("戦車椅子") ? [catalogue[0]]
        : key.includes("rayearth") || key.includes("魔法騎士") ? catalogue.slice(1) : [];
      return finish({ data: { Page: { pageInfo: { total: media.length, hasNextPage: false }, media: copy(media) } } });
    }
    if (source === "tvmaze" && url.pathname === "/search/shows") {
      const found = empty || searchMode === "unrelated" ? [] : key === "100daysofdeception" || query === "100일의 거짓말" ? [shows[0]] : key === "kidnapgame" ? [shows[1]] : [];
      return finish(found.map(show => ({ score: 1, show: copy(show) })));
    }
    if (source === "kitsu" && url.pathname === "/api/edge/anime") return finish({ data: [], meta: { count: 0 } });
    if (source === "tmdb") {
      // /search/tv is the existing AniList title-enrichment path. Keep it empty so
      // unrelated TMDB records cannot rewrite the genuine AniList fixture title.
      if (["/3/search/multi", "/3/search/movie", "/3/search/tv"].includes(url.pathname)) {
        const results = !empty && url.pathname === "/3/search/multi" ? unrelated : [];
        return finish({ page: 1, total_pages: 1, total_results: results.length, results: copy(results) });
      }
      if (/^\/3\/tv\/99118[12]$/.test(url.pathname)) return finish({ id: Number(url.pathname.split("/").pop()), seasons: [] });
      if (url.pathname === "/3/genre/tv/list") return finish({ genres: [{ id: 18, name: "Drama" }, { id: 16, name: "Animation" }] });
      if (url.pathname === "/3/genre/movie/list") return finish({ genres: [{ id: 18, name: "Drama" }] });
    }
    unexpectedRequests.push(url.href);
    throw new Error("Unexpected provider endpoint in synthetic harness: " + url.pathname);
  }

  function createClient() {
    return {
      auth: { getUser: async () => ({ data: { user: { id: "11800000-0000-4000-8000-000000000001" } }, error: null }) },
      from(table) {
        assert.equal(table, "external_search_cache", "Only the public search cache is modeled; no user or operating data access");
        const equal = new Map(), greater = new Map();
        let write, signal, selected = "*";
        async function execute() {
          if (signal?.aborted) return { data: null, error: { message: "synthetic cache abort" } };
          if (write) {
            cacheWrites.push(copy(write));
            if (["write-fail", "fail"].includes(cacheMode)) return { data: null, error: { message: "synthetic cache write failure" } };
            cache.set(write.source + ":" + write.query_hash, copy(write));
            return { data: null, error: null };
          }
          const record = { columns: selected, equal: Object.fromEntries(equal), greater: Object.fromEntries(greater) };
          cacheReads.push(record);
          if (["read-fail", "fail"].includes(cacheMode)) return { data: null, error: { message: "synthetic cache read failure" } };
          const row = cache.get(equal.get("source") + ":" + equal.get("query_hash"));
          const expired = row && greater.has("expires_at") && row.expires_at !== "infinity" && !(Date.parse(row.expires_at) > Date.parse(greater.get("expires_at")));
          const data = row && !expired ? selected === "*" ? copy(row)
            : Object.fromEntries(selected.split(",").map(column => [column.trim(), copy(row[column.trim()])])) : null;
          return { data, error: null };
        }
        const builder = {
          select(value = "*") { selected = value; return this; }, eq(key, value) { equal.set(key, value); return this; },
          gt(key, value) { greater.set(key, value); return this; },
          upsert(value, conflict) { assert.equal(conflict?.onConflict, "query_hash,source"); write = copy(value); return this; },
          abortSignal(value) { signal = value; return this; }, retry() { return this; },
          maybeSingle() { return execute(); },
          then(resolve, reject) { return execute().then(resolve, reject); }
        };
        return builder;
      }
    };
  }
  const compiled = await build({
    entryPoints: [entryPath], bundle: true, platform: "node", format: "cjs", target: "node24", write: false,
    logLevel: "silent", plugins: [{ name: "synthetic-supabase-only", setup(builder) {
      builder.onResolve({ filter: /^https:\/\/esm\.sh\/@supabase\/supabase-js@2$/ }, () => ({ path: "synthetic-client", namespace: "qa" }));
      builder.onLoad({ filter: /.*/, namespace: "qa" }, () => ({ contents: "export const createClient = globalThis.__qaCreateClient;", loader: "js" }));
    } }]
  });
  const context = vm.createContext({
    Request, Response, Headers, URL, URLSearchParams, AbortController, AbortSignal, DOMException,
    TextEncoder, TextDecoder, crypto: webcrypto, setTimeout, clearTimeout, setInterval, clearInterval,
    structuredClone, console, fetch: fakeFetch, __qaCreateClient: createClient, module: { exports: {} }, exports: {},
    Deno: { env: { get: key => settings[key] }, serve: value => { handler = value; } }
  });
  new vm.Script(compiled.outputFiles[0].text, { filename: "synthetic-search-content.cjs" }).runInContext(context);
  assert.equal(typeof handler, "function", "The actual Deno.serve entry point must register a handler");
  return {
    fetchCalls, cacheReads, cacheWrites, unexpectedRequests, cache,
    async search(query, extra = {}) {
      assert.equal(closed, false, "This harness is closed");
      const { signal, authorization = "Bearer synthetic-user", ...body } = extra;
      const request = new Request("http://127.0.0.1/functions/v1/search-content", {
        method: "POST", headers: { authorization, "content-type": "application/json" },
        body: JSON.stringify({ query, media_type: "all", page: 1, ...body }), ...(signal ? { signal } : {})
      });
      const result = await handler(request);
      return { status: result.status, body: await result.json() };
    },
    setProviderMode(source, mode) { providerModes.set(source, mode); },
    setSearchMode(source, mode) { searchModes.set(source, mode); },
    setLookupMode(sourceOrIdentity, mode) { lookupModes.set(sourceOrIdentity, mode); },
    setCacheMode(mode) { cacheMode = mode; },
    clearCache() { cache.clear(); },
    resetLogs() { fetchCalls.length = cacheReads.length = cacheWrites.length = unexpectedRequests.length = 0; },
    close() { closed = true; },
    scope: "Actual handler/adapters executed in Node VM; synthetic auth/cache/provider responses. No real network, Deno runtime, Supabase Auth/JWT/PostgREST or SQL/RLS validation."
  };
}

module.exports = { createSearchHarness, catalogue: copy(catalogue), shows: copy(shows), unrelated: copy(unrelated) };
