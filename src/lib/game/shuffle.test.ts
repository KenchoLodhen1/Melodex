import { describe, expect, it } from "vitest";

import type { NormalizedTrack } from "@/lib/providers/types";
import { dedupeTracksByTitle, filterPlayableTracks, shuffleArray } from "@/lib/game/shuffle";

function createTrack(overrides: Partial<NormalizedTrack> = {}): NormalizedTrack {
  return {
    id: overrides.id ?? crypto.randomUUID(),
    provider: overrides.provider ?? "deezer",
    artistId: overrides.artistId ?? "123",
    artistName: overrides.artistName ?? "Test Artist",
    title: overrides.title ?? "Test Song",
    fullTitle: overrides.fullTitle,
    previewUrl: overrides.previewUrl ?? "https://example.com/preview.mp3",
    artworkUrl: overrides.artworkUrl,
    albumTitle: overrides.albumTitle,
    durationMs: overrides.durationMs ?? 30_000,
    linkUrl: overrides.linkUrl,
    rank: overrides.rank ?? 1
  };
}

describe("shuffleArray", () => {
  it("preserves items and array length", () => {
    const items = ["a", "b", "c", "d"];
    const shuffled = shuffleArray(items, () => 0.42);

    expect(shuffled).toHaveLength(items.length);
    expect([...shuffled].sort()).toEqual([...items].sort());
  });
});

describe("dedupeTracksByTitle", () => {
  it("removes near-duplicate song titles", () => {
    const tracks = [
      createTrack({ id: "1", title: "Halo", rank: 100 }),
      createTrack({ id: "2", title: "Halo (Live)", rank: 50 }),
      createTrack({ id: "3", title: "Halo - Remastered 2019", rank: 25 }),
      createTrack({ id: "4", title: "Single Ladies", rank: 10 })
    ];

    const deduped = dedupeTracksByTitle(tracks);

    expect(deduped).toHaveLength(2);
    expect(deduped.map((track) => track.id)).toEqual(["1", "4"]);
  });
});

describe("filterPlayableTracks", () => {
  it("removes remix and mix variants before gameplay", () => {
    const tracks = [
      createTrack({ id: "1", title: "Original Song", rank: 100 }),
      createTrack({ id: "2", title: "Club Track - Extended Mix", rank: 90 }),
      createTrack({ id: "3", title: "Radio Hit", fullTitle: "Radio Hit (Remix)", rank: 80 }),
      createTrack({ id: "4", title: "Deep Cut", albumTitle: "Deep Cut Remixes", rank: 70 }),
      createTrack({ id: "5", title: "Clean Single", rank: 60 })
    ];

    expect(filterPlayableTracks(tracks).map((track) => track.id)).toEqual(["1", "5"]);
  });
});
