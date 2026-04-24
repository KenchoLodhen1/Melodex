import type { CSSProperties } from "react";

import type { PlayableGameMode } from "@/lib/game/modes";
import type { MusicProviderName, NormalizedArtist } from "@/lib/providers/types";

export type QuestionOption = {
  trackId: string;
  title: string;
  artworkUrl?: string;
};

export type QuestionPayload = {
  questionId: string;
  artistId: string;
  artist?: NormalizedArtist;
  mode: PlayableGameMode;
  provider: MusicProviderName;
  previewUrl: string;
  options: QuestionOption[];
  answerToken: string;
  totalPlayableTrackCount: number;
};

export type AnswerPayload = {
  questionId: string;
  correct: boolean;
  selectedTrackId: string;
  correctTrackId: string;
  points: number;
};

export type SearchMeta = {
  provider: MusicProviderName;
  query: string;
  count: number;
};

export type PlayModeBackgroundBubble = {
  className: "play-mode-orb" | "play-mode-orb-alt";
  positionClassName: string;
  style?: CSSProperties;
};

export type PlayModeConfig = {
  questionSource?: "artist-search" | "leaderboard-random";
  initialSearchQuery: string;
  provider: MusicProviderName;
  providerBadgeLabel: string;
  targetScore?: number;
  timerDurationSeconds?: number;
  startingLives?: number;
  searchStepLabel: string;
  boardStepLabel: string;
  searchFieldLabel: string;
  searchPlaceholder: string;
  searchActionLabel: string;
  searchEmptyStateCopy: string;
  resetActionLabel: string;
  sessionScoreLabel: string;
  sessionIdleCopy: string;
  sessionActiveCopy: (artistName: string) => string;
  liveBoardEmptyStateCopy: string;
  liveBoardRoundCopy: (roundNumber: number, artistName: string) => string;
  loadingQuestionCopy: (artistName: string) => string;
  previewEyebrow: string;
  previewTitle: string;
  previewDescription: string;
  idleProgressCopy: string;
  confirmActionLabel: string;
  nextQuestionActionLabel: string;
  targetReachedActionLabel?: string;
  timerExpiredActionLabel?: string;
  outOfLivesActionLabel?: string;
  catalogExhaustedActionLabel: string;
  backgroundBubbles: readonly PlayModeBackgroundBubble[];
};
