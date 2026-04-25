"use client";

import { ArrowLeft, Clock, Disc3, Heart } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import type { PlayableGameMode } from "@/lib/game/modes";

import { PLAY_MODE_PANEL_CLASSNAME } from "./class-names";
import { ArtistSearchPanel } from "./components/artist-search-panel";
import { LeaderboardRandomPanel } from "./components/leaderboard-random-panel";
import { SessionHealthPanel } from "./components/session-health-panel";
import { LiveBoardPanel } from "./components/live-board-panel";
import { SessionScorePanel } from "./components/session-score-panel";
import { SessionTimerPanel } from "./components/session-timer-panel";
import type { PlayModeConfig } from "./types";
import { usePlayModeController } from "./use-play-mode-controller";

type PlayModeShellProps = {
  mode: PlayableGameMode;
  config: PlayModeConfig;
  modeNavigation?: ReactNode;
};

function getModeIcon(mode: PlayableGameMode) {
  switch (mode) {
    case "standard":
      return <Disc3 size={16} />;
    case "health":
      return <Heart size={16} />;
    case "timer":
      return <Clock size={16} />;
  }
}

export function PlayModeShell({ mode, config, modeNavigation }: PlayModeShellProps) {
  const controller = usePlayModeController({ mode, config });
  const leaderboardMode = mode === "health" || mode === "timer" ? mode : "health";

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#05060d] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(125,92,255,0.22),transparent_28rem),radial-gradient(circle_at_82%_18%,rgba(45,212,168,0.14),transparent_24rem),linear-gradient(180deg,#06070e_0%,#090b16_42%,#05060d_100%)]" />
      <div className="play-mode-grid pointer-events-none absolute inset-0 opacity-35" />
      {config.backgroundBubbles.map((bubble, index) => (
        <div
          className={`${bubble.className} pointer-events-none absolute ${bubble.positionClassName}`}
          key={`play-mode-bubble-${index}`}
          style={bubble.style}
        />
      ))}

      <div className="relative mx-auto grid w-full max-w-416 gap-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-stretch">
        <div className="hero-copy-slide-in flex flex-wrap items-center gap-3 xl:col-span-2">
          <Link
            className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/6 px-4 py-2 text-sm font-medium text-white/74 backdrop-blur transition hover:bg-white/10"
            href="/"
          >
            <ArrowLeft size={16} />
            Home
          </Link>
          {modeNavigation ?? (
            <span className="inline-flex items-center gap-2 rounded-full border border-[#8d78ff]/28 bg-[#7d5cff]/14 px-4 py-2 text-sm font-semibold text-[#ece8ff]">
              {getModeIcon(mode)}
              {controller.activeMode.label}
            </span>
          )}
        </div>

        {controller.timerDurationSeconds !== null ? (
          <SessionTimerPanel
            artistKnowledgePercentage={controller.artistKnowledgePercentage}
            catalogProgress={controller.catalogProgress}
            config={config}
            roundsPlayed={controller.roundsPlayed}
            score={controller.score}
            selectedArtist={controller.selectedArtist}
            songsRemaining={controller.songsRemaining}
            targetScore={controller.targetScore}
            timerRemainingLabel={controller.timerRemainingLabel}
            timerRemainingPercentage={controller.timerRemainingPercentage}
            timerRingStyle={controller.timerRingStyle}
          />
        ) : controller.startingLives !== null ? (
          <SessionHealthPanel
            artistKnowledgePercentage={controller.artistKnowledgePercentage}
            catalogProgress={controller.catalogProgress}
            config={config}
            lastLostLifeIndex={controller.lastLostLifeIndex}
            lifeLossAnimationKey={controller.lifeLossAnimationKey}
            livesRemaining={controller.livesRemaining}
            roundsPlayed={controller.roundsPlayed}
            score={controller.score}
            selectedArtist={controller.selectedArtist}
            startingLives={controller.startingLives}
            targetScore={controller.targetScore}
          />
        ) : (
          <SessionScorePanel
            artistKnowledgePercentage={controller.artistKnowledgePercentage}
            catalogProgress={controller.catalogProgress}
            config={config}
            roundsPlayed={controller.roundsPlayed}
            score={controller.score}
            scorePercentage={controller.scorePercentage}
            scoreRingStyle={controller.scoreRingStyle}
            selectedArtist={controller.selectedArtist}
            songsRemaining={controller.songsRemaining}
            targetScore={controller.targetScore}
          />
        )}

        <section className={`${PLAY_MODE_PANEL_CLASSNAME} play-mode-panel-float order-1 xl:h-full`} style={{ animationDelay: "0.25s" }}>
          <div className="grid gap-0 xl:h-full xl:grid-cols-[390px_minmax(0,1fr)]">
            {controller.usesRandomQuestionSource ? (
              <LeaderboardRandomPanel
                config={config}
                isGameOver={controller.isGameOver}
                isLoadingQuestion={controller.isLoadingQuestion}
                leaderboardRefreshKey={controller.leaderboardRefreshKey}
                mode={leaderboardMode}
                onReset={controller.resetSession}
                onStart={controller.startRandomRun}
                questionLoaded={Boolean(controller.question)}
                roundsPlayed={controller.roundsPlayed}
                score={controller.score}
                selectedArtist={controller.selectedArtist}
              />
            ) : (
              <ArtistSearchPanel
                compactScreenArtistResults={controller.compactScreenArtistResults}
                config={config}
                isGameOver={controller.isGameOver}
                isSearching={controller.isSearching}
                onArtistSelect={controller.loadQuestion}
                onQueryChange={controller.setQuery}
                onReset={controller.resetSession}
                onSearchSubmit={controller.searchArtists}
                query={controller.query}
                searchResults={controller.searchResults}
                selectedArtist={controller.selectedArtist}
              />
            )}

            <LiveBoardPanel
              advanceActionLabel={controller.advanceActionLabel}
              answer={controller.answer}
              artistKnowledgePercentage={controller.artistKnowledgePercentage}
              catalogProgress={controller.catalogProgress}
              config={config}
              correctOption={controller.correctOption}
              errorMessage={controller.errorMessage}
              hasReachedTargetScore={controller.hasReachedTargetScore}
              isCatalogExhausted={controller.isCatalogExhausted}
              isOutOfLives={controller.isOutOfLives}
              isTimerExpired={controller.isTimerExpired}
              isAdvanceDisabled={controller.isAdvanceDisabled}
              isGameOver={controller.isGameOver}
              isLoadingQuestion={controller.isLoadingQuestion}
              isSubmittingAnswer={controller.isSubmittingAnswer}
              leaderboardSaveMessage={controller.leaderboardSaveMessage}
              liveRoundNumber={controller.liveRoundNumber}
              onAdvance={controller.advanceRound}
              onSelectTrack={controller.selectTrack}
              question={controller.question}
              roundsPlayed={controller.roundsPlayed}
              score={controller.score}
              selectedArtist={controller.selectedArtist}
              selectedArtistImageUrl={controller.selectedArtistImageUrl}
              selectedArtistName={controller.selectedArtistName}
              selectedTrackId={controller.selectedTrackId}
              shouldShowAdvanceSparkles={controller.shouldShowAdvanceSparkles}
              startingLives={controller.startingLives}
              targetScore={controller.targetScore}
              timerDurationSeconds={controller.timerDurationSeconds}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
