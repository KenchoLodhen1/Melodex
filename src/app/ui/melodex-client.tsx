import type { GameMode } from "@/lib/game/modes";

import { getLivePlayModeComponent } from "@/app/ui/play-mode";

type MelodexClientProps = {
  mode: GameMode;
};

export function MelodexClient({ mode }: MelodexClientProps) {
  const LivePlayModePage = getLivePlayModeComponent(mode);

  return <LivePlayModePage />;
}
