"use client";

import { PlayModeShell } from "../../shared/play-mode-shell";
import { DEFAULT_PLAY_MODE_BACKGROUND_BUBBLES } from "../../shared/default-background-bubbles";
import type { PlayModeConfig } from "../../shared/types";

const healthModeConfig: PlayModeConfig = {
  initialSearchQuery: "Taylor Swift",
  provider: "deezer",
  providerBadgeLabel: "Deezer previews",
  targetScore: 10,
  startingLives: 3,
  searchStepLabel: "1. Find An Artist",
  boardStepLabel: "2. Live Board",
  searchFieldLabel: "Artist name",
  searchPlaceholder: "Search an artist",
  searchActionLabel: "Search",
  searchEmptyStateCopy: "Search for an artist to load a live round.",
  resetActionLabel: "Reset",
  sessionScoreLabel: "Health",
  sessionIdleCopy: "Choose an artist to start with three hearts.",
  sessionActiveCopy: (artistName: string) => `Protect your hearts on ${artistName}`,
  liveBoardEmptyStateCopy: "Pick an artist from the search results to generate the first clip and start the run.",
  liveBoardRoundCopy: (roundNumber: number) => `Round ${roundNumber}. Lock the right song. Misses cost hearts.`,
  loadingQuestionCopy: (artistName: string) => `Loading the next clip for ${artistName}...`,
  previewEyebrow: "Health Clip",
  previewTitle: "Protect the run.",
  previewDescription: "Three hearts. One wrong answer burns one. Get 10 correct before your health runs out.",
  idleProgressCopy: "Search for an artist to start.",
  confirmActionLabel: "Confirm",
  nextQuestionActionLabel: "Next Question",
  targetReachedActionLabel: "Target reached",
  outOfLivesActionLabel: "Out of hearts",
  catalogExhaustedActionLabel: "Catalog exhausted",
  backgroundBubbles: DEFAULT_PLAY_MODE_BACKGROUND_BUBBLES
};

export function HealthModePage() {
  return <PlayModeShell config={healthModeConfig} mode="health" />;
}
