import { z } from "zod";

export const gameModeValues = ["standard", "health", "leaderboard", "timer"] as const;
export const gameModeSchema = z.enum(gameModeValues);
export const playableGameModeValues = ["standard", "health", "timer"] as const;
export const playableGameModeSchema = z.enum(playableGameModeValues);

export type GameMode = z.infer<typeof gameModeSchema>;
export type PlayableGameMode = z.infer<typeof playableGameModeSchema>;

export type GameModeConfig = {
  slug: GameMode;
  label: string;
  homepageDescription: string;
  isLive: boolean;
  requiresAuth: boolean;
  comingSoonCopy: string;
};

export type ResolvedPlayRoute =
  | {
      status: "live";
      config: GameModeConfig;
    }
  | {
      status: "coming-soon";
      config: GameModeConfig;
    };

const gameModeConfigBySlug: Record<GameMode, GameModeConfig> = {
  standard: {
    slug: "standard",
    label: "Standard",
    homepageDescription: "Standard rules. Hear the clip and choose the correct song title 10 times.",
    isLive: true,
    requiresAuth: false,
    comingSoonCopy: "Standard mode is already live and ready to play."
  },
  health: {
    slug: "health",
    label: "Health",
    homepageDescription: "Start with three hearts. Every missed song costs one, so protect the run.",
    isLive: true,
    requiresAuth: false,
    comingSoonCopy: "Health mode is already live and ready to play."
  },
  leaderboard: {
    slug: "leaderboard",
    label: "Leaderboard",
    homepageDescription: "Climb the leaderboard in ranked music trivia runs and compete for the top score.",
    isLive: true,
    requiresAuth: true,
    comingSoonCopy: "Leaderboard mode combines ranked runs across each live game mode."
  },
  timer: {
    slug: "timer",
    label: "Timer",
    homepageDescription: "Beat the clock in timed music trivia rounds where every guess matters.",
    isLive: true,
    requiresAuth: false,
    comingSoonCopy: "Timer mode will turn each run into a race against the clock with tighter decision windows."
  }
};

export const DEFAULT_GAME_MODE: GameMode = "standard";
export const GAME_MODE_LIST = gameModeValues.map((mode) => gameModeConfigBySlug[mode]);

export function isGameMode(value: string): value is GameMode {
  return gameModeSchema.safeParse(value).success;
}

export function isPlayableGameMode(value: string): value is PlayableGameMode {
  return playableGameModeSchema.safeParse(value).success;
}

export function getGameModeConfig(mode: GameMode): GameModeConfig;
export function getGameModeConfig(mode: string): GameModeConfig | null;
export function getGameModeConfig(mode: string): GameModeConfig | null {
  return isGameMode(mode) ? gameModeConfigBySlug[mode] : null;
}

export function getGameModePath(mode: GameMode): `/play/${GameMode}` {
  return `/play/${mode}` as const;
}

export function isGameModeAuthRequired(mode: string) {
  return getGameModeConfig(mode)?.requiresAuth ?? false;
}

export function resolvePlayRoute(mode: string): ResolvedPlayRoute | null {
  const config = getGameModeConfig(mode);

  if (!config) {
    return null;
  }

  return {
    status: config.isLive ? "live" : "coming-soon",
    config
  };
}
