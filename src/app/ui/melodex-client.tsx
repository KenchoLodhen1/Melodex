"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState, type CSSProperties } from "react";

import { getGameModeConfig, type GameMode } from "@/lib/game/modes";
import type { MusicProviderName, NormalizedArtist } from "@/lib/providers/types";
import type { ApiErrorResponse, ApiSuccessResponse } from "@/types/api";

const DEFAULT_PROVIDER: MusicProviderName = "deezer";
const TARGET_SCORE = 10;
const panelClassName =
  "rounded-[2rem] border border-slate-200/70 bg-white/75 p-5 shadow-2xl shadow-slate-900/8 backdrop-blur xl:p-6";
const emptyStateClassName =
  "grid min-h-56 place-items-center rounded-[1.75rem] border border-dashed border-slate-300/80 bg-white/45 px-6 text-center text-slate-500";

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
      setSeenQuestionTokens((current) =>
        current.includes(response.data.answerToken) ? current : [...sessionTokens, response.data.answerToken]
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not load a question.";

      if (message.includes("already been used in this session")) {
        setQuestion(null);
        setAnswer(null);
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
    setErrorMessage(null);
    setSearchResults([]);
    setScore(0);
    setRoundsPlayed(0);
    setSeenQuestionTokens([]);
    setSessionTrackCount(null);
    setIsCatalogComplete(false);
  }

  function getOptionClassName(option: QuestionOption) {
    const baseClassName =
      "min-h-24 rounded-[1.5rem] border px-5 py-4 text-left transition disabled:cursor-not-allowed disabled:opacity-70";

    if (!answer) {
      return `${baseClassName} border-slate-200 bg-white/85 hover:-translate-y-0.5 hover:border-teal-600/35 hover:bg-white`;
    }

    if (option.trackId === answer.correctTrackId) {
      return `${baseClassName} border-teal-600/20 bg-teal-50 text-teal-900`;
    }

    if (option.trackId === answer.selectedTrackId) {
      return `${baseClassName} border-rose-500/20 bg-rose-50 text-rose-900`;
    }

    return `${baseClassName} border-slate-200 bg-white/75 text-slate-400`;
  }

  return (
    <main className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(244,162,97,0.24),transparent_28rem),radial-gradient(circle_at_top_right,rgba(0,109,119,0.18),transparent_22rem),linear-gradient(180deg,#fff9f2_0%,#f6f2ea_52%,#eef5f4_100%)]" />

      <div className="relative mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <section className="mb-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px]">
          <div>
            <div className="mb-5 flex items-center gap-3">
              <Link
                className="inline-flex items-center justify-center rounded-full border border-slate-200/70 bg-white/70 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm backdrop-blur transition hover:bg-white"
                href="/"
              >
                Home
              </Link>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-teal-700">Melodex</p>
              <span className="inline-flex items-center rounded-full bg-teal-100 px-4 py-2 text-sm font-semibold text-teal-900">
                {activeMode.label}
              </span>
            </div>

            <h1 className="max-w-[10ch] text-5xl font-semibold tracking-tight text-slate-900 sm:text-6xl lg:text-[4.6rem] lg:leading-[0.92]">
              Simple music trivia, wired straight into the backend.
            </h1>
            <p className="mt-6 max-w-4xl text-lg leading-8 text-slate-600">
              Search for an artist, fetch a preview-based question from Deezer, and play until you reach 10 points or run
              out of unique songs.
            </p>
          </div>

          <div className="rounded-[2rem] border border-slate-200/70 bg-white/75 p-5 shadow-2xl shadow-slate-900/8 backdrop-blur">
            <div className="grid gap-1">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Provider</span>
              <strong className="text-4xl font-semibold text-teal-800">Deezer</strong>
              <span className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Score</span>
              <strong className="text-4xl font-semibold text-teal-800">
                {score} / {TARGET_SCORE}
              </strong>
            </div>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
          <aside className={panelClassName}>
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.26em] text-teal-700">1. Find an artist</p>
                <h2 className="mt-2 text-[2rem] font-semibold tracking-tight text-slate-900">Artist Search</h2>
              </div>
              <button
                className="rounded-2xl bg-slate-100 px-4 py-3 text-base font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:bg-slate-200"
                onClick={resetSession}
                type="button"
              >
                Reset
              </button>
            </div>

            <form className="mb-5" onSubmit={searchArtists}>
              <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="artist-search">
                Artist name
              </label>
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-1 xl:grid-cols-[minmax(0,1fr)_auto]">
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-lg text-slate-800 outline-none transition focus:border-teal-600/40 focus:ring-4 focus:ring-teal-600/10 disabled:cursor-not-allowed disabled:opacity-70"
                  disabled={isGameOver}
                  id="artist-search"
                  name="artist-search"
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search an artist"
                  value={query}
                />
                <button
                  className="rounded-2xl bg-teal-700 px-5 py-3 text-base font-semibold text-white transition hover:-translate-y-0.5 hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-70"
                  disabled={isSearching || isGameOver}
                  type="submit"
                >
                  {isSearching ? "Searching..." : "Search"}
                </button>
              </div>
            </form>

            <div className="mb-4 flex items-center justify-between text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
              <span>Results</span>
              <span>{searchResults.length}</span>
            </div>

            <div className="grid gap-3">
              {searchResults.length === 0 ? (
                <p className="py-6 text-base leading-7 text-slate-500">Search for an artist to start a round.</p>
              ) : (
                searchResults.map((artist) => (
                  <button
                    className={`flex w-full items-center justify-between gap-4 rounded-[1.5rem] border px-4 py-4 text-left transition disabled:cursor-not-allowed disabled:opacity-70 ${
                      selectedArtist?.id === artist.id
                        ? "border-teal-600/25 bg-teal-50"
                        : "border-slate-200 bg-white/85 hover:-translate-y-0.5 hover:bg-white"
                    }`}
                    disabled={isGameOver}
                    key={artist.id}
                    onClick={() => loadQuestion(artist)}
                    type="button"
                  >
                    <div>
                      <strong className="block text-base font-semibold text-slate-900">{artist.name}</strong>
                      <span className="mt-1 block text-sm text-slate-500">{artist.provider}</span>
                    </div>
                    <span className="text-sm font-semibold text-slate-500">
                      {selectedArtist?.id === artist.id ? "Current" : "Play"}
                    </span>
                  </button>
                ))
              )}
            </div>
          </aside>

          <section className={`${panelClassName} min-h-[34rem]`}>
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.26em] text-teal-700">2. Play the clip</p>
                <h2 className="mt-2 text-[2rem] font-semibold tracking-tight text-slate-900">
                  {selectedArtist ? selectedArtist.name : "Question Area"}
                </h2>
              </div>
              {selectedArtist ? (
                <span className="inline-flex items-center rounded-full bg-teal-100 px-4 py-2 text-sm font-semibold text-teal-900">
                  Artist ID {selectedArtist.id}
                </span>
              ) : null}
            </div>

            {errorMessage ? (
              <div className="mb-4 flex items-start gap-2 rounded-[1.5rem] bg-rose-50 px-4 py-4 text-rose-900">
                <strong className="font-semibold">Error.</strong>
                <span>{errorMessage}</span>
              </div>
            ) : null}

            {isGameOver ? (
              <div className="mb-4 flex items-start gap-2 rounded-[1.5rem] bg-teal-50 px-4 py-4 text-teal-900">
                <strong className="font-semibold">{hasReachedTargetScore ? "Congratulations." : "Game over."}</strong>
                <span>
                  {hasReachedTargetScore
                    ? `You reached ${TARGET_SCORE} points in ${roundsPlayed} rounds.`
                    : `You played every available previewable song in this session in ${roundsPlayed} rounds.`}
                </span>
              </div>
            ) : null}

            {!selectedArtist ? (
              <div className={emptyStateClassName}>
                <p className="max-w-xl text-lg leading-8 text-slate-500">
                  Pick an artist from the search results to generate a question.
                </p>
              </div>
            ) : null}

            {selectedArtist && isLoadingQuestion ? (
              <div className={emptyStateClassName}>
                <p className="max-w-xl text-lg leading-8 text-slate-500">Loading question for {selectedArtist.name}...</p>
              </div>
            ) : null}

            {question ? (
              <div className="grid gap-4">
                <div className="rounded-[1.75rem] bg-[linear-gradient(135deg,rgba(0,109,119,0.12),rgba(244,162,97,0.18))] p-5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.26em] text-teal-700">Preview Clip</p>
                    <h3 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">Listen and guess the song.</h3>
                  </div>
                  <audio className="mt-5 w-full" controls key={question.questionId} preload="none" src={question.previewUrl}>
                    Your browser does not support audio playback.
                  </audio>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  {question.options.map((option) => (
                    <button
                      className={getOptionClassName(option)}
                      disabled={Boolean(answer) || isSubmittingAnswer || isGameOver}
                      key={option.trackId}
                      onClick={() => submitAnswer(option.trackId)}
                      type="button"
                    >
                      <span className="block text-lg font-medium">{option.title}</span>
                      <span className="mt-1 block text-sm opacity-75">{answer ? "Answered" : "Select answer"}</span>
                    </button>
                  ))}
                </div>

                {answer ? (
                  <div
                    className={`flex items-start gap-2 rounded-[1.5rem] px-4 py-4 ${
                      answer.correct ? "bg-teal-50 text-teal-900" : "bg-amber-50 text-amber-900"
                    }`}
                  >
                    <strong className="font-semibold">{answer.correct ? "Correct." : "Not this time."}</strong>
                    <span>
                      {answer.correct
                        ? `You earned ${answer.points} point.`
                        : `Correct answer: ${correctOption?.title ?? answer.correctTrackId}.`}
                    </span>
                  </div>
                ) : null}

                {isGameOver ? (
                  <div className="grid justify-items-center gap-4 px-2 pt-3 text-center">
                    <div
                      aria-label={`Artist knowledge score: ${artistKnowledgePercentage}%`}
                      className="grid h-[170px] w-[170px] place-items-center rounded-full shadow-inner shadow-white/40 sm:h-[190px] sm:w-[190px]"
                      role="img"
                      style={
                        {
                          background: `radial-gradient(circle, rgba(255,255,255,0.94) 57%, transparent 58%), conic-gradient(#006d77 ${artistKnowledgePercentage}%, rgba(23,48,66,0.12) 0)`
                        } as CSSProperties
                      }
                    >
                      <div className="grid h-28 w-28 place-items-center rounded-full border border-slate-200 bg-white/90 sm:h-32 sm:w-32">
                        <span className="text-3xl font-semibold text-teal-900 sm:text-4xl">{artistKnowledgePercentage}%</span>
                      </div>
                    </div>

                    <p className="max-w-3xl text-base leading-8 text-slate-700">
                      You guessed {score} out of {roundsPlayed} songs correctly, so your artist knowledge score is{" "}
                      {artistKnowledgePercentage}%. Reset to start another session.
                    </p>
                  </div>
                ) : null}

                <div className="flex items-center justify-between">
                  <button
                    className="rounded-2xl bg-amber-100 px-5 py-3 text-base font-semibold text-amber-900 transition hover:-translate-y-0.5 hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-70"
                    disabled={isLoadingQuestion || isSubmittingAnswer || isGameOver}
                    onClick={() => {
                      if (selectedArtist) {
                        if (sessionTrackCount !== null && seenQuestionTokens.length >= sessionTrackCount) {
                          setQuestion(null);
                          setAnswer(null);
                          setIsCatalogComplete(true);
                          return;
                        }

                        void loadQuestion(selectedArtist);
                      }
                    }}
                    type="button"
                  >
                    {hasReachedTargetScore
                      ? "Target reached"
                      : isCatalogExhausted
                        ? "Catalog exhausted"
                        : answer
                          ? "Next question"
                          : "Skip question"}
                  </button>
                </div>
              </div>
            ) : null}
          </section>
        </section>
      </div>
    </main>
  );
}
