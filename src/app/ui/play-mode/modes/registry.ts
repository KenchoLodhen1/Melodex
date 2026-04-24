import type { ComponentType } from "react";

import type { GameMode } from "@/lib/game/modes";

import { HealthModePage } from "./health";
import { LeaderboardModePage } from "./leaderboard";
import { StandardModePage } from "./standard";
import { TimerModePage } from "./timer";

type LivePlayModeComponent = ComponentType;

const livePlayModeBySlug: Record<GameMode, LivePlayModeComponent> = {
  standard: StandardModePage,
  health: HealthModePage,
  leaderboard: LeaderboardModePage,
  timer: TimerModePage
};

export function getLivePlayModeComponent(mode: GameMode): LivePlayModeComponent {
  return livePlayModeBySlug[mode];
}
