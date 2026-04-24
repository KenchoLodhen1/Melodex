import { z } from "zod";

export const gameModeValues = ["standard", "health", "streak", "timer"] as const;
export const gameModeSchema = z.enum(gameModeValues);

export type GameMode = z.infer<typeof gameModeSchema>;

export type GameModeConfig = {
  slug: GameMode;
  label: string;
  homepageDescription: string;
  isLive: boolean;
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
    comingSoonCopy: "Standard mode is already live and ready to play."
  },
  health: {
    slug: "health",
    label: "Health",
    homepageDescription: "Start with three hearts. Every missed song costs one, so protect the run.",
    isLive: true,
    comingSoonCopy: "Health mode is already live and ready to play."
  },
  streak: {
    slug: "streak",
    label: "Streak",
    homepageDescription: "Chain correct guesses together and see how long you can keep the run alive.",
    isLive: false,
    comingSoonCopy: "Streak mode will center the whole run around momentum, pressure, and protecting your combo."
  },
  timer: {
    slug: "timer",
    label: "Timer",
    homepageDescription: "Beat the clock in timed music trivia rounds where every guess matters.",
    isLive: true,
    comingSoonCopy: "Timer mode will turn each run into a race against the clock with tighter decision windows."
  }
};

export const DEFAULT_GAME_MODE: GameMode = "standard";
export const GAME_MODE_LIST = gameModeValues.map((mode) => gameModeConfigBySlug[mode]);

export function isGameMode(value: string): value is GameMode {
  return gameModeSchema.safeParse(value).success;
}

export function getGameModeConfig(mode: GameMode): GameModeConfig;
export function getGameModeConfig(mode: string): GameModeConfig | null;
export function getGameModeConfig(mode: string): GameModeConfig | null {
  return isGameMode(mode) ? gameModeConfigBySlug[mode] : null;
}

export function getGameModePath(mode: GameMode): `/play/${GameMode}` {
  return `/play/${mode}` as const;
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
