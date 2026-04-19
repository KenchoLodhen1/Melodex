import { z } from "zod";

const DEFAULT_UPSTREAM_TIMEOUT_MS = 8_000;
const DEFAULT_GAME_ANSWER_SECRET = "development-answer-secret-change-me";
const optionalNonEmptyString = z.preprocess((value) => {
  if (typeof value !== "string") {
    return value;
  }

  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}, z.string().min(1).optional());

const rawEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  GAME_ANSWER_SECRET: optionalNonEmptyString,
  UPSTREAM_TIMEOUT_MS: z.coerce.number().int().positive().max(60_000).default(DEFAULT_UPSTREAM_TIMEOUT_MS),
  APPLE_MUSIC_DEVELOPER_TOKEN: optionalNonEmptyString,
  APPLE_MUSIC_STOREFRONT: z.string().trim().length(2).default("us"),
  SPOTIFY_CLIENT_ID: optionalNonEmptyString,
  SPOTIFY_CLIENT_SECRET: optionalNonEmptyString
});

export type AppEnv = {
  nodeEnv: "development" | "test" | "production";
  upstreamTimeoutMs: number;
  gameAnswerSecret: string;
  isFallbackAnswerSecret: boolean;
  appleMusic: {
    developerToken?: string;
    storefront: string;
    configured: boolean;
  };
  spotify: {
    clientId?: string;
    clientSecret?: string;
    configured: boolean;
  };
};

let cachedEnv: AppEnv | undefined;

function buildEnv(): AppEnv {
  const parsed = rawEnvSchema.parse(process.env);
  const gameAnswerSecret = parsed.GAME_ANSWER_SECRET ?? DEFAULT_GAME_ANSWER_SECRET;

  return {
    nodeEnv: parsed.NODE_ENV,
    upstreamTimeoutMs: parsed.UPSTREAM_TIMEOUT_MS,
    gameAnswerSecret,
    isFallbackAnswerSecret: parsed.GAME_ANSWER_SECRET == null,
    appleMusic: {
      developerToken: parsed.APPLE_MUSIC_DEVELOPER_TOKEN,
      storefront: parsed.APPLE_MUSIC_STOREFRONT,
      configured: Boolean(parsed.APPLE_MUSIC_DEVELOPER_TOKEN)
    },
    spotify: {
      clientId: parsed.SPOTIFY_CLIENT_ID,
      clientSecret: parsed.SPOTIFY_CLIENT_SECRET,
      configured: Boolean(parsed.SPOTIFY_CLIENT_ID && parsed.SPOTIFY_CLIENT_SECRET)
    }
  };
}

export function getEnv(): AppEnv {
  cachedEnv ??= buildEnv();
  return cachedEnv;
}
