"use client";

import {
  ArrowLeft,
  AudioLines,
  Disc3,
  RotateCcw,
  Search,
  Sparkles,
  Target
} from "lucide-react";
import Link from "next/link";
import { FormEvent, useMemo, useState, type CSSProperties } from "react";

import { getGameModeConfig, type GameMode } from "@/lib/game/modes";
import type { MusicProviderName, NormalizedArtist } from "@/lib/providers/types";
import type { ApiErrorResponse, ApiSuccessResponse } from "@/types/api";

const DEFAULT_PROVIDER: MusicProviderName = "deezer";
const TARGET_SCORE = 10;
const panelClassName =
  "relative overflow-hidden rounded-[2rem] border border-white/12 bg-white/[0.07] p-5 shadow-[0_24px_90px_rgba(3,6,20,0.45)] backdrop-blur-2xl xl:p-6";
const sectionEyebrowClassName = "text-[0.68rem] font-bold uppercase tracking-[0.34em] text-[#a79dff]";
const metricCardClassName =
  "rounded-[1.5rem] border border-white/10 bg-black/20 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]";
const emptyStateClassName =
  "grid min-h-[24rem] place-items-center rounded-[1.8rem] border border-dashed border-white/12 bg-black/10 px-6 text-center text-white/60";
const primaryActionClassName =
  "inline-flex items-center justify-center gap-2 rounded-2xl bg-[#7d5cff] px-5 py-3.5 text-base font-semibold text-white shadow-[0_18px_42px_rgba(125,92,255,0.28)] transition hover:-translate-y-0.5 hover:bg-[#8b6bff] disabled:cursor-not-allowed disabled:opacity-70";
const secondaryActionClassName =
  "inline-flex items-center justify-center gap-2 rounded-2xl border border-white/12 bg-white/[0.07] px-5 py-3.5 text-base font-semibold text-white/82 transition hover:-translate-y-0.5 hover:bg-white/[0.1] disabled:cursor-not-allowed disabled:opacity-70";

type QuestionOption = {
  trackId: string;
  title: string;
  artworkUrl?: string;
};

type QuestionPayload = {
  questionId: string;
  artistId: string;
  mode: GameMode;
  provider: MusicProviderName;
  previewUrl: string;
  options: QuestionOption[];
  answerToken: string;
  totalPlayableTrackCount: number;
};

type AnswerPayload = {
  questionId: string;
  correct: boolean;
  selectedTrackId: string;
  correctTrackId: string;
  points: number;
};

type SearchMeta = {
  provider: MusicProviderName;
  query: string;
  count: number;
};

async function requestJson<T, M = undefined>(url: string, init?: RequestInit): Promise<ApiSuccessResponse<T, M>> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers
    },
    cache: "no-store"
  });

  const payload = (await response.json().catch(() => null)) as
    | ApiSuccessResponse<T, M>
    | ApiErrorResponse
    | null;

  if (!response.ok) {
    throw new Error(payload && "error" in payload ? payload.error.message : "Request failed.");
  }

  if (!payload || !("data" in payload)) {
    throw new Error("The server returned an invalid response.");
  }

  return payload;
}

function getInitialSearchQuery() {
  return "Taylor Swift";
}

type MelodexClientProps = {
  mode: GameMode;
};

export function MelodexClient({ mode }: MelodexClientProps) {
  const activeMode = getGameModeConfig(mode);
  const [query, setQuery] = useState(getInitialSearchQuery);
  const [searchResults, setSearchResults] = useState<NormalizedArtist[]>([]);
  const [selectedArtist, setSelectedArtist] = useState<NormalizedArtist | null>(null);
  const [question, setQuestion] = useState<QuestionPayload | null>(null);
  const [answer, setAnswer] = useState<AnswerPayload | null>(null);
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingQuestion, setIsLoadingQuestion] = useState(false);
  const [isSubmittingAnswer, setIsSubmittingAnswer] = useState(false);
  const [roundsPlayed, setRoundsPlayed] = useState(0);
  const [score, setScore] = useState(0);
  const [seenQuestionTokens, setSeenQuestionTokens] = useState<string[]>([]);
  const [sessionTrackCount, setSessionTrackCount] = useState<number | null>(null);
  const [isCatalogComplete, setIsCatalogComplete] = useState(false);

  const hasReachedTargetScore = score >= TARGET_SCORE;
  const isCatalogExhausted = isCatalogComplete;
  const isGameOver = hasReachedTargetScore || isCatalogExhausted;
  const artistKnowledgePercentage = roundsPlayed > 0 ? Math.round((score / roundsPlayed) * 100) : 0;
  const scorePercentage = Math.min((score / TARGET_SCORE) * 100, 100);
  const selectedArtistName = selectedArtist?.name ?? "this artist";
  const selectedArtistImageUrl = selectedArtist?.imageUrl;
  const catalogProgress =
    sessionTrackCount === null
      ? "Not loaded"
      : `${Math.min(seenQuestionTokens.length, sessionTrackCount)} / ${sessionTrackCount}`;
  const songsRemaining = sessionTrackCount === null ? null : Math.max(sessionTrackCount - seenQuestionTokens.length, 0);
  const liveRoundNumber = roundsPlayed + (question || isLoadingQuestion ? 1 : 0);
  const correctTrackId = answer?.correctTrackId ?? null;
  const correctOption = useMemo(
    () => question?.options.find((option) => option.trackId === correctTrackId) ?? null,
    [correctTrackId, question?.options]
  );

  async function searchArtists(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      setErrorMessage("Enter an artist name to start.");
      return;
    }

    setIsSearching(true);
    setErrorMessage(null);

    try {
      const params = new URLSearchParams({
        q: trimmedQuery,
        provider: DEFAULT_PROVIDER
      });
      const response = await requestJson<NormalizedArtist[], SearchMeta>(`/api/artists/search?${params.toString()}`);

      setSearchResults(response.data);
      setSelectedArtist(null);
      setQuestion(null);
      setAnswer(null);
      setSelectedTrackId(null);
      setScore(0);
      setRoundsPlayed(0);
      setSeenQuestionTokens([]);
      setSessionTrackCount(null);
      setIsCatalogComplete(false);

      if (response.data.length === 0) {
        setErrorMessage(`No artists found for "${trimmedQuery}".`);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Artist search failed.");
    } finally {
      setIsSearching(false);
    }
  }

  async function loadQuestion(artist: NormalizedArtist) {
    const isNewArtistSession = selectedArtist?.id !== artist.id;

    if (!isNewArtistSession && isGameOver) {
      return;
    }

    const sessionTokens = isNewArtistSession ? [] : seenQuestionTokens;

    setSelectedArtist(artist);
    setQuestion(null);
    setAnswer(null);
    setSelectedTrackId(null);
    setErrorMessage(null);
    setIsLoadingQuestion(true);

    if (isNewArtistSession) {
      setRoundsPlayed(0);
      setScore(0);
      setSeenQuestionTokens([]);
      setSessionTrackCount(null);
      setIsCatalogComplete(false);
    }

    try {
      const params = new URLSearchParams({
        artistId: artist.id,
        mode,
        provider: DEFAULT_PROVIDER
      });
      for (const token of sessionTokens) {
        params.append("excludeAnswerToken", token);
      }
      const response = await requestJson<QuestionPayload>(`/api/game/question?${params.toString()}`);
      setQuestion(response.data);
      setSessionTrackCount(response.data.totalPlayableTrackCount);
      setIsCatalogComplete(false);
      setSelectedTrackId(null);
      setSeenQuestionTokens((current) =>
        current.includes(response.data.answerToken) ? current : [...sessionTokens, response.data.answerToken]
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not load a question.";

      if (message.includes("already been used in this session")) {
        setQuestion(null);
        setAnswer(null);
        setSelectedTrackId(null);
        setIsCatalogComplete(true);
        setErrorMessage(null);
      } else {
        setErrorMessage(message);
      }
    } finally {
      setIsLoadingQuestion(false);
    }
  }

  async function submitAnswer(trackId: string) {
    if (!question || answer || isSubmittingAnswer || isGameOver) {
      return;
    }

    setIsSubmittingAnswer(true);
    setErrorMessage(null);

    try {
      const response = await requestJson<AnswerPayload>("/api/game/answer", {
        method: "POST",
        body: JSON.stringify({
          mode,
          questionId: question.questionId,
          selectedTrackId: trackId,
          answerToken: question.answerToken
        })
      });

      setAnswer(response.data);
      setSelectedTrackId(response.data.selectedTrackId);
      setRoundsPlayed((current) => current + 1);
      setScore((current) => current + response.data.points);

      if (sessionTrackCount !== null && seenQuestionTokens.length >= sessionTrackCount) {
        setIsCatalogComplete(true);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not submit the answer.");
    } finally {
      setIsSubmittingAnswer(false);
    }
  }

  function resetSession() {
    setSelectedArtist(null);
    setQuestion(null);
    setAnswer(null);
    setSelectedTrackId(null);
    setErrorMessage(null);
    setSearchResults([]);
    setScore(0);
    setRoundsPlayed(0);
    setSeenQuestionTokens([]);
    setSessionTrackCount(null);
    setIsCatalogComplete(false);
  }

  function getArtistButtonClassName(artistId: string) {
    const baseClassName =
      "group relative overflow-hidden rounded-[1.55rem] border px-4 py-4 text-left transition duration-300 disabled:cursor-not-allowed disabled:opacity-70";

    if (selectedArtist?.id === artistId) {
      return `${baseClassName} border-[#8d78ff]/45 bg-[#12172a] shadow-[0_18px_40px_rgba(125,92,255,0.12)]`;
    }

    return `${baseClassName} border-white/10 bg-white/[0.05] hover:-translate-y-1 hover:border-white/18 hover:bg-white/[0.08]`;
  }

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

  function renderArtistButton(artist: NormalizedArtist) {
    return (
      <button
        className={getArtistButtonClassName(artist.id)}
        disabled={isGameOver}
        key={artist.id}
        onClick={() => loadQuestion(artist)}
        type="button"
      >
        <div className="flex items-center gap-4">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[1.15rem] border border-white/10 bg-[#0d1325]">
            {artist.imageUrl ? (
              <img alt={`${artist.name} artwork`} className="h-full w-full object-cover" src={artist.imageUrl} />
            ) : (
              <div className="grid h-full w-full place-items-center">
                <Disc3 className="text-white/38" size={22} />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <strong className="block truncate text-base font-semibold text-white">{artist.name}</strong>
            <span className="mt-1 block text-sm text-white/48">{artist.provider}</span>
          </div>

          <span className="text-sm font-semibold text-white/56">
            {selectedArtist?.id === artist.id ? "Current" : "Load"}
          </span>
        </div>
      </button>
    );
  }

  const scoreRingStyle = {
    background: `radial-gradient(circle, rgba(7,10,20,0.94) 56%, transparent 57%), conic-gradient(#8d78ff ${scorePercentage}%, rgba(255,255,255,0.12) 0)`
  } satisfies CSSProperties;

  const knowledgeRingStyle = {
    background: `radial-gradient(circle, rgba(7,10,20,0.94) 56%, transparent 57%), conic-gradient(#2dd4a8 ${artistKnowledgePercentage}%, rgba(255,255,255,0.12) 0)`
  } satisfies CSSProperties;

  const compactScreenArtistResults = selectedArtist ? [selectedArtist] : searchResults;
  const isReadyToConfirmAnswer = Boolean(question && selectedTrackId && !answer);
  const nextQuestionButtonClassName = answer || isReadyToConfirmAnswer ? primaryActionClassName : secondaryActionClassName;

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#05060d] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(125,92,255,0.22),transparent_28rem),radial-gradient(circle_at_82%_18%,rgba(45,212,168,0.14),transparent_24rem),linear-gradient(180deg,#06070e_0%,#090b16_42%,#05060d_100%)]" />
      <div className="play-mode-grid pointer-events-none absolute inset-0 opacity-35" />
      <div className="play-mode-orb pointer-events-none absolute -left-24 top-12 h-64 w-64 rounded-full bg-[#7d5cff]/32" />
      <div
        className="play-mode-orb pointer-events-none absolute -right-16 top-104 h-72 w-72 rounded-full bg-[#2dd4a8]/16"
        style={{ animationDelay: "2.4s" }}
      />

      <div className="relative mx-auto grid w-full max-w-416 gap-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-stretch">
        <div className="hero-copy-slide-in flex flex-wrap items-center gap-3 xl:col-span-2">
          <Link
            className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/6 px-4 py-2 text-sm font-medium text-white/74 backdrop-blur transition hover:bg-white/10"
            href="/"
          >
            <ArrowLeft size={16} />
            Home
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#8d78ff]/28 bg-[#7d5cff]/14 px-4 py-2 text-sm font-semibold text-[#ece8ff]">
            <Disc3 size={16} />
            {activeMode.label}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm font-medium text-white/68">
            Live
          </span>
        </div>

        <section className={`${panelClassName} play-mode-panel-float order-2 w-full xl:h-full xl:max-w-88`}>
          <div className="w-full">
            <div
              className={`${metricCardClassName} play-mode-panel-float rounded-[1.9rem] bg-[#070b16]/80 p-6`}
              style={{ animationDelay: "0.9s" }}
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.24em] text-white/45">Session score</p>
                  <p className="mt-2 text-base text-white/58">
                    {selectedArtist ? `Now playing ${selectedArtist.name}` : "Choose an artist to start a run."}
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
                        <span className="text-white/45">/{TARGET_SCORE}</span>
                      </strong>
                      <span className="mt-1 block text-xs font-bold uppercase tracking-[0.22em] text-white/45">
                        Score
                      </span>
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
                      <strong className="text-3xl font-semibold tracking-[-0.05em] text-white">{TARGET_SCORE}</strong>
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

        <section className={`${panelClassName} play-mode-panel-float order-1 xl:h-full`} style={{ animationDelay: "0.25s" }}>
          <div className="grid gap-0 xl:h-full xl:grid-cols-[390px_minmax(0,1fr)]">
            <aside className="pb-6 xl:h-full xl:pb-0 xl:pr-8">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <p className={sectionEyebrowClassName}>1. Find An Artist</p>
              </div>
              <button className={secondaryActionClassName} onClick={resetSession} type="button">
                <RotateCcw size={16} />
                Reset
              </button>
            </div>

            <form className="mb-5" onSubmit={searchArtists}>
              <label className="mb-2 block text-sm font-semibold text-white/72" htmlFor="artist-search">
                Artist name
              </label>
              <div className="grid gap-3">
                <div className="flex items-center gap-3 rounded-[1.5rem] border border-white/10 bg-black/20 px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                  <Search className="shrink-0 text-white/38" size={18} />
                  <input
                    autoCapitalize="none"
                    autoComplete="off"
                    autoCorrect="off"
                    className="play-mode-search-input w-full bg-transparent text-lg text-white caret-white outline-none placeholder:text-white/28 disabled:cursor-not-allowed disabled:opacity-70"
                    disabled={isGameOver}
                    id="artist-search"
                    name="artist-search"
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search an artist"
                    spellCheck={false}
                    value={query}
                  />
                </div>
                <button className={primaryActionClassName} disabled={isSearching || isGameOver} type="submit">
                  <Search size={16} />
                  {isSearching ? "Searching..." : "Search"}
                </button>
              </div>
            </form>

            <div className="mb-4 flex items-center justify-between text-xs font-bold uppercase tracking-[0.22em] text-white/38">
              <span>Results</span>
              <span className="xl:hidden">{compactScreenArtistResults.length}</span>
              <span className="hidden xl:inline">{searchResults.length}</span>
            </div>

            <div className="grid gap-3 xl:hidden">
              {compactScreenArtistResults.length === 0 ? (
                <div className="rounded-[1.5rem] border border-dashed border-white/10 bg-black/10 px-5 py-6">
                  <p className="text-base leading-7 text-white/52">Search for an artist to load a live round.</p>
                </div>
              ) : (
                compactScreenArtistResults.map((artist) => renderArtistButton(artist))
              )}
            </div>

            <div className="hidden max-h-124 gap-3 overflow-y-auto pr-1 xl:grid">
              {searchResults.length === 0 ? (
                <div className="rounded-[1.5rem] border border-dashed border-white/10 bg-black/10 px-5 py-6">
                  <p className="text-base leading-7 text-white/52">Search for an artist to load a live round.</p>
                </div>
              ) : (
                searchResults.map((artist) => renderArtistButton(artist))
              )}
            </div>
            </aside>

            <section className="min-h-168 border-t border-white/10 pt-6 xl:h-full xl:min-h-0 xl:border-t-0 xl:border-l xl:pl-8 xl:pt-0">
            <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
              <div>
                <p className={sectionEyebrowClassName}>2. Live Board</p>
                {selectedArtist ? (
                  <>
                    <h2 className="mt-2 text-[2rem] font-semibold tracking-[-0.05em] text-white">{selectedArtist.name}</h2>
                    <p className="mt-2 max-w-2xl text-sm leading-7 text-white/58">
                      {`Round ${liveRoundNumber}. Listen to the preview, trust the read, and lock the correct song.`}
                    </p>
                  </>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm font-medium text-white/72">
                  Deezer previews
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
                <strong className="font-semibold">{hasReachedTargetScore ? "Run complete." : "Catalog exhausted."}</strong>
                <span>
                  {hasReachedTargetScore
                    ? `You reached ${TARGET_SCORE} points in ${roundsPlayed} rounds.`
                    : `You played every previewable song in this session across ${roundsPlayed} rounds.`}
                </span>
              </div>
            ) : null}

            {!selectedArtist ? (
              <div className={emptyStateClassName}>
                <div>
                  <Disc3 className="mx-auto text-white/28" size={42} />
                  <p className="mt-4 max-w-xl text-lg leading-8 text-white/54">
                    Pick an artist from the search results to generate the first clip and start the run.
                  </p>
                </div>
              </div>
            ) : null}

            {selectedArtist && isLoadingQuestion ? (
              <div className={emptyStateClassName}>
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
                  <p className="mt-5 max-w-xl text-lg leading-8 text-white/54">
                    Loading the next clip for {selectedArtistName}...
                  </p>
                </div>
              </div>
            ) : null}

            {question ? (
              <div className="grid gap-4">
                <div className="play-mode-sheen relative overflow-hidden rounded-[1.9rem] border border-white/10 bg-[linear-gradient(135deg,rgba(125,92,255,0.18),rgba(11,15,28,0.96),rgba(45,212,168,0.12))] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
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
                        <p className={sectionEyebrowClassName}>Preview Clip</p>
                        <h3 className="mt-2 text-3xl font-semibold tracking-[-0.05em] text-white">
                          Listen and name the song.
                        </h3>
                        <p className="mt-2 text-sm leading-7 text-white/60">
                          Preview-only round. No timer pressure, just the clip and the call.
                        </p>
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

                <div className="grid gap-3 md:grid-cols-2">
                  {question.options.map((option, index) => (
                    <button
                      className={getOptionClassName(option)}
                      disabled={Boolean(answer) || isSubmittingAnswer || isGameOver}
                      key={option.trackId}
                      onClick={() => setSelectedTrackId(option.trackId)}
                      type="button"
                    >
                      <div className="flex items-center gap-4">
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[1.2rem] border border-white/10 bg-[#0d1325]">
                          {option.artworkUrl ? (
                            <img alt="" aria-hidden="true" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" src={option.artworkUrl} />
                          ) : (
                            <div className="grid h-full w-full place-items-center">
                              <Disc3 className="text-white/34" size={24} />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <span className="text-[0.68rem] font-bold uppercase tracking-[0.28em] text-white/40">
                            Option {index + 1}
                          </span>
                          <span className="mt-1 block text-lg font-semibold text-white">{option.title}</span>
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
                        ? `You earned ${answer.points} point.`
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
                      style={knowledgeRingStyle}
                    >
                      <div className="grid h-32 w-32 place-items-center rounded-full border border-white/10 bg-[#090d19]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                        <div className="text-center">
                          <strong className="block text-4xl font-semibold tracking-[-0.06em] text-white">
                            {artistKnowledgePercentage}%
                          </strong>
                          <span className="mt-1 block text-xs font-bold uppercase tracking-[0.22em] text-white/45">
                            Accuracy
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="max-w-3xl text-base leading-8 text-white/68">
                      You guessed {score} out of {roundsPlayed} songs correctly, which puts your artist knowledge score at{" "}
                      {artistKnowledgePercentage}%. Reset to spin up a new session.
                    </p>
                  </div>
                ) : null}

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-white/48">
                    {selectedArtist ? `Catalog progress: ${catalogProgress}` : "Search for an artist to start."}
                  </p>
                  <button
                    className={nextQuestionButtonClassName}
                    disabled={isLoadingQuestion || isSubmittingAnswer || isGameOver || (!answer && !isReadyToConfirmAnswer)}
                    onClick={() => {
                      if (selectedArtist) {
                        if (!answer) {
                          if (selectedTrackId) {
                            void submitAnswer(selectedTrackId);
                          }

                          return;
                        }

                        if (sessionTrackCount !== null && seenQuestionTokens.length >= sessionTrackCount) {
                          setQuestion(null);
                          setAnswer(null);
                          setSelectedTrackId(null);
                          setIsCatalogComplete(true);
                          return;
                        }

                        void loadQuestion(selectedArtist);
                      }
                    }}
                    type="button"
                  >
                    {answer ? <Sparkles size={16} /> : <AudioLines size={16} />}
                    {hasReachedTargetScore
                      ? "Target reached"
                      : isCatalogExhausted
                        ? "Catalog exhausted"
                        : answer
                          ? "Next Question"
                          : "Confirm"}
                  </button>
                </div>
              </div>
            ) : null}
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}
