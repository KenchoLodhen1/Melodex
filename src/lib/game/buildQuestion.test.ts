import { describe, expect, it } from "vitest";

import { buildQuestion } from "@/lib/game/buildQuestion";
import type { NormalizedTrack } from "@/lib/providers/types";
import { AppError } from "@/lib/utils/errors";

function createTrack(index: number, overrides: Partial<NormalizedTrack> = {}): NormalizedTrack {
  return {
    id: overrides.id ?? `track-${index}`,
    provider: overrides.provider ?? "deezer",
    artistId: overrides.artistId ?? "artist-1",
    artistName: overrides.artistName ?? "Artist",
    title: overrides.title ?? `Song ${index}`,
    previewUrl: overrides.previewUrl ?? `https://example.com/${index}.mp3`,
    artworkUrl: overrides.artworkUrl ?? `https://example.com/${index}.jpg`,
    albumTitle: overrides.albumTitle,
    durationMs: overrides.durationMs ?? 30_000,
    linkUrl: overrides.linkUrl,
    rank: overrides.rank ?? index
  };
}

describe("buildQuestion", () => {
  it("throws when fewer than 4 distinct previewable tracks remain", () => {
    const tracks = [
      createTrack(1, { title: "Song A" }),
      createTrack(2, { title: "Song A (Live)" }),
      createTrack(3, { title: "Song B", previewUrl: undefined }),
      createTrack(4, { title: "Song C" })
    ];

    expect(() => buildQuestion(tracks, { random: () => 0.1 })).toThrowError(AppError);

    try {
      buildQuestion(tracks, { random: () => 0.1 });
    } catch (error) {
      expect(error).toBeInstanceOf(AppError);
      expect((error as AppError).code).toBe("INSUFFICIENT_TRACKS");
    }
  });

  it("returns exactly 4 options", () => {
    const tracks = [1, 2, 3, 4, 5].map((index) => createTrack(index));

    const question = buildQuestion(tracks, { random: () => 0.2 });

    expect(question.previewUrl).toBeTruthy();
    expect(question.options).toHaveLength(4);
    expect(new Set(question.options.map((option) => option.trackId)).size).toBe(4);
    expect(question.options.some((option) => option.trackId === question.correctTrack.id)).toBe(true);
  });
});
