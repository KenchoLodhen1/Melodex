import { describe, expect, it } from "vitest";

import { createAnswerToken, verifyAnswerToken } from "@/lib/game/answerToken";

const TEST_SECRET = "test-secret";

describe("answer tokens", () => {
  it("stores the selected mode in the signed payload", () => {
    const token = createAnswerToken(
      {
        questionId: crypto.randomUUID(),
        artistId: "artist-1",
        mode: "standard",
        provider: "deezer",
        correctTrackId: "track-42"
      },
      TEST_SECRET
    );

    const payload = verifyAnswerToken(token, TEST_SECRET);

    expect(payload.mode).toBe("standard");
    expect(payload.correctTrackId).toBe("track-42");
  });
});
