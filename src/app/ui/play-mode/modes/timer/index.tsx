"use client";

import { PlayModeShell } from "../../shared/play-mode-shell";
import { DEFAULT_PLAY_MODE_BACKGROUND_BUBBLES } from "../../shared/default-background-bubbles";
import type { PlayModeConfig } from "../../shared/types";

const timerModeConfig: PlayModeConfig = {
  initialSearchQuery: "Taylor Swift",
  provider: "deezer",
  providerBadgeLabel: "Deezer previews",
  targetScore: 10,
  timerDurationSeconds: 180,
  searchStepLabel: "1. Find An Artist",
  boardStepLabel: "2. Live Board",
  searchFieldLabel: "Artist name",
  searchPlaceholder: "Search an artist",
  searchActionLabel: "Search",
  searchEmptyStateCopy: "Search for an artist to load a live round.",
  resetActionLabel: "Reset",
  sessionScoreLabel: "Timer",
  sessionIdleCopy: "Choose an artist to start the three-minute clock.",
  sessionActiveCopy: (artistName: string) => `Three minutes on ${artistName}`,
  liveBoardEmptyStateCopy: "Pick an artist from the search results to generate the first clip and start the run.",
  liveBoardRoundCopy: (roundNumber: number) => `Round ${roundNumber}. Get 10 correct answers before time runs out.`,
  loadingQuestionCopy: (artistName: string) => `Loading the next clip for ${artistName}...`,
  previewEyebrow: "Timer Clip",
  previewTitle: "Beat the clock.",
  previewDescription: "Three minutes. Get 10 correct answers before the clock runs out.",
  idleProgressCopy: "Search for an artist to start the timer.",
  confirmActionLabel: "Confirm",
  nextQuestionActionLabel: "Next Question",
  targetReachedActionLabel: "Target reached",
  timerExpiredActionLabel: "Time expired",
  catalogExhaustedActionLabel: "Catalog exhausted",
  backgroundBubbles: DEFAULT_PLAY_MODE_BACKGROUND_BUBBLES
};

export function TimerModePage() {
  return <PlayModeShell config={timerModeConfig} mode="timer" />;
}
