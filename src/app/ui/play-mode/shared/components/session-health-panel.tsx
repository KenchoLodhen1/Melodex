import { Heart, HeartCrack } from "lucide-react";

import type { NormalizedArtist } from "@/lib/providers/types";

import { PLAY_MODE_METRIC_CARD_CLASSNAME, PLAY_MODE_PANEL_CLASSNAME } from "../class-names";
import type { PlayModeConfig } from "../types";

type SessionHealthPanelProps = {
  config: PlayModeConfig;
  selectedArtist: NormalizedArtist | null;
  score: number;
  targetScore: number;
  startingLives: number;
  livesRemaining: number;
  lastLostLifeIndex: number | null;
  lifeLossAnimationKey: number;
  artistKnowledgePercentage: number;
  catalogProgress: string;
  roundsPlayed: number;
};

export function SessionHealthPanel({
  config,
  selectedArtist,
  score,
  targetScore,
  startingLives,
  livesRemaining,
  lastLostLifeIndex,
  lifeLossAnimationKey,
  artistKnowledgePercentage,
  catalogProgress,
  roundsPlayed
}: SessionHealthPanelProps) {
  const hasScoreTarget = targetScore > 0;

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
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-rose-300/18 bg-rose-500/10 text-rose-300">
              <Heart fill="currentColor" size={20} />
            </span>
          </div>

          <div className="mt-8 grid justify-items-center gap-4">
            <div className="grid w-full justify-items-center rounded-[1.75rem] border border-white/10 bg-black/18 px-5 py-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
              <div
                className="grid w-full max-w-58 grid-cols-3 gap-3"
                aria-label={`${livesRemaining} of ${startingLives} hearts remaining`}
                role="img"
              >
                {Array.from({ length: startingLives }).map((_, index) => {
                  const isAlive = index < livesRemaining;
                  const didJustLose = !isAlive && index === lastLostLifeIndex;
                  const Icon = isAlive ? Heart : HeartCrack;

                  return (
                    <span
                      className={`grid aspect-square min-h-16 place-items-center rounded-[1.4rem] border ${
                        isAlive
                          ? "play-mode-heartbeat border-rose-300/24 bg-rose-500/12 text-rose-300 shadow-[0_0_36px_rgba(244,63,94,0.18)]"
                          : didJustLose
                            ? "play-mode-heart-lost border-rose-300/12 bg-white/[0.03] text-rose-200/42"
                            : "border-white/10 bg-white/[0.03] text-white/24"
                      }`}
                      key={`${index}-${didJustLose ? lifeLossAnimationKey : "heart"}`}
                    >
                      <Icon fill={isAlive ? "currentColor" : "none"} size={34} strokeWidth={2.2} />
                    </span>
                  );
                })}
              </div>
              <p className="mt-5 text-center text-sm font-semibold uppercase tracking-[0.22em] text-white/45">
                {livesRemaining} / {startingLives} hearts
              </p>
            </div>

            <div className="grid w-full gap-3">
              <div className="flex min-h-14 items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/4 px-5 py-4">
                <span className="text-sm text-white/58">Correct answers</span>
                <strong className="text-base font-semibold text-white">
                  {hasScoreTarget ? `${score}/${targetScore}` : score}
                </strong>
              </div>
              <div className="flex min-h-14 items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/4 px-5 py-4">
                <span className="text-sm text-white/58">Accuracy</span>
                <strong className="text-base font-semibold text-white">{artistKnowledgePercentage}%</strong>
              </div>
            </div>
          </div>

          <div className="mt-5 border-t border-white/10 pt-5">
            <div className="grid gap-3">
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
