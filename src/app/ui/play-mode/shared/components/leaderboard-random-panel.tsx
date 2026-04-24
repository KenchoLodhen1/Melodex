import { Dices, RotateCcw, Trophy } from "lucide-react";

import type { NormalizedArtist } from "@/lib/providers/types";

import {
  PLAY_MODE_PRIMARY_ACTION_CLASSNAME,
  PLAY_MODE_SECONDARY_ACTION_CLASSNAME,
  PLAY_MODE_SECTION_EYEBROW_CLASSNAME
} from "../class-names";
import type { PlayModeConfig } from "../types";

type LeaderboardRandomPanelProps = {
  config: PlayModeConfig;
  selectedArtist: NormalizedArtist | null;
  isGameOver: boolean;
  isLoadingQuestion: boolean;
  questionLoaded: boolean;
  roundsPlayed: number;
  score: number;
  onReset: () => void;
  onStart: () => void | Promise<void>;
};

export function LeaderboardRandomPanel({
  config,
  selectedArtist,
  isGameOver,
  isLoadingQuestion,
  questionLoaded,
  roundsPlayed,
  score,
  onReset,
  onStart
}: LeaderboardRandomPanelProps) {
  const canStartRun = !questionLoaded || isGameOver;

  return (
    <aside className="pb-6 xl:h-full xl:pb-0 xl:pr-8">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className={PLAY_MODE_SECTION_EYEBROW_CLASSNAME}>{config.searchStepLabel}</p>
        </div>
        <button className={PLAY_MODE_SECONDARY_ACTION_CLASSNAME} onClick={onReset} type="button">
          <RotateCcw size={16} />
          {config.resetActionLabel}
        </button>
      </div>

      <div className="grid gap-4 rounded-[1.8rem] border border-white/10 bg-black/18 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
        <div className="flex items-start gap-4">
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#8d78ff]/24 bg-[#7d5cff]/14 text-[#ece8ff]">
            <Trophy size={20} />
          </span>
          <div className="min-w-0">
            <h2 className="text-xl font-semibold tracking-[-0.04em] text-white">
              {selectedArtist ? selectedArtist.name : "Leaderboard run"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-white/58">
              {selectedArtist ? config.sessionActiveCopy(selectedArtist.name) : config.searchEmptyStateCopy}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-[1.35rem] border border-white/10 bg-white/4 px-4 py-3">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-white/38">Correct</span>
            <strong className="mt-2 block text-2xl font-semibold tracking-[-0.05em] text-white">{score}</strong>
          </div>
          <div className="rounded-[1.35rem] border border-white/10 bg-white/4 px-4 py-3">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-white/38">Rounds</span>
            <strong className="mt-2 block text-2xl font-semibold tracking-[-0.05em] text-white">{roundsPlayed}</strong>
          </div>
        </div>

        {canStartRun ? (
          <button className={PLAY_MODE_PRIMARY_ACTION_CLASSNAME} disabled={isLoadingQuestion} onClick={onStart} type="button">
            <Dices size={16} />
            {isLoadingQuestion ? "Loading..." : isGameOver ? "New Run" : config.searchActionLabel}
          </button>
        ) : null}
      </div>
    </aside>
  );
}
