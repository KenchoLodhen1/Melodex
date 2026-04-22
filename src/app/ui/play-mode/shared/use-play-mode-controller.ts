import { useMemo, useState, type CSSProperties, type FormEvent } from "react";

import { getGameModeConfig, type GameMode, type GameModeConfig } from "@/lib/game/modes";
import type { NormalizedArtist } from "@/lib/providers/types";
import type { ApiErrorResponse, ApiSuccessResponse } from "@/types/api";

import type { AnswerPayload, PlayModeConfig, QuestionOption, QuestionPayload, SearchMeta } from "./types";

type UsePlayModeControllerArgs = {
  mode: GameMode;
  config: PlayModeConfig;
};

export type PlayModeController = {
  activeMode: GameModeConfig;
  query: string;
  searchResults: NormalizedArtist[];
  selectedArtist: NormalizedArtist | null;
  question: QuestionPayload | null;
  answer: AnswerPayload | null;
  selectedTrackId: string | null;
  errorMessage: string | null;
  isSearching: boolean;
  isLoadingQuestion: boolean;
  isSubmittingAnswer: boolean;
  roundsPlayed: number;
  score: number;
  hasReachedTargetScore: boolean;
  isCatalogExhausted: boolean;
  isGameOver: boolean;
  artistKnowledgePercentage: number;
  scorePercentage: number;
  selectedArtistName: string;
  selectedArtistImageUrl?: string;
  catalogProgress: string;
  songsRemaining: number | null;
  liveRoundNumber: number;
  correctOption: QuestionOption | null;
  compactScreenArtistResults: NormalizedArtist[];
  isAdvanceDisabled: boolean;
  advanceActionLabel: string;
  shouldShowAdvanceSparkles: boolean;
  scoreRingStyle: CSSProperties;
  knowledgeRingStyle: CSSProperties;
  setQuery: (value: string) => void;
  searchArtists: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  loadQuestion: (artist: NormalizedArtist) => Promise<void>;
  selectTrack: (trackId: string) => void;
  resetSession: () => void;
  advanceRound: () => void;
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

export function usePlayModeController({ mode, config }: UsePlayModeControllerArgs): PlayModeController {
  const activeMode = getGameModeConfig(mode);
  const [query, setQuery] = useState(config.initialSearchQuery);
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

  const hasReachedTargetScore = score >= config.targetScore;
  const isCatalogExhausted = isCatalogComplete;
  const isGameOver = hasReachedTargetScore || isCatalogExhausted;
  const artistKnowledgePercentage = roundsPlayed > 0 ? Math.round((score / roundsPlayed) * 100) : 0;
  const scorePercentage = Math.min((score / config.targetScore) * 100, 100);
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
    [correctTrackId, question]
  );

  const compactScreenArtistResults = selectedArtist ? [selectedArtist] : searchResults;
  const isReadyToConfirmAnswer = Boolean(question && selectedTrackId && !answer);
  const isAdvanceDisabled = isLoadingQuestion || isSubmittingAnswer || isGameOver || (!answer && !isReadyToConfirmAnswer);
  const advanceActionLabel = hasReachedTargetScore
    ? config.targetReachedActionLabel
    : isCatalogExhausted
      ? config.catalogExhaustedActionLabel
      : answer
        ? config.nextQuestionActionLabel
        : config.confirmActionLabel;
  const shouldShowAdvanceSparkles = Boolean(answer);

  const scoreRingStyle = {
    background: `radial-gradient(circle, rgba(7,10,20,0.94) 56%, transparent 57%), conic-gradient(#8d78ff ${scorePercentage}%, rgba(255,255,255,0.12) 0)`
  } satisfies CSSProperties;

  const knowledgeRingStyle = {
    background: `radial-gradient(circle, rgba(7,10,20,0.94) 56%, transparent 57%), conic-gradient(#2dd4a8 ${artistKnowledgePercentage}%, rgba(255,255,255,0.12) 0)`
  } satisfies CSSProperties;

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
        provider: config.provider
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
        provider: config.provider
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

  function updateQuery(value: string) {
    setQuery(value);
  }

  function selectTrack(trackId: string) {
    setSelectedTrackId(trackId);
  }

  function advanceRound() {
    if (!selectedArtist) {
      return;
    }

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

  return {
    activeMode,
    query,
    searchResults,
    selectedArtist,
    question,
    answer,
    selectedTrackId,
    errorMessage,
    isSearching,
    isLoadingQuestion,
    isSubmittingAnswer,
    roundsPlayed,
    score,
    hasReachedTargetScore,
    isCatalogExhausted,
    isGameOver,
    artistKnowledgePercentage,
    scorePercentage,
    selectedArtistName,
    selectedArtistImageUrl,
    catalogProgress,
    songsRemaining,
    liveRoundNumber,
    correctOption,
    compactScreenArtistResults,
    isAdvanceDisabled,
    advanceActionLabel,
    shouldShowAdvanceSparkles,
    scoreRingStyle,
    knowledgeRingStyle,
    setQuery: updateQuery,
    searchArtists,
    loadQuestion,
    selectTrack,
    resetSession,
    advanceRound
  };
}
