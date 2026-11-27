import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  changeSavedPinOwner,
  currentSavedPin,
  emptySavedPinSession,
  sameSavedPinScope,
  savedPinForScope,
  savedPinMatchesDetail,
  savedPinRouteAllowed,
  savedPinScope,
  savedPinSuccess,
  type SavedPinScope,
  type SavedPinSession
} from "./savedPinReturn";

const owner = "10000000-0000-4000-8000-000000000001";
const otherOwner = "10000000-0000-4000-8000-000000000002";
const contentId = "20000000-0000-4000-8000-000000000001";
const otherContentId = "20000000-0000-4000-8000-000000000002";
const episodeId = "30000000-0000-4000-8000-000000000001";
const otherEpisodeId = "30000000-0000-4000-8000-000000000002";
const pinId = "40000000-0000-4000-8000-000000000001";
const otherPinId = "40000000-0000-4000-8000-000000000002";
const scope: SavedPinScope = { owner, contentId, episodeId };
const movie: SavedPinScope = { ...scope, episodeId: null };
const pin = (target = scope, id = pinId) => ({
  id, user_id: target.owner, content_id: target.contentId, episode_id: target.episodeId
});
const initial = () => changeSavedPinOwner(emptySavedPinSession(), owner);
const saved = (state = initial(), target = scope, id = pinId): SavedPinSession => {
  const result = savedPinSuccess(state, target, state.epoch, pin(target, id));
  assert.ok(result);
  return result;
};

describe("106 exact saved pin return identity", () => {
  it("does not invent a receipt before a confirmed save", () => {
    const state = emptySavedPinSession();
    assert.equal(state.receipt, null);
    assert.equal(savedPinForScope(state, scope), null);
    assert.equal(savedPinForScope(initial(), null), null);
  });

  it("normalizes only absent movie episode ids and preserves a real episode UUID", () => {
    for (const episode of [null, undefined, ""]) {
      assert.deepEqual(savedPinScope(owner, contentId, episode), movie);
    }
    assert.deepEqual(savedPinScope(owner, contentId, episodeId), scope);
    assert.equal(sameSavedPinScope(scope, movie), false);
    assert.equal(sameSavedPinScope(scope, { ...scope }), true);
    assert.equal(sameSavedPinScope(null, null), false);
  });

  it("rejects arrays, paths, external addresses and malformed IDs in every scope field", () => {
    for (const invalid of [[], [owner], {}, 1, false, " ", "../pins", "//outside.invalid/", "https://outside.invalid/", "not-a-uuid"]) {
      assert.equal(savedPinScope(invalid, contentId, episodeId), null);
      assert.equal(savedPinScope(owner, invalid, episodeId), null);
      assert.equal(savedPinScope(owner, contentId, invalid), null);
    }
    assert.equal(savedPinScope(undefined, contentId, episodeId), null);
    assert.equal(savedPinScope(owner, null, episodeId), null);
  });

  it("records the exact save-response id without requiring the list to contain it", () => {
    const original = initial();
    const result = saved(original);
    assert.equal(original.receipt, null);
    assert.equal(result.receipt?.pinId, pinId);
    assert.equal(result.receipt?.opened, false);
    assert.equal(result.receipt?.focusPending, false);
    assert.equal(result.receipt?.epoch, original.epoch);
    assert.ok(savedPinForScope(result, scope));
    assert.equal(savedPinMatchesDetail(result.receipt, pin()), true);
  });

  it("keeps two pins at the same episode and second distinct by their returned IDs", () => {
    const firstPin = { ...pin(), timestamp_seconds: 872, created_at: "2026-11-27T00:00:00Z" };
    const secondPin = { ...pin(scope, otherPinId), timestamp_seconds: 872, created_at: firstPin.created_at };
    const first = savedPinSuccess(initial(), scope, initial().epoch, firstPin);
    assert.ok(first?.receipt);
    const second = savedPinSuccess(first, scope, first.epoch, secondPin);
    assert.ok(second?.receipt);
    assert.equal(second.receipt.pinId, otherPinId);
    assert.equal(savedPinMatchesDetail(second.receipt, firstPin), false);
    assert.equal(savedPinMatchesDetail(second.receipt, secondPin), true);
    assert.equal(currentSavedPin(second, first.receipt), false);
  });

  it("rejects a save response belonging to a different account, work or actual episode", () => {
    const state = initial();
    for (const wrongPin of [
      { ...pin(), user_id: otherOwner }, { ...pin(), content_id: otherContentId },
      { ...pin(), episode_id: otherEpisodeId }, { ...pin(), episode_id: null }, { ...pin(), id: "not-a-uuid" }
    ]) assert.equal(savedPinSuccess(state, scope, state.epoch, wrongPin), null);
    assert.equal(state.receipt, null);
  });

  it("requires the movie save response to contain an exact null episode", () => {
    const state = saved(initial(), movie);
    assert.equal(savedPinMatchesDetail(state.receipt, pin(movie)), true);
    assert.equal(savedPinMatchesDetail(state.receipt, pin(scope)), false);
    assert.equal(savedPinSuccess(initial(), movie, initial().epoch, pin(scope)), null);
  });

  it("does not expose a receipt in another account, work or episode scope", () => {
    const state = saved();
    for (const target of [
      { ...scope, owner: otherOwner }, { ...scope, contentId: otherContentId },
      { ...scope, episodeId: otherEpisodeId }, movie
    ]) assert.equal(savedPinForScope(state, target), null);
  });

  it("invalidates a delayed old-account success even after switching back to that account", () => {
    const first = saved();
    assert.ok(first.receipt);
    const switched = changeSavedPinOwner(first, otherOwner);
    const returned = changeSavedPinOwner(switched, owner);
    assert.equal(switched.receipt, null);
    assert.equal(returned.receipt, null);
    assert.equal(savedPinSuccess(returned, scope, first.epoch, pin()), null);
    assert.equal(currentSavedPin(returned, first.receipt), false);
    assert.ok(savedPinSuccess(returned, scope, returned.epoch, pin()));
  });

  it("clears on logout and does not change the generation for the same account", () => {
    const state = saved();
    assert.equal(changeSavedPinOwner(state, owner), state);
    const loggedOut = changeSavedPinOwner(state, null);
    assert.equal(loggedOut.receipt, null);
    assert.equal(savedPinSuccess(loggedOut, scope, state.epoch, pin()), null);
    assert.equal(loggedOut.epoch, state.epoch + 1);
  });

  it("invalidates an old action when a later successful save replaces its receipt", () => {
    const first = saved();
    const second = saved(first, scope, otherPinId);
    assert.ok(first.receipt && second.receipt);
    assert.equal(currentSavedPin(first, first.receipt), true);
    assert.equal(currentSavedPin(second, first.receipt), false);
    assert.equal(currentSavedPin(second, second.receipt), true);
    assert.equal(second.receipt.token, first.receipt.token + 1);
    assert.equal(currentSavedPin(second, { ...second.receipt, pinId }), false);
    assert.equal(currentSavedPin(second, { ...second.receipt, epoch: second.epoch - 1 }), false);
  });

  it("allows only this exact episode list and exact saved detail route", () => {
    const receipt = saved().receipt;
    assert.ok(receipt);
    assert.equal(savedPinRouteAllowed(receipt, `/content/${contentId}/pins`, episodeId), true);
    assert.equal(savedPinRouteAllowed(receipt, `/pins/${pinId}`, undefined), true);
    for (const path of ["/pins", `/pins/${otherPinId}`, `/content/${otherContentId}/pins`,
      `/content/${contentId}`, `https://outside.invalid/pins/${pinId}`, `/pins/${pinId}/../other`]) {
      assert.equal(savedPinRouteAllowed(receipt, path, episodeId), false);
    }
    for (const episode of [otherEpisodeId, null, "", [episodeId]]) {
      assert.equal(savedPinRouteAllowed(receipt, `/content/${contentId}/pins`, episode), false);
    }
  });

  it("allows a movie list only without an episode query", () => {
    const receipt = saved(initial(), movie).receipt;
    assert.ok(receipt);
    for (const episode of [null, undefined, ""]) {
      assert.equal(savedPinRouteAllowed(receipt, `/content/${contentId}/pins`, episode), true);
    }
    assert.equal(savedPinRouteAllowed(receipt, `/content/${contentId}/pins`, episodeId), false);
  });

  it("accepts actual detail data only when all four saved identities match", () => {
    const receipt = saved().receipt;
    assert.ok(receipt);
    assert.equal(savedPinMatchesDetail(receipt, null), false);
    assert.equal(savedPinMatchesDetail(receipt, undefined), false);
    assert.equal(savedPinMatchesDetail(null, pin()), false);
    for (const wrong of [{ ...pin(), id: otherPinId }, { ...pin(), user_id: otherOwner },
      { ...pin(), content_id: otherContentId }, { ...pin(), episode_id: otherEpisodeId }]) {
      assert.equal(savedPinMatchesDetail(receipt, wrong), false);
    }
    assert.equal(savedPinMatchesDetail(receipt, pin()), true);
  });
});
