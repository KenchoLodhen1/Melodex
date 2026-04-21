import { NextRequest, NextResponse } from "next/server";

import { verifyAnswerToken } from "@/lib/game/answerToken";
import { scoreAnswer } from "@/lib/game/score";
import { getEnv } from "@/lib/config/env";
import { gameAnswerBodySchema } from "@/lib/validation/game";
import { createAppError, handleRouteError } from "@/lib/utils/errors";
import type { ApiSuccessResponse } from "@/types/api";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.json().catch((error: unknown) => {
      throw createAppError("Request body must be valid JSON.", {
        statusCode: 400,
        code: "VALIDATION_ERROR",
        cause: error
      });
    });

    const body = gameAnswerBodySchema.parse(rawBody);
    const payload = verifyAnswerToken(body.answerToken, getEnv().gameAnswerSecret);

    if (payload.questionId !== body.questionId) {
      throw createAppError("Answer token does not match the submitted question.", {
        statusCode: 400,
        code: "INVALID_ANSWER_TOKEN"
      });
    }

    if (payload.mode !== body.mode) {
      throw createAppError("Answer token does not match the submitted game mode.", {
        statusCode: 400,
        code: "INVALID_ANSWER_TOKEN"
      });
    }

    const correct = payload.correctTrackId === body.selectedTrackId;

    return NextResponse.json<
      ApiSuccessResponse<{
        questionId: string;
        correct: boolean;
        selectedTrackId: string;
        correctTrackId: string;
        points: number;
      }>
    >({
      data: {
        questionId: body.questionId,
        correct,
        selectedTrackId: body.selectedTrackId,
        correctTrackId: payload.correctTrackId,
        points: scoreAnswer(correct)
      }
    });
  } catch (error) {
    return handleRouteError(error, {
      route: "/api/game/answer",
      method: "POST"
    });
  }
}
