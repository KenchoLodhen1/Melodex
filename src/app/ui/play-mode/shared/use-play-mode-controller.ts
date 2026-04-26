import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react";

import { getGameModeConfig, type GameModeConfig, type PlayableGameMode } from "@/lib/game/modes";
import type { LeaderboardScoreSaveResult } from "@/lib/leaderboard/schemas";
import type { NormalizedArtist } from "@/lib/providers/types";
import type { ApiErrorResponse, ApiSuccessResponse } from "@/types/api";

import type { AnswerPayload, PlayModeConfig, QuestionOption, QuestionPayload, SearchMeta } from "./types";

type UsePlayModeControllerArgs = {
  mode: PlayableGameMode;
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
  targetScore: number;
  startingLives: number | null;
  livesRemaining: number;
  lastLostLifeIndex: number | null;
  lifeLossAnimationKey: number;
  hasReachedTargetScore: boolean;
  isTimerExpired: boolean;
  isOutOfLives: boolean;
  isCatalogExhausted: boolean;
  isGameOver: boolean;
  artistKnowledgePercentage: number;
  scorePercentage: number;
  timerDurationSeconds: number | null;
  timerRemainingSeconds: number | null;
  timerRemainingLabel: string;
  timerRemainingPercentage: number;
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
  timerRingStyle: CSSProperties;
  knowledgeRingStyle: CSSProperties;
  usesRandomQuestionSource: boolean;
  leaderboardSaveStatus: "idle" | "saving" | "saved" | "not_best" | "error";
  leaderboardSaveMessage: string | null;
  leaderboardBestScore: number | null;
  leaderboardRefreshKey: number;
  setQuery: (value: string) => void;
  searchArtists: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  startRandomRun: () => Promise<void>;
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

function formatClockTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function usePlayModeController({ mode, config }: UsePlayModeControllerArgs): PlayModeController {
  const activeMode = getGameModeConfig(mode);
  const usesRandomQuestionSource = config.questionSource === "leaderboard-random";
  const targetScore = config.targetScore ?? 0;
  const timerDurationSeconds = config.timerDurationSeconds ?? null;
  const startingLives = config.startingLives ?? null;
  const hasTimedSession = timerDurationSeconds !== null;
  const hasLives = startingLives !== null;
  const hasScoreTarget = targetScore > 0;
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
  const [livesRemaining, setLivesRemaining] = useState(startingLives ?? 0);
  const [lastLostLifeIndex, setLastLostLifeIndex] = useState<number | null>(null);
  const [lifeLossAnimationKey, setLifeLossAnimationKey] = useState(0);
  const [timerEndsAt, setTimerEndsAt] = useState<number | null>(null);
  const [frozenTimerRemainingSeconds, setFrozenTimerRemainingSeconds] = useState<number | null>(null);
  const [timerNow, setTimerNow] = useState(() => Date.now());
  const [leaderboardSaveStatus, setLeaderboardSaveStatus] = useState<PlayModeController["leaderboardSaveStatus"]>("idle");
  const [leaderboardSaveMessage, setLeaderboardSaveMessage] = useState<string | null>(null);
  const [leaderboardBestScore, setLeaderboardBestScore] = useState<number | null>(null);
  const [leaderboardRefreshKey, setLeaderboardRefreshKey] = useState(0);
  const runIdRef = useRef(0);
  const savedRunKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (timerEndsAt === null) {
      return;
    }

    const updateTimer = () => setTimerNow(Date.now());

    updateTimer();
    const intervalId = window.setInterval(updateTimer, 250);

    return () => window.clearInterval(intervalId);
  }, [timerEndsAt]);

  const timerRemainingSeconds =
    frozenTimerRemainingSeconds !== null
      ? frozenTimerRemainingSeconds
      : timerDurationSeconds === null
      ? null
      : timerEndsAt === null
        ? timerDurationSeconds
        : Math.max(0, Math.ceil((timerEndsAt - timerNow) / 1000));
  const timerRemainingLabel = timerRemainingSeconds === null ? "--:--" : formatClockTime(timerRemainingSeconds);
  const timerRemainingPercentage =
    timerDurationSeconds === null || timerRemainingSeconds === null
      ? 0
      : Math.min((timerRemainingSeconds / timerDurationSeconds) * 100, 100);
  const isTimerExpired = hasTimedSession && timerEndsAt !== null && timerRemainingSeconds === 0;
  const isOutOfLives = hasLives && livesRemaining <= 0;
  const hasReachedTargetScore = hasScoreTarget && score >= targetScore;
  const isCatalogExhausted = isCatalogComplete;
  const isGameOver = hasReachedTargetScore || isTimerExpired || isOutOfLives || isCatalogExhausted;
  const artistKnowledgePercentage = roundsPlayed > 0 ? Math.round((score / roundsPlayed) * 100) : 0;
  const scorePercentage = hasScoreTarget ? Math.min((score / targetScore) * 100, 100) : 0;
  const selectedArtistName = selectedArtist?.name ?? "this artist";
  const selectedArtistImageUrl = selectedArtist?.imageUrl;
  const catalogProgress = usesRandomQuestionSource
    ? `${seenQuestionTokens.length}`
    : sessionTrackCount === null
      ? "Not loaded"
      : `${Math.min(seenQuestionTokens.length, sessionTrackCount)} / ${sessionTrackCount}`;
  const songsRemaining =
    usesRandomQuestionSource || sessionTrackCount === null ? null : Math.max(sessionTrackCount - seenQuestionTokens.length, 0);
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
    ? (config.targetReachedActionLabel ?? "Target reached")
    : isOutOfLives
      ? (config.outOfLivesActionLabel ?? "Out of hearts")
      : isCatalogExhausted
        ? config.catalogExhaustedActionLabel
        : isTimerExpired
          ? (config.timerExpiredActionLabel ?? "Time expired")
          : answer
            ? config.nextQuestionActionLabel
            : config.confirmActionLabel;
  const shouldShowAdvanceSparkles = Boolean(answer);

  const scoreRingStyle = {
    background: `radial-gradient(circle, rgba(7,10,20,0.94) 56%, transparent 57%), conic-gradient(#8d78ff ${scorePercentage}%, rgba(255,255,255,0.12) 0)`
  } satisfies CSSProperties;

  const timerRingStyle = {
    background: `radial-gradient(circle, rgba(7,10,20,0.94) 56%, transparent 57%), conic-gradient(#2dd4a8 ${timerRemainingPercentage}%, rgba(255,255,255,0.12) 0)`
  } satisfies CSSProperties;

  const knowledgeRingStyle = {
    background: `radial-gradient(circle, rgba(7,10,20,0.94) 56%, transparent 57%), conic-gradient(#2dd4a8 ${artistKnowledgePercentage}%, rgba(255,255,255,0.12) 0)`
  } satisfies CSSProperties;

  useEffect(() => {
    if (!hasReachedTargetScore || timerEndsAt === null) {
      return;
    }

    setFrozenTimerRemainingSeconds(Math.max(0, Math.ceil((timerEndsAt - Date.now()) / 1000)));
    setTimerEndsAt(null);
    setTimerNow(Date.now());
  }, [hasReachedTargetScore, timerEndsAt]);

  useEffect(() => {
    if (!usesRandomQuestionSource || !isGameOver || roundsPlayed === 0) {
      return;
    }

    const runKey = `${mode}:${runIdRef.current}`;

    if (savedRunKeyRef.current === runKey) {
      return;
    }

    savedRunKeyRef.current = runKey;
    let isCancelled = false;

    async function saveLeaderboardScore() {
      setLeaderboardSaveStatus("saving");
      setLeaderboardSaveMessage("Saving leaderboard score...");

      try {
        const response = await requestJson<LeaderboardScoreSaveResult>("/api/leaderboard/scores", {
          method: "POST",
          body: JSON.stringify({
            mode,
            score,
            roundsPlayed,
            accuracy: artistKnowledgePercentage
          })
        });

        if (isCancelled) {
          return;
        }

        setLeaderboardBestScore(response.data.score.score);
        setLeaderboardSaveStatus(response.data.isNewBest ? "saved" : "not_best");
        setLeaderboardSaveMessage(
          response.data.isNewBest
            ? `New personal best saved: ${response.data.score.score}.`
            : `Run ended at ${score}. Your best remains ${response.data.score.score}.`
        );
        setLeaderboardRefreshKey((current) => current + 1);
      } catch (error) {
        if (isCancelled) {
          return;
        }

        setLeaderboardSaveStatus("error");
        setLeaderboardSaveMessage(error instanceof Error ? error.message : "Could not save leaderboard score.");
      }
    }

    void saveLeaderboardScore();

    return () => {
      isCancelled = true;
    };
  }, [artistKnowledgePercentage, isGameOver, mode, roundsPlayed, score, usesRandomQuestionSource]);

  function resetLives() {
    setLivesRemaining(startingLives ?? 0);
    setLastLostLifeIndex(null);
    setLifeLossAnimationKey(0);
  }

  function resetLeaderboardSaveState() {
    savedRunKeyRef.current = null;
    setLeaderboardSaveStatus("idle");
    setLeaderboardSaveMessage(null);
    setLeaderboardBestScore(null);
  }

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
      setTimerEndsAt(null);
      setFrozenTimerRemainingSeconds(null);
      setTimerNow(Date.now());
      resetLives();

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
      setTimerEndsAt(null);
      setFrozenTimerRemainingSeconds(null);
      setTimerNow(Date.now());
      resetLives();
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
      if (isNewArtistSession && timerDurationSeconds !== null) {
        const startedAt = Date.now();
        setTimerNow(startedAt);
        setFrozenTimerRemainingSeconds(null);
        setTimerEndsAt(startedAt + timerDurationSeconds * 1000);
      }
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

  async function loadRandomQuestion(resetRun = false) {
    if (!resetRun && isGameOver) {
      return;
    }

    const sessionTokens = resetRun ? [] : seenQuestionTokens;

    if (resetRun) {
      runIdRef.current += 1;
      resetLeaderboardSaveState();
      setSelectedArtist(null);
      setSearchResults([]);
      setScore(0);
      setRoundsPlayed(0);
      setSeenQuestionTokens([]);
      setSessionTrackCount(null);
      setIsCatalogComplete(false);
      setTimerEndsAt(null);
      setFrozenTimerRemainingSeconds(null);
      setTimerNow(Date.now());
      resetLives();
    }

    setQuestion(null);
    setAnswer(null);
    setSelectedTrackId(null);
    setErrorMessage(null);
    setIsLoadingQuestion(true);

    try {
      const params = new URLSearchParams({
        mode,
        provider: config.provider
      });
      for (const token of sessionTokens) {
        params.append("excludeAnswerToken", token);
      }

      const response = await requestJson<QuestionPayload>(`/api/game/leaderboard-question?${params.toString()}`);
      const questionArtist =
        response.data.artist ??
        ({
          id: response.data.artistId,
          name: "Random artist",
          provider: response.data.provider
        } satisfies NormalizedArtist);

      setSelectedArtist(questionArtist);
      setQuestion(response.data);
      setSessionTrackCount(response.data.totalPlayableTrackCount);
      setIsCatalogComplete(false);
      setSelectedTrackId(null);
      if (timerDurationSeconds !== null && (resetRun || timerEndsAt === null)) {
        const startedAt = Date.now();
        setTimerNow(startedAt);
        setFrozenTimerRemainingSeconds(null);
        setTimerEndsAt(startedAt + timerDurationSeconds * 1000);
      }
      setSeenQuestionTokens((current) =>
        current.includes(response.data.answerToken) ? current : [...sessionTokens, response.data.answerToken]
      );
    } catch (error) {
      setQuestion(null);
      setAnswer(null);
      setSelectedTrackId(null);
      setErrorMessage(error instanceof Error ? error.message : "Could not load a leaderboard question.");
    } finally {
      setIsLoadingQuestion(false);
    }
  }

  async function submitAnswer(trackId: string) {
    if (!question || answer || isSubmittingAnswer || isGameOver) {
      return;
    }

    if (timerEndsAt !== null && Date.now() >= timerEndsAt) {
      setTimerNow(Date.now());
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
      if (hasLives && !response.data.correct) {
        const nextLivesRemaining = Math.max(livesRemaining - 1, 0);

        setLivesRemaining(nextLivesRemaining);
        setLastLostLifeIndex(nextLivesRemaining);
        setLifeLossAnimationKey((currentKey) => currentKey + 1);
      }

      if (!usesRandomQuestionSource && sessionTrackCount !== null && seenQuestionTokens.length >= sessionTrackCount) {
        setIsCatalogComplete(true);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not submit the answer.");
    } finally {
      setIsSubmittingAnswer(false);
    }
  }

  function resetSession() {
    runIdRef.current += 1;
    resetLeaderboardSaveState();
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
    setTimerEndsAt(null);
    setFrozenTimerRemainingSeconds(null);
    setTimerNow(Date.now());
    resetLives();
  }

  async function startRandomRun() {
    await loadRandomQuestion(true);
  }

  function updateQuery(value: string) {
    setQuery(value);
  }

  function selectTrack(trackId: string) {
    setSelectedTrackId(trackId);
  }

  function advanceRound() {
    if (!usesRandomQuestionSource && !selectedArtist) {
      return;
    }

    if (isGameOver) {
      return;
    }

    if (!answer) {
      if (selectedTrackId) {
        void submitAnswer(selectedTrackId);
      }

      return;
    }

    if (usesRandomQuestionSource) {
      void loadRandomQuestion();
      return;
    }

    if (sessionTrackCount !== null && seenQuestionTokens.length >= sessionTrackCount) {
      setQuestion(null);
      setAnswer(null);
      setSelectedTrackId(null);
      setIsCatalogComplete(true);
      return;
    }

    if (!selectedArtist) {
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
    targetScore,
    startingLives,
    livesRemaining,
    lastLostLifeIndex,
    lifeLossAnimationKey,
    hasReachedTargetScore,
    isTimerExpired,
    isOutOfLives,
    isCatalogExhausted,
    isGameOver,
    artistKnowledgePercentage,
    scorePercentage,
    timerDurationSeconds,
    timerRemainingSeconds,
    timerRemainingLabel,
    timerRemainingPercentage,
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
    timerRingStyle,
    knowledgeRingStyle,
    usesRandomQuestionSource,
    leaderboardSaveStatus,
    leaderboardSaveMessage,
    leaderboardBestScore,
    leaderboardRefreshKey,
    setQuery: updateQuery,
    searchArtists,
    startRandomRun,
    loadQuestion,
    selectTrack,
    resetSession,
    advanceRound
  };
}
