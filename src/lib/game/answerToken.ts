import { createHmac, timingSafeEqual } from "node:crypto";

import { z } from "zod";

import { playableGameModeSchema, type PlayableGameMode } from "@/lib/game/modes";
import type { MusicProviderName } from "@/lib/providers/types";
import { createAppError } from "@/lib/utils/errors";

const DEFAULT_TOKEN_TTL_SECONDS = 15 * 60;

const answerTokenPayloadSchema = z.object({
  questionId: z.string().uuid(),
  artistId: z.string().min(1),
  mode: playableGameModeSchema,
  provider: z.enum(["deezer", "apple", "spotify"]),
  correctTrackId: z.string().min(1),
  expiresAt: z.number().int().positive()
});

export type AnswerTokenPayload = z.infer<typeof answerTokenPayloadSchema>;

type CreateAnswerTokenInput = {
  questionId: string;
  artistId: string;
  mode: PlayableGameMode;
  provider: MusicProviderName;
  correctTrackId: string;
};

type VerifyAnswerTokenOptions = {
  ignoreExpiration?: boolean;
};

function signPayload(serializedPayload: string, secret: string): string {
  return createHmac("sha256", secret).update(serializedPayload).digest("base64url");
}

export function createAnswerToken(
  input: CreateAnswerTokenInput,
  secret: string,
  ttlSeconds: number = DEFAULT_TOKEN_TTL_SECONDS
): string {
  const payload: AnswerTokenPayload = {
    ...input,
    expiresAt: Date.now() + ttlSeconds * 1000
  };

  const serializedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = signPayload(serializedPayload, secret);

  return `${serializedPayload}.${signature}`;
}

export function verifyAnswerToken(
  token: string,
  secret: string,
  options: VerifyAnswerTokenOptions = {}
): AnswerTokenPayload {
  const [serializedPayload, signature] = token.split(".");

  if (!serializedPayload || !signature) {
    throw createAppError("Answer token is malformed.", {
      statusCode: 400,
      code: "INVALID_ANSWER_TOKEN"
    });
  }

  const expectedSignature = signPayload(serializedPayload, secret);
  const providedSignature = Buffer.from(signature);
  const expectedSignatureBuffer = Buffer.from(expectedSignature);

  if (
    providedSignature.length !== expectedSignatureBuffer.length ||
    !timingSafeEqual(providedSignature, expectedSignatureBuffer)
  ) {
    throw createAppError("Answer token signature is invalid.", {
      statusCode: 400,
      code: "INVALID_ANSWER_TOKEN"
    });
  }

  let parsedPayload: unknown;

  try {
    parsedPayload = JSON.parse(Buffer.from(serializedPayload, "base64url").toString("utf8"));
  } catch (error) {
    throw createAppError("Answer token payload is invalid.", {
      statusCode: 400,
      code: "INVALID_ANSWER_TOKEN",
      cause: error
    });
  }

  const payload = answerTokenPayloadSchema.parse(parsedPayload);

  if (!options.ignoreExpiration && payload.expiresAt < Date.now()) {
    throw createAppError("Answer token has expired.", {
      statusCode: 400,
      code: "INVALID_ANSWER_TOKEN"
    });
  }

  return payload;
}
