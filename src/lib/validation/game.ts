import { z } from "zod";

import { gameModeSchema } from "@/lib/game/modes";
import { providerSchema } from "@/lib/validation/artist";

export const gameQuestionQuerySchema = z.object({
  artistId: z.string().trim().min(1, "Artist ID is required."),
  mode: gameModeSchema,
  provider: providerSchema,
  excludeAnswerTokens: z.array(z.string().trim().min(1)).default([])
});

export const gameAnswerBodySchema = z.object({
  mode: gameModeSchema,
  questionId: z.string().trim().uuid("Question ID must be a UUID."),
  selectedTrackId: z.string().trim().min(1, "Selected track ID is required."),
  answerToken: z.string().trim().min(1, "Answer token is required.")
});
