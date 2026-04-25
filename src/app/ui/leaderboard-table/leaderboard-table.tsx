"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import type { LeaderboardMode, LeaderboardScore } from "@/lib/leaderboard/schemas";
import type { ApiErrorResponse, ApiSuccessResponse } from "@/types/api";

const leaderboardModes = [
  {
    label: "Health",
    mode: "health"
  },
  {
    label: "Timer",
    mode: "timer"
  }
] as const satisfies readonly {
  label: string;
  mode: LeaderboardMode;
}[];

type LeaderboardState = Record<
  LeaderboardMode,
  {
    error: string | null;
    isLoading: boolean;
    scores: LeaderboardScore[];
  }
>;

const initialLeaderboardState: LeaderboardState = {
  health: {
    error: null,
    isLoading: true,
    scores: []
  },
  timer: {
    error: null,
    isLoading: true,
    scores: []
  }
};

function getModeDescription(mode: LeaderboardMode) {
  return mode === "health" ? "Best scores before all hearts are gone." : "Best scores before the timer expires.";
}

function getInitials(value: string) {
  const words = value.trim().split(/\s+/).filter(Boolean);

  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }

  return value.replace(/[^a-zA-Z0-9]/g, "").slice(0, 2).toUpperCase() || "ME";
}

function getLeaderboardRowClassName(entry: LeaderboardScore) {
  const baseClassName = "leaderboard-table-row relative overflow-hidden border-b border-white/8 text-sm last:border-0";

  switch (entry.rank) {
    case 1:
      return `${baseClassName} leaderboard-table-gold border-[#facc15]/32`;
    case 2:
      return `${baseClassName} border-slate-200/24 bg-[linear-gradient(135deg,rgba(226,232,240,0.12),rgba(148,163,184,0.05),rgba(10,12,22,0.56))]`;
    case 3:
      return `${baseClassName} border-[#d99a63]/28 bg-[linear-gradient(135deg,rgba(217,154,99,0.14),rgba(125,92,255,0.05),rgba(10,12,22,0.56))]`;
    default:
      return `${baseClassName} ${entry.isCurrentUser ? "bg-[#7d5cff]/10 text-white" : "text-white/74"}`;
  }
}

function getLeaderboardTextClassName(rank?: number) {
  switch (rank) {
    case 1:
      return "text-[#ffe28a]";
    case 2:
      return "text-slate-50";
    case 3:
      return "text-[#e0a06a]";
    default:
      return "text-white/74";
  }
}

function getAvatarClassName(rank?: number) {
  const baseClassName = "grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full border text-xs font-bold";

  switch (rank) {
    case 1:
      return `${baseClassName} border-[#facc15]/42 bg-[#dca80d] text-white shadow-[0_0_18px_rgba(250,204,21,0.18)]`;
    case 2:
      return `${baseClassName} border-slate-200/34 bg-slate-200/14 text-slate-50`;
    case 3:
      return `${baseClassName} border-[#d99a63]/42 bg-[#d99a63]/16 text-[#e0a06a]`;
    default:
      return `${baseClassName} border-white/12 bg-[#7d5cff]/16 text-white/78`;
  }
}

export function LeaderboardTable() {
  const [leaderboards, setLeaderboards] = useState<LeaderboardState>(initialLeaderboardState);
  const [activeMode, setActiveMode] = useState<LeaderboardMode>("health");
  const activeModeConfig = leaderboardModes.find(({ mode }) => mode === activeMode) ?? leaderboardModes[0];
  const activeLeaderboard = leaderboards[activeModeConfig.mode];

  useEffect(() => {
    let isCancelled = false;

    async function loadLeaderboard(mode: LeaderboardMode) {
      try {
        const response = await fetch(`/api/leaderboard/scores?mode=${mode}&limit=25`, {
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
          setLeaderboards((current) => ({
            ...current,
            [mode]: {
              error: null,
              isLoading: false,
              scores: payload.data
            }
          }));
        }
      } catch (error) {
        if (!isCancelled) {
          setLeaderboards((current) => ({
            ...current,
            [mode]: {
              error: error instanceof Error ? error.message : "Could not load leaderboard.",
              isLoading: false,
              scores: []
            }
          }));
        }
      }
    }

    leaderboardModes.forEach(({ mode }) => {
      void loadLeaderboard(mode);
    });

    return () => {
      isCancelled = true;
    };
  }, []);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05060d] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(125,92,255,0.22),transparent_28rem),radial-gradient(circle_at_80%_10%,rgba(45,212,168,0.13),transparent_24rem),linear-gradient(180deg,#070810_0%,#090b16_48%,#05060d_100%)]" />
      <div className="relative mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <Link
            className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/6 px-4 py-2 text-sm font-medium text-white/74 backdrop-blur transition hover:bg-white/10"
            href="/"
          >
            <ArrowLeft size={16} />
            Home
          </Link>
          <Link
            className="inline-flex items-center justify-center rounded-full bg-[#7d5cff] px-4 py-2 text-sm font-semibold text-white shadow-[0_18px_42px_rgba(125,92,255,0.35)] transition hover:-translate-y-0.5 hover:bg-[#8b6bff]"
            href="/play/leaderboard"
          >
            Play Leaderboard
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-4xl font-semibold tracking-[-0.05em] text-white sm:text-5xl">Leaderboard</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/58">
            Anyone can view the leaderboard, but you need to be logged in to save a ranked score.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {leaderboardModes.map(({ label, mode }) => {
              const isActive = activeMode === mode;

              return (
                <button
                  aria-pressed={isActive}
                  className={`inline-flex items-center justify-center rounded-full border px-4 py-2 text-sm font-semibold backdrop-blur transition ${
                    isActive
                      ? "border-[#8d78ff]/42 bg-[#7d5cff]/24 text-[#f0edff] shadow-[0_14px_34px_rgba(125,92,255,0.18)]"
                      : "border-white/12 bg-white/6 text-white/66 hover:bg-white/10 hover:text-white"
                  }`}
                  key={mode}
                  onClick={() => setActiveMode(mode)}
                  type="button"
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <section className="overflow-hidden rounded-[1.8rem] border border-white/10 bg-white/[0.055] shadow-[0_24px_80px_rgba(5,5,20,0.35)] backdrop-blur-xl">
          <div className="border-b border-white/10 px-5 py-5">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-white/38">{activeModeConfig.label} Mode</p>
            <p className="mt-2 text-sm leading-6 text-white/58">{getModeDescription(activeModeConfig.mode)}</p>
          </div>

          {activeLeaderboard.isLoading ? (
            <p className="px-5 py-8 text-sm text-white/58">Loading scores...</p>
          ) : activeLeaderboard.error ? (
            <p className="m-5 rounded-2xl border border-rose-400/20 bg-rose-500/12 px-4 py-3 text-sm text-rose-50">
              {activeLeaderboard.error}
            </p>
          ) : activeLeaderboard.scores.length === 0 ? (
            <p className="px-5 py-8 text-sm text-white/58">No saved scores yet.</p>
          ) : (
            <div className="leaderboard-table-scroll overflow-x-auto overflow-y-hidden">
              <table className="w-full min-w-[34rem] border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/10 text-xs font-bold uppercase tracking-[0.18em] text-white/38">
                    <th className="px-5 py-3">Rank</th>
                    <th className="px-5 py-3">User</th>
                    <th className="px-5 py-3 text-center">Score</th>
                    <th className="px-5 py-3 text-center">Accuracy</th>
                    <th className="px-5 py-3 text-center">Rounds</th>
                  </tr>
                </thead>
                <tbody>
                  {activeLeaderboard.scores.map((entry) => (
                    <tr className={getLeaderboardRowClassName(entry)} key={entry.id}>
                      <td className={`relative z-10 px-5 py-4 font-bold ${getLeaderboardTextClassName(entry.rank)}`}>
                        #{entry.rank}
                      </td>
                      <td className={`relative z-10 px-5 py-4 font-semibold ${getLeaderboardTextClassName(entry.rank)}`}>
                        <span className="flex min-w-0 items-center gap-3">
                          <span className={getAvatarClassName(entry.rank)} aria-hidden="true">
                            {entry.avatarUrl ? (
                              <img alt="" className="h-full w-full object-cover" src={entry.avatarUrl} />
                            ) : (
                              getInitials(entry.displayName)
                            )}
                          </span>
                          <span className="min-w-0 truncate">{entry.displayName}</span>
                        </span>
                      </td>
                      <td className={`relative z-10 px-5 py-4 text-center font-semibold ${getLeaderboardTextClassName(entry.rank)}`}>
                        {entry.score}
                      </td>
                      <td className={`relative z-10 px-5 py-4 text-center ${getLeaderboardTextClassName(entry.rank)}`}>
                        {entry.accuracy}%
                      </td>
                      <td className={`relative z-10 px-5 py-4 text-center ${getLeaderboardTextClassName(entry.rank)}`}>
                        {entry.roundsPlayed}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
