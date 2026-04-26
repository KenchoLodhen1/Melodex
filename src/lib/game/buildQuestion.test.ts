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
    fullTitle: overrides.fullTitle,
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

  it("does not include remix variants as answers or distractors", () => {
    const tracks = [
      createTrack(1),
      createTrack(2),
      createTrack(3),
      createTrack(4),
      createTrack(5, { title: "Song 5", fullTitle: "Song 5 (Remix)", rank: 1000 }),
      createTrack(6, { title: "Song 6 - Club Mix", rank: 900 })
    ];

    const question = buildQuestion(tracks, { random: () => 0.99 });

    expect(question.options.map((option) => option.trackId)).not.toContain("track-5");
    expect(question.options.map((option) => option.trackId)).not.toContain("track-6");
    expect(question.correctTrack.id).not.toBe("track-5");
    expect(question.correctTrack.id).not.toBe("track-6");
  });
});
