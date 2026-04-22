"use client";

import { PlayModeShell } from "../../shared/play-mode-shell";
import { DEFAULT_PLAY_MODE_BACKGROUND_BUBBLES } from "../../shared/default-background-bubbles";
import type { PlayModeConfig } from "../../shared/types";

const standardModeConfig: PlayModeConfig = {
  initialSearchQuery: "Taylor Swift",
  provider: "deezer",
  providerBadgeLabel: "Deezer previews",
  targetScore: 10,
  searchStepLabel: "1. Find An Artist",
  boardStepLabel: "2. Live Board",
  searchFieldLabel: "Artist name",
  searchPlaceholder: "Search an artist",
  searchActionLabel: "Search",
  searchEmptyStateCopy: "Search for an artist to load a live round.",
  resetActionLabel: "Reset",
  sessionScoreLabel: "Session score",
  sessionIdleCopy: "Choose an artist to start a run.",
  sessionActiveCopy: (artistName: string) => `Now playing ${artistName}`,
  liveBoardEmptyStateCopy: "Pick an artist from the search results to generate the first clip and start the run.",
  liveBoardRoundCopy: (roundNumber: number) => `Round ${roundNumber}. Listen to the preview, trust the read, and lock the correct song.`,
  loadingQuestionCopy: (artistName: string) => `Loading the next clip for ${artistName}...`,
  previewEyebrow: "Preview Clip",
  previewTitle: "Listen and name the song.",
  previewDescription: "Preview-only round. No timer pressure, just the clip and the call.",
  idleProgressCopy: "Search for an artist to start.",
  confirmActionLabel: "Confirm",
  nextQuestionActionLabel: "Next Question",
  targetReachedActionLabel: "Target reached",
  catalogExhaustedActionLabel: "Catalog exhausted",
  backgroundBubbles: DEFAULT_PLAY_MODE_BACKGROUND_BUBBLES
};

export function StandardModePage() {
  return <PlayModeShell config={standardModeConfig} mode="standard" />;
}
