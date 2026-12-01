import { AudioLines, Disc3, Sparkles } from "lucide-react";
import { useEffect, useRef } from "react";

import type { NormalizedArtist } from "@/lib/providers/types";

import {
  PLAY_MODE_EMPTY_STATE_CLASSNAME,
  PLAY_MODE_PRIMARY_ACTION_CLASSNAME,
  PLAY_MODE_SECONDARY_ACTION_CLASSNAME,
  PLAY_MODE_SECTION_EYEBROW_CLASSNAME
} from "../class-names";
import type { AnswerPayload, PlayModeConfig, QuestionOption, QuestionPayload } from "../types";

type LiveBoardPanelProps = {
  config: PlayModeConfig;
  selectedArtist: NormalizedArtist | null;
  selectedArtistName: string;
  selectedArtistImageUrl?: string;
  question: QuestionPayload | null;
  answer: AnswerPayload | null;
  correctOption: QuestionOption | null;
  selectedTrackId: string | null;
  errorMessage: string | null;
  isLoadingQuestion: boolean;
  isSubmittingAnswer: boolean;
  isGameOver: boolean;
  hasReachedTargetScore: boolean;
  isCatalogExhausted: boolean;
  isOutOfLives: boolean;
  isTimerExpired: boolean;
  roundsPlayed: number;
  liveRoundNumber: number;
  score: number;
  startingLives: number | null;
  targetScore: number;
  timerDurationSeconds: number | null;
  artistKnowledgePercentage: number;
  catalogProgress: string;
  isAdvanceDisabled: boolean;
  advanceActionLabel: string;
  shouldShowAdvanceSparkles: boolean;
  leaderboardSaveMessage?: string | null;
  onSelectTrack: (trackId: string) => void;
  onAdvance: () => void;
};

export function LiveBoardPanel({
  config,
  selectedArtist,
  selectedArtistName,
  selectedArtistImageUrl,
  question,
  answer,
  correctOption,
  selectedTrackId,
  errorMessage,
  isLoadingQuestion,
  isSubmittingAnswer,
  isGameOver,
  hasReachedTargetScore,
  isCatalogExhausted,
  isOutOfLives,
  isTimerExpired,
  roundsPlayed,
  liveRoundNumber,
  score,
  startingLives,
  targetScore,
  timerDurationSeconds,
  artistKnowledgePercentage,
  catalogProgress,
  isAdvanceDisabled,
  advanceActionLabel,
  shouldShowAdvanceSparkles,
  leaderboardSaveMessage,
  onSelectTrack,
  onAdvance
}: LiveBoardPanelProps) {
  const previewClipRef = useRef<HTMLDivElement | null>(null);
  const previousQuestionIdRef = useRef<string | null>(null);
  const isTimerGameOver = isTimerExpired && !isCatalogExhausted;
  const isHealthGameOver = isOutOfLives;
  const hasScoreTarget = targetScore > 0;

  useEffect(() => {
    if (!question) {
      return;
    }

    const previousQuestionId = previousQuestionIdRef.current;
    previousQuestionIdRef.current = question.questionId;

    if (!previousQuestionId || previousQuestionId === question.questionId) {
      return;
    }

    if (!window.matchMedia("(max-width: 767px)").matches) {
      return;
    }

    window.requestAnimationFrame(() => {
      previewClipRef.current?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start"
      });
    });
  }, [question]);

  function getOptionClassName(option: QuestionOption) {
    const baseClassName =
      "group relative overflow-hidden rounded-[1.65rem] border px-4 py-4 text-left transition duration-300 disabled:cursor-not-allowed disabled:opacity-75";

    if (!answer) {
      if (option.trackId === selectedTrackId) {
        return `${baseClassName} border-[#8d78ff]/60 bg-[linear-gradient(135deg,rgba(125,92,255,0.18),rgba(19,23,42,0.96),rgba(45,212,168,0.08))] shadow-[0_0_0_1px_rgba(141,120,255,0.38),0_0_32px_rgba(125,92,255,0.26),0_20px_48px_rgba(125,92,255,0.18)]`;
      }

      return `${baseClassName} border-white/10 bg-white/[0.06] hover:-translate-y-1 hover:border-[#8d78ff]/35 hover:bg-white/[0.1]`;
    }

    if (option.trackId === answer.correctTrackId) {
      return `${baseClassName} border-emerald-400/30 bg-emerald-500/12 text-emerald-50`;
    }

    if (option.trackId === answer.selectedTrackId) {
      return `${baseClassName} border-rose-400/30 bg-rose-500/12 text-rose-50`;
    }

    return `${baseClassName} border-white/8 bg-white/[0.03] text-white/48`;
  }

  function getOptionMetaCopy(option: QuestionOption) {
    if (!answer) {
      if (option.trackId === selectedTrackId) {
        return "Selected answer";
      }

      return "Lock your answer";
    }

    if (option.trackId === answer.correctTrackId) {
      return "Correct answer";
    }

    if (option.trackId === answer.selectedTrackId) {
      return "Your pick";
    }

    return "Round closed";
  }

  function getOptionStatusCopy(option: QuestionOption) {
    if (!answer) {
      if (option.trackId === selectedTrackId) {
        return "Selected";
      }

      return "Lock in";
    }

    if (option.trackId === answer.correctTrackId) {
      return answer.correct ? "Correct" : "Reveal";
    }

    if (option.trackId === answer.selectedTrackId) {
      return "Missed";
    }

    return "Closed";
  }

  return (
    <section className="min-h-168 border-t border-white/10 pt-6 xl:h-full xl:min-h-0 xl:border-t-0 xl:border-l xl:pl-8 xl:pt-0">
      <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <p className={PLAY_MODE_SECTION_EYEBROW_CLASSNAME}>{config.boardStepLabel}</p>
          {selectedArtist ? (
            <>
              <h2 className="mt-2 text-[2rem] font-semibold tracking-[-0.05em] text-white">{selectedArtist.name}</h2>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-white/58">
                {config.liveBoardRoundCopy(liveRoundNumber, selectedArtist.name)}
              </p>
            </>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm font-medium text-white/72">
            {config.providerBadgeLabel}
          </span>
        </div>
      </div>

      {errorMessage ? (
        <div className="mb-4 flex items-start gap-3 rounded-[1.5rem] border border-rose-400/20 bg-rose-500/12 px-4 py-4 text-rose-50">
          <strong className="font-semibold">Error.</strong>
          <span>{errorMessage}</span>
        </div>
      ) : null}

      {isGameOver ? (
        <div className="mb-4 flex items-start gap-3 rounded-[1.5rem] border border-emerald-400/20 bg-emerald-500/12 px-4 py-4 text-emerald-50">
          <div>
            <strong className="font-semibold">
              {isTimerGameOver
                ? "Time up."
                : isHealthGameOver
                  ? "Out of hearts."
                  : hasReachedTargetScore
                    ? "Run complete."
                    : "Catalog exhausted."}
            </strong>{" "}
            <span>
              {isTimerGameOver
                ? `You got ${score} correct in ${roundsPlayed} rounds before the clock ran out.`
                : isHealthGameOver
                  ? `You lost all ${startingLives ?? 3} hearts after ${roundsPlayed} rounds.`
                  : hasReachedTargetScore
                    ? hasScoreTarget
                      ? `You reached ${targetScore} correct answers in ${roundsPlayed} rounds.`
                      : `You reached ${targetScore} points in ${roundsPlayed} rounds.`
                    : `You played every previewable song in this session across ${roundsPlayed} rounds.`}
            </span>
            {leaderboardSaveMessage ? <p className="mt-2 text-sm text-emerald-50/78">{leaderboardSaveMessage}</p> : null}
          </div>
        </div>
      ) : null}

      {!selectedArtist ? (
        <div className={PLAY_MODE_EMPTY_STATE_CLASSNAME}>
          <div>
            <Disc3 className="mx-auto text-white/28" size={42} />
            <p className="mt-4 max-w-xl text-lg leading-8 text-white/54">{config.liveBoardEmptyStateCopy}</p>
          </div>
        </div>
      ) : null}

      {selectedArtist && isLoadingQuestion ? (
        <div className={PLAY_MODE_EMPTY_STATE_CLASSNAME}>
          <div>
            <div className="mx-auto flex items-end justify-center gap-2">
              {Array.from({ length: 6 }).map((_, index) => (
                <span
                  className="play-mode-eq-bar block w-2 rounded-full bg-[#8d78ff]"
                  key={index}
                  style={{
                    animationDelay: `${index * 120}ms`,
                    height: `${18 + (index % 3) * 12}px`
                  }}
                />
              ))}
            </div>
            <p className="mt-5 max-w-xl text-lg leading-8 text-white/54">{config.loadingQuestionCopy(selectedArtistName)}</p>
          </div>
        </div>
      ) : null}

      {question ? (
        <div className="@container grid min-w-0 gap-4">
          <div
            className="play-mode-sheen relative scroll-mt-4 overflow-hidden rounded-[1.9rem] border border-white/10 bg-[linear-gradient(135deg,rgba(125,92,255,0.18),rgba(11,15,28,0.96),rgba(45,212,168,0.12))] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
            ref={previewClipRef}
          >
            <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-52 overflow-hidden lg:block">
              {selectedArtistImageUrl ? (
                <>
                  <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,12,22,0.96)_0%,rgba(10,12,22,0.42)_42%,rgba(10,12,22,0.88)_100%)]" />
                  <img
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full object-cover opacity-30 mix-blend-screen"
                    src={selectedArtistImageUrl}
                  />
                </>
              ) : (
                <div className="grid h-full place-items-center">
                  <Disc3 className="text-white/16" size={120} />
                </div>
              )}
            </div>

            <div className="relative max-w-2xl">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className={PLAY_MODE_SECTION_EYEBROW_CLASSNAME}>{config.previewEyebrow}</p>
                  <h3 className="mt-2 text-3xl font-semibold tracking-[-0.05em] text-white">{config.previewTitle}</h3>
                  <p className="mt-2 text-sm leading-7 text-white/60">{config.previewDescription}</p>
                </div>
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/8 text-[#2dd4a8]">
                  <AudioLines size={20} />
                </div>
              </div>

              <div className="mt-6 flex items-end gap-1.5">
                {Array.from({ length: 7 }).map((_, index) => (
                  <span
                    className="play-mode-eq-bar block w-2 rounded-full bg-white/80"
                    key={index}
                    style={{
                      animationDelay: `${index * 120}ms`,
                      height: `${16 + ((index + 1) % 4) * 10}px`
                    }}
                  />
                ))}
              </div>

              <audio className="mt-6 w-full accent-[#7d5cff]" controls key={question.questionId} preload="none" src={question.previewUrl}>
                Your browser does not support audio playback.
              </audio>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:@min-[42rem]:grid-cols-2">
            {question.options.map((option, index) => (
              <button
                className={getOptionClassName(option)}
                disabled={Boolean(answer) || isSubmittingAnswer || isGameOver}
                key={option.trackId}
                onClick={() => onSelectTrack(option.trackId)}
                type="button"
              >
                <div className="flex items-center gap-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[1.2rem] border border-white/10 bg-[#0d1325]">
                    {option.artworkUrl ? (
                      <img
                        alt=""
                        aria-hidden="true"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        src={option.artworkUrl}
                      />
                    ) : (
                      <div className="grid h-full w-full place-items-center">
                        <Disc3 className="text-white/34" size={24} />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <span className="text-[0.68rem] font-bold uppercase tracking-[0.28em] text-white/40">Option {index + 1}</span>
                    <span className="mt-1 block wrap-anywhere text-lg font-semibold text-white">{option.title}</span>
                    <span className="mt-1 block text-sm text-white/54">{getOptionMetaCopy(option)}</span>
                  </div>

                  <span className="rounded-full border border-white/10 bg-white/6 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-white/62">
                    {getOptionStatusCopy(option)}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {answer ? (
            <div
              className={`rounded-[1.5rem] border px-4 py-4 ${
                answer.correct
                  ? "border-emerald-400/20 bg-emerald-500/12 text-emerald-50"
                  : "border-amber-400/20 bg-amber-500/12 text-amber-50"
              }`}
            >
              <strong className="font-semibold">{answer.correct ? "Correct." : "Not this time."}</strong>{" "}
              <span>
                {answer.correct
                  ? hasScoreTarget
                    ? `Correct answers: ${score}/${targetScore}.`
                    : `Correct answers: ${score}.`
                  : `Correct answer: ${correctOption?.title ?? answer.correctTrackId}.`}
              </span>
            </div>
          ) : null}

          {isGameOver ? (
            <div className="grid justify-items-center gap-6 rounded-[1.8rem] border border-white/10 bg-black/10 px-6 py-7 text-center">
              <div
                aria-label={`Artist knowledge score: ${artistKnowledgePercentage}%`}
                className="play-mode-score-pulse grid h-45 w-45 place-items-center rounded-full"
                role="img"
                style={{
                  background: `radial-gradient(circle, rgba(7,10,20,0.94) 56%, transparent 57%), conic-gradient(#2dd4a8 ${artistKnowledgePercentage}%, rgba(255,255,255,0.12) 0)`
                }}
              >
                <div className="grid h-32 w-32 place-items-center rounded-full border border-white/10 bg-[#090d19]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                  <div className="text-center">
                    <strong className="block text-4xl font-semibold tracking-[-0.06em] text-white">{artistKnowledgePercentage}%</strong>
                    <span className="mt-1 block text-xs font-bold uppercase tracking-[0.22em] text-white/45">Accuracy</span>
                  </div>
                </div>
              </div>

              <p className="max-w-3xl text-base leading-8 text-white/68">
                {isTimerGameOver
                  ? `You got ${score} correct in ${roundsPlayed} rounds before time ran out. Accuracy finished at ${artistKnowledgePercentage}%. Reset to start a new timer run.`
                  : isHealthGameOver
                    ? `You got ${score} correct before losing all ${startingLives ?? 3} hearts. Accuracy finished at ${artistKnowledgePercentage}%. Reset to start a new health run.`
                    : `You guessed ${score} out of ${roundsPlayed} songs correctly, which puts your artist knowledge score at ${artistKnowledgePercentage}%. Reset to spin up a new session.`}
              </p>
            </div>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-white/48">
              {selectedArtist ? `Catalog progress: ${catalogProgress}` : config.idleProgressCopy}
            </p>
            <button
              className={shouldShowAdvanceSparkles ? PLAY_MODE_PRIMARY_ACTION_CLASSNAME : isAdvanceDisabled ? PLAY_MODE_SECONDARY_ACTION_CLASSNAME : PLAY_MODE_PRIMARY_ACTION_CLASSNAME}
              disabled={isAdvanceDisabled}
              onClick={onAdvance}
              type="button"
            >
              {shouldShowAdvanceSparkles ? <Sparkles size={16} /> : <AudioLines size={16} />}
              {advanceActionLabel}
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
