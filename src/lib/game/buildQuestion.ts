import type { NormalizedTrack } from "@/lib/providers/types";
import { createAppError } from "@/lib/utils/errors";

import { dedupeTracksByTitle, filterPreviewableTracks, randomItem, shuffleArray } from "@/lib/game/shuffle";

export type QuestionOption = {
  trackId: string;
  title: string;
  artworkUrl?: string;
};

export type BuiltQuestion = {
  questionId: string;
  previewUrl: string;
  correctTrack: NormalizedTrack;
  options: QuestionOption[];
};

type BuildQuestionOptions = {
  random?: () => number;
  excludedCorrectTrackIds?: readonly string[];
};

export function buildQuestion(
  tracks: readonly NormalizedTrack[],
  options: BuildQuestionOptions = {}
): BuiltQuestion {
  const random = options.random ?? Math.random;
  const previewableTracks = dedupeTracksByTitle(filterPreviewableTracks(tracks));
  const excludedCorrectTrackIds = new Set(options.excludedCorrectTrackIds ?? []);

  if (previewableTracks.length < 4) {
    throw createAppError("At least 4 distinct previewable tracks are required.", {
      statusCode: 422,
      code: "INSUFFICIENT_TRACKS",
      details: {
        distinctPreviewableTrackCount: previewableTracks.length
      }
    });
  }

  const availableCorrectTracks = previewableTracks.filter((track) => !excludedCorrectTrackIds.has(track.id));

  if (availableCorrectTracks.length === 0) {
    throw createAppError("All previewable tracks for this artist have already been used in this session.", {
      statusCode: 422,
      code: "CATALOG_EXHAUSTED",
      details: {
        distinctPreviewableTrackCount: previewableTracks.length,
        excludedCorrectTrackCount: excludedCorrectTrackIds.size
      }
    });
  }

  const correctTrack = randomItem(availableCorrectTracks, random);
  const distractors = shuffleArray(
    previewableTracks.filter((track) => track.id !== correctTrack.id),
    random
  ).slice(0, 3);

  const optionsList = shuffleArray(
    [correctTrack, ...distractors].map((track) => ({
      trackId: track.id,
      title: track.title,
      artworkUrl: track.artworkUrl
    })),
    random
  );

  return {
    questionId: crypto.randomUUID(),
    previewUrl: correctTrack.previewUrl!,
    correctTrack,
    options: optionsList
  };
}
