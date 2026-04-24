import { Target } from "lucide-react";
import type { CSSProperties } from "react";

import type { NormalizedArtist } from "@/lib/providers/types";

import { PLAY_MODE_METRIC_CARD_CLASSNAME, PLAY_MODE_PANEL_CLASSNAME } from "../class-names";
import type { PlayModeConfig } from "../types";

type SessionScorePanelProps = {
  config: PlayModeConfig;
  selectedArtist: NormalizedArtist | null;
  score: number;
  targetScore: number;
  scorePercentage: number;
  songsRemaining: number | null;
  artistKnowledgePercentage: number;
  catalogProgress: string;
  roundsPlayed: number;
  scoreRingStyle: CSSProperties;
};

export function SessionScorePanel({
  config,
  selectedArtist,
  score,
  targetScore,
  scorePercentage,
  songsRemaining,
  artistKnowledgePercentage,
  catalogProgress,
  roundsPlayed,
  scoreRingStyle
}: SessionScorePanelProps) {
  return (
    <section className={`${PLAY_MODE_PANEL_CLASSNAME} order-2 w-full xl:h-full xl:max-w-88`}>
      <div className="w-full">
        <div
          className={`${PLAY_MODE_METRIC_CARD_CLASSNAME} play-mode-panel-float rounded-[1.9rem] bg-[#070b16]/80 p-6`}
          style={{ animationDelay: "0.9s" }}
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-white/45">{config.sessionScoreLabel}</p>
              <p className="mt-2 text-base text-white/58">
                {selectedArtist ? config.sessionActiveCopy(selectedArtist.name) : config.sessionIdleCopy}
              </p>
            </div>
            <Target className="text-[#2dd4a8]" size={22} />
          </div>

          <div className="mt-8 grid justify-items-center gap-5">
            <div
              aria-label={`Score progress: ${scorePercentage}%`}
              className="play-mode-score-pulse grid h-45 w-45 place-items-center rounded-full"
              role="img"
              style={scoreRingStyle}
            >
              <div className="grid h-32 w-32 place-items-center rounded-full border border-white/10 bg-[#090d19]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                <div className="text-center">
                  <strong className="block text-4xl font-semibold tracking-[-0.06em] text-white">
                    {score}
                    <span className="text-white/45">/{targetScore}</span>
                  </strong>
                  <span className="mt-1 block text-xs font-bold uppercase tracking-[0.22em] text-white/45">Score</span>
                </div>
              </div>
            </div>

            <div className="grid w-full gap-3">
              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/4 px-4 py-3">
                <span className="text-sm text-white/58">Fresh clips left</span>
                <strong className="text-base font-semibold text-white">{songsRemaining ?? "--"}</strong>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/4 px-4 py-3">
                <span className="text-sm text-white/58">Accuracy</span>
                <strong className="text-base font-semibold text-white">{artistKnowledgePercentage}%</strong>
              </div>
            </div>
          </div>

          <div className="mt-5 border-t border-white/10 pt-5">
            <div className="grid gap-3">
              <div className="rounded-[1.5rem] border border-white/10 bg-white/4 px-4 py-4">
                <span className="text-xs font-bold uppercase tracking-[0.24em] text-white/45">Target</span>
                <div className="mt-3 flex items-end gap-2">
                  <strong className="text-3xl font-semibold tracking-[-0.05em] text-white">{targetScore}</strong>
                  <span className="pb-1 text-sm text-white/54">points to win</span>
                </div>
              </div>

              <div className="rounded-[1.5rem] border border-white/10 bg-white/4 px-4 py-4">
                <span className="text-xs font-bold uppercase tracking-[0.24em] text-white/45">Rounds</span>
                <div className="mt-3 flex items-end gap-2">
                  <strong className="text-3xl font-semibold tracking-[-0.05em] text-white">{roundsPlayed}</strong>
                  <span className="pb-1 text-sm text-white/54">completed</span>
                </div>
              </div>

              <div className="rounded-[1.5rem] border border-white/10 bg-white/4 px-4 py-4">
                <span className="text-xs font-bold uppercase tracking-[0.24em] text-white/45">Catalog</span>
                <div className="mt-3 flex items-end gap-2">
                  <strong className="text-3xl font-semibold tracking-[-0.05em] text-white">{catalogProgress}</strong>
                  <span className="pb-1 text-sm text-white/54">clips loaded</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
