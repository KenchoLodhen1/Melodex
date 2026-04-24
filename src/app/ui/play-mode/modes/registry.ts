import type { ComponentType } from "react";

import type { GameMode } from "@/lib/game/modes";

import { HealthModePage } from "./health";
import { StandardModePage } from "./standard";
import { StreakModePage } from "./streak";
import { TimerModePage } from "./timer";

type LivePlayModeComponent = ComponentType;

const livePlayModeBySlug: Record<GameMode, LivePlayModeComponent> = {
  standard: StandardModePage,
  health: HealthModePage,
  streak: StreakModePage,
  timer: TimerModePage
};

export function getLivePlayModeComponent(mode: GameMode): LivePlayModeComponent {
  return livePlayModeBySlug[mode];
}
