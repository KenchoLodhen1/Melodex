import { z } from "zod";

export const leaderboardModeValues = ["health", "timer"] as const;
export const leaderboardModeSchema = z.enum(leaderboardModeValues);

export type LeaderboardMode = z.infer<typeof leaderboardModeSchema>;

export const leaderboardScoreSubmitSchema = z.object({
  mode: leaderboardModeSchema,
  score: z.number().int().min(0).max(100000),
  roundsPlayed: z.number().int().min(0).max(100000),
  accuracy: z.number().int().min(0).max(100)
});

export const leaderboardScoreListQuerySchema = z.object({
  mode: leaderboardModeSchema,
  limit: z.coerce.number().int().min(1).max(50).default(10)
});

export type LeaderboardScore = {
  id: string;
  userId: string;
  mode: LeaderboardMode;
  score: number;
  roundsPlayed: number;
  accuracy: number;
  displayName: string;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
  rank?: number;
  isCurrentUser?: boolean;
};

export type LeaderboardScoreSaveResult = {
  score: LeaderboardScore;
  isNewBest: boolean;
};
