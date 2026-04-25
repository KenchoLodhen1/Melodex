"use client";

import { AlertTriangle, Dices, RotateCcw, Trophy } from "lucide-react";
import { useEffect, useState } from "react";

import type { LeaderboardMode, LeaderboardScore } from "@/lib/leaderboard/schemas";
import type { NormalizedArtist } from "@/lib/providers/types";
import type { ApiErrorResponse, ApiSuccessResponse } from "@/types/api";

import {
  PLAY_MODE_PRIMARY_ACTION_CLASSNAME,
  PLAY_MODE_SECONDARY_ACTION_CLASSNAME,
  PLAY_MODE_SECTION_EYEBROW_CLASSNAME
} from "../class-names";
import type { PlayModeConfig } from "../types";

type LeaderboardRandomPanelProps = {
  mode: LeaderboardMode;
  config: PlayModeConfig;
  selectedArtist: NormalizedArtist | null;
  isGameOver: boolean;
  isLoadingQuestion: boolean;
  questionLoaded: boolean;
  roundsPlayed: number;
  score: number;
  leaderboardRefreshKey: number;
  onReset: () => void;
  onStart: () => void | Promise<void>;
};

function getLeaderboardEntryClassName(entry: LeaderboardScore) {
  const baseClassName =
    "relative grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 overflow-hidden rounded-[1.25rem] border px-3 py-3";

  switch (entry.rank) {
    case 1:
      return `${baseClassName} leaderboard-rank-gold border-[#facc15]/55 bg-[linear-gradient(135deg,rgba(250,204,21,0.24),rgba(125,92,255,0.14),rgba(10,12,22,0.84))] shadow-[0_0_0_1px_rgba(250,204,21,0.12),0_16px_36px_rgba(250,204,21,0.14)]`;
    case 2:
      return `${baseClassName} border-slate-200/38 bg-[linear-gradient(135deg,rgba(226,232,240,0.18),rgba(148,163,184,0.08),rgba(10,12,22,0.82))] shadow-[0_0_0_1px_rgba(226,232,240,0.08)]`;
    case 3:
      return `${baseClassName} border-[#d99a63]/42 bg-[linear-gradient(135deg,rgba(217,154,99,0.18),rgba(125,92,255,0.08),rgba(10,12,22,0.82))] shadow-[0_0_0_1px_rgba(217,154,99,0.08)]`;
    default:
      return `${baseClassName} ${entry.isCurrentUser ? "border-[#8d78ff]/36 bg-[#7d5cff]/12" : "border-white/10 bg-white/4"}`;
  }
}

function getLeaderboardRankClassName(rank?: number) {
  switch (rank) {
    case 1:
      return "text-[#ffe28a]";
    case 2:
      return "text-slate-100";
    case 3:
      return "text-[#e0a06a]";
    default:
      return "text-white/50";
  }
}

function getLeaderboardScoreClassName(rank?: number) {
  switch (rank) {
    case 1:
      return "text-[#ffe28a]";
    case 2:
      return "text-slate-50";
    case 3:
      return "text-[#e0a06a]";
    default:
      return "text-white";
  }
}

function getLeaderboardNameClassName(rank?: number) {
  switch (rank) {
    case 1:
      return "text-[#ffe28a]";
    case 2:
      return "text-slate-50";
    case 3:
      return "text-[#e0a06a]";
    default:
      return "text-white/86";
  }
}

export function LeaderboardRandomPanel({
  mode,
  config,
  selectedArtist,
  isGameOver,
  isLoadingQuestion,
  questionLoaded,
  roundsPlayed,
  score,
  leaderboardRefreshKey,
  onReset,
  onStart
}: LeaderboardRandomPanelProps) {
  const canStartRun = !questionLoaded || isGameOver;
  const [isRestartDialogOpen, setIsRestartDialogOpen] = useState(false);
  const [leaderboardScores, setLeaderboardScores] = useState<LeaderboardScore[]>([]);
  const [isLoadingLeaderboard, setIsLoadingLeaderboard] = useState(true);
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    async function loadLeaderboardScores() {
      setIsLoadingLeaderboard(true);
      setLeaderboardError(null);

      try {
        const response = await fetch(`/api/leaderboard/scores?mode=${mode}&limit=5`, {
          cache: "no-store"
        });
        const payload = (await response.json().catch(() => null)) as
          | ApiSuccessResponse<LeaderboardScore[]>
          | ApiErrorResponse
          | null;

        if (!response.ok) {
          throw new Error(payload && "error" in payload ? payload.error.message : "Could not load leaderboard.");
        }

        if (!payload || !("data" in payload)) {
          throw new Error("The server returned an invalid leaderboard response.");
        }

        if (!isCancelled) {
          setLeaderboardScores(payload.data);
        }
      } catch (error) {
        if (!isCancelled) {
          setLeaderboardScores([]);
          setLeaderboardError(error instanceof Error ? error.message : "Could not load leaderboard.");
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingLeaderboard(false);
        }
      }
    }

    void loadLeaderboardScores();

    return () => {
      isCancelled = true;
    };
  }, [leaderboardRefreshKey, mode]);

  function confirmRestart() {
    setIsRestartDialogOpen(false);
    onReset();
  }

  return (
    <>
      <aside className="pb-6 xl:h-full xl:pb-0 xl:pr-8">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <p className={PLAY_MODE_SECTION_EYEBROW_CLASSNAME}>{config.searchStepLabel}</p>
          </div>
          <button className={PLAY_MODE_SECONDARY_ACTION_CLASSNAME} onClick={() => setIsRestartDialogOpen(true)} type="button">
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

          <div className="border-t border-white/10 pt-4">
            <div className="mb-3 flex items-center justify-between text-xs font-bold uppercase tracking-[0.22em] text-white/38">
              <span>Top Scores</span>
              <span>{mode === "health" ? "Health" : "Timer"}</span>
            </div>

            {isLoadingLeaderboard ? (
              <p className="rounded-[1.35rem] border border-white/10 bg-white/4 px-4 py-3 text-sm text-white/52">Loading leaderboard...</p>
            ) : leaderboardError ? (
              <p className="rounded-[1.35rem] border border-rose-400/20 bg-rose-500/12 px-4 py-3 text-sm text-rose-50">
                {leaderboardError}
              </p>
            ) : leaderboardScores.length === 0 ? (
              <p className="rounded-[1.35rem] border border-dashed border-white/10 bg-white/4 px-4 py-3 text-sm text-white/52">
                No saved scores yet.
              </p>
            ) : (
              <div className="grid gap-2">
                {leaderboardScores.map((entry) => (
                  <div className={getLeaderboardEntryClassName(entry)} key={entry.id}>
                    <span className={`relative z-10 text-sm font-bold ${getLeaderboardRankClassName(entry.rank)}`}>
                      #{entry.rank}
                    </span>
                    <span className={`relative z-10 min-w-0 truncate text-sm font-semibold ${getLeaderboardNameClassName(entry.rank)}`}>
                      {entry.displayName}
                    </span>
                    <strong className={`relative z-10 text-base font-semibold ${getLeaderboardScoreClassName(entry.rank)}`}>
                      {entry.score}
                    </strong>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </aside>

      {isRestartDialogOpen ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/68 px-4 backdrop-blur-sm" role="presentation">
          <div
            aria-labelledby="leaderboard-restart-title"
            aria-modal="true"
            className="w-full max-w-md rounded-[1.6rem] border border-white/12 bg-[#080b15] p-5 text-white shadow-[0_24px_90px_rgba(0,0,0,0.5)]"
            role="dialog"
          >
            <div className="flex items-start gap-4">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-amber-300/20 bg-amber-400/10 text-amber-200">
                <AlertTriangle size={20} />
              </span>
              <div>
                <h2 className="text-xl font-semibold tracking-[-0.04em]" id="leaderboard-restart-title">
                  Restart this run?
                </h2>
                <p className="mt-2 text-sm leading-6 text-white/62">
                  Restarting will discard this leaderboard run. Your current score will not be saved or counted.
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button className={PLAY_MODE_SECONDARY_ACTION_CLASSNAME} onClick={() => setIsRestartDialogOpen(false)} type="button">
                Keep Playing
              </button>
              <button className={PLAY_MODE_PRIMARY_ACTION_CLASSNAME} onClick={confirmRestart} type="button">
                Restart Run
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
