import { describe, expect, it } from "vitest";
import { z } from "zod";

import { gameAnswerBodySchema, gameQuestionQuerySchema } from "@/lib/validation/game";

describe("game validation", () => {
  it("accepts the standard mode in question and answer payloads", () => {
    expect(
      gameQuestionQuerySchema.parse({
        artistId: "artist-1",
        mode: "standard",
        provider: "deezer"
      })
    ).toMatchObject({
      artistId: "artist-1",
      mode: "standard",
      provider: "deezer",
      excludeAnswerTokens: []
    });

    expect(
      gameAnswerBodySchema.parse({
        mode: "standard",
        questionId: crypto.randomUUID(),
        selectedTrackId: "track-1",
        answerToken: "signed-token"
      })
    ).toMatchObject({
      mode: "standard",
      selectedTrackId: "track-1"
    });
  });

  it("rejects unknown modes", () => {
    expect(() =>
      gameQuestionQuerySchema.parse({
        artistId: "artist-1",
        mode: "hardcore",
        provider: "deezer"
      })
    ).toThrow(z.ZodError);

    expect(() =>
      gameAnswerBodySchema.parse({
        mode: "hardcore",
        questionId: crypto.randomUUID(),
        selectedTrackId: "track-1",
        answerToken: "signed-token"
      })
    ).toThrow(z.ZodError);
  });
});
