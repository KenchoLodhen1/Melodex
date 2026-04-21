import { z } from "zod";

export const gameModeValues = ["standard", "daily", "streak", "arcade", "versus"] as const;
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
  daily: {
    slug: "daily",
    label: "Daily",
    homepageDescription: "One featured challenge each day with a fresh set of songs to identify.",
    isLive: false,
    comingSoonCopy: "Daily mode will add a once-per-day shared challenge with its own cadence and leaderboard feel."
  },
  streak: {
    slug: "streak",
    label: "Streak",
    homepageDescription: "Chain correct guesses together and see how long you can keep the run alive.",
    isLive: false,
    comingSoonCopy: "Streak mode will center the whole run around momentum, pressure, and protecting your combo."
  },
  arcade: {
    slug: "arcade",
    label: "Arcade",
    homepageDescription: "Faster rounds, quicker decisions, and nonstop music trivia pressure.",
    isLive: false,
    comingSoonCopy: "Arcade mode will push faster pacing and tighter decision windows than the standard ruleset."
  },
  versus: {
    slug: "versus",
    label: "Versus",
    homepageDescription: "Go head-to-head and see who can identify the song first.",
    isLive: false,
    comingSoonCopy: "Versus mode will introduce a direct competitive flow built for player-against-player matchups."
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
