import type { ComponentType } from "react";

import type { GameMode } from "@/lib/game/modes";

import { ArcadeModePage } from "./arcade";
import { DailyModePage } from "./daily";
import { StandardModePage } from "./standard";
import { StreakModePage } from "./streak";

type LivePlayModeComponent = ComponentType;

const livePlayModeBySlug: Record<GameMode, LivePlayModeComponent> = {
  standard: StandardModePage,
  daily: DailyModePage,
  streak: StreakModePage,
  arcade: ArcadeModePage
};

export function getLivePlayModeComponent(mode: GameMode): LivePlayModeComponent {
  return livePlayModeBySlug[mode];
}
