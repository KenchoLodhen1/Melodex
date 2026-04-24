"use client";

import { Clock, Heart } from "lucide-react";
import { useState } from "react";

import { PlayModeShell } from "../../shared/play-mode-shell";
import type { PlayModeConfig } from "../../shared/types";
import { healthModeConfig } from "../health/config";
import { timerModeConfig } from "../timer/config";

function makeLeaderboardConfig(config: PlayModeConfig, overrides: Partial<PlayModeConfig>): PlayModeConfig {
  const { targetScore: _targetScore, ...configWithoutTarget } = config;

  return {
    ...configWithoutTarget,
    ...overrides,
    questionSource: "leaderboard-random"
  };
}

const leaderboardModeConfigBySlug = {
  health: makeLeaderboardConfig(healthModeConfig, {
    searchStepLabel: "1. Ranked Health",
    searchActionLabel: "Start Health Run",
    searchEmptyStateCopy: "Three hearts. Keep climbing through random popular clips.",
    sessionScoreLabel: "Leaderboard Health",
    sessionIdleCopy: "Start a ranked health run.",
    sessionActiveCopy: (artistName: string) => `Random clip from ${artistName}`,
    liveBoardEmptyStateCopy: "Start a ranked health run to load the first random clip.",
    liveBoardRoundCopy: (roundNumber: number) => `Round ${roundNumber}. Keep going until the hearts run out.`,
    previewEyebrow: "Ranked Health Clip",
    previewTitle: "Protect the run.",
    previewDescription: "No target score. Every correct answer pushes the run higher.",
    idleProgressCopy: "Start a ranked health run.",
    targetReachedActionLabel: undefined
  }),
  timer: makeLeaderboardConfig(timerModeConfig, {
    searchStepLabel: "1. Ranked Timer",
    searchActionLabel: "Start Timer Run",
    searchEmptyStateCopy: "Three minutes. Push the score through random popular clips.",
    sessionScoreLabel: "Leaderboard Timer",
    sessionIdleCopy: "Start a ranked timer run.",
    sessionActiveCopy: (artistName: string) => `Random clip from ${artistName}`,
    liveBoardEmptyStateCopy: "Start a ranked timer run to load the first random clip.",
    liveBoardRoundCopy: (roundNumber: number) => `Round ${roundNumber}. Keep scoring until the clock runs out.`,
    previewEyebrow: "Ranked Timer Clip",
    previewTitle: "Beat the clock.",
    previewDescription: "No target score. Keep stacking correct answers before time expires.",
    idleProgressCopy: "Start a ranked timer run.",
    targetReachedActionLabel: undefined
  })
} as const;

type LeaderboardPlayableMode = keyof typeof leaderboardModeConfigBySlug;

const leaderboardModeTabs = [
  {
    slug: "health",
    label: "Health",
    icon: Heart
  },
  {
    slug: "timer",
    label: "Timer",
    icon: Clock
  }
] as const satisfies readonly {
  slug: LeaderboardPlayableMode;
  label: string;
  icon: typeof Heart;
}[];

function getModeTabClassName(isActive: boolean) {
  return `inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold backdrop-blur transition ${
    isActive
      ? "border-[#8d78ff]/42 bg-[#7d5cff]/24 text-[#f0edff] shadow-[0_14px_34px_rgba(125,92,255,0.18)]"
      : "border-white/12 bg-white/6 text-white/66 hover:bg-white/10 hover:text-white"
  }`;
}

export function LeaderboardModePage() {
  const [activeMode, setActiveMode] = useState<LeaderboardPlayableMode>("health");
  const activeConfig = leaderboardModeConfigBySlug[activeMode];

  return (
    <PlayModeShell
      config={activeConfig}
      key={activeMode}
      mode={activeMode}
      modeNavigation={leaderboardModeTabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeMode === tab.slug;

        return (
          <button
            aria-pressed={isActive}
            className={getModeTabClassName(isActive)}
            key={tab.slug}
            onClick={() => setActiveMode(tab.slug)}
            type="button"
          >
            <Icon size={16} />
            {tab.label}
          </button>
        );
      })}
    />
  );
}
