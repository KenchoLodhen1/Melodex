import { NextRequest, NextResponse } from "next/server";

import { createAnswerToken, verifyAnswerToken } from "@/lib/game/answerToken";
import { buildQuestion } from "@/lib/game/buildQuestion";
import { getEnv } from "@/lib/config/env";
import { dedupeTracksByTitle, filterPreviewableTracks } from "@/lib/game/shuffle";
import { getProvider } from "@/lib/providers";
import { gameQuestionQuerySchema } from "@/lib/validation/game";
import { createAppError, handleRouteError } from "@/lib/utils/errors";
import type { ApiSuccessResponse } from "@/types/api";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const query = gameQuestionQuerySchema.parse({
      artistId: request.nextUrl.searchParams.get("artistId"),
      provider: request.nextUrl.searchParams.get("provider") ?? undefined,
      excludeAnswerTokens: request.nextUrl.searchParams.getAll("excludeAnswerToken")
    });
    const provider = getProvider(query.provider);
    const tracks = await provider.getArtistTracks(query.artistId);

    if (tracks.length === 0) {
      throw createAppError("No tracks were found for the requested artist.", {
        statusCode: 404,
        code: "NOT_FOUND",
        details: {
          artistId: query.artistId,
          provider: query.provider
        }
      });
    }

    const excludedCorrectTrackIds = query.excludeAnswerTokens.flatMap((token) => {
      const payload = verifyAnswerToken(token, getEnv().gameAnswerSecret, {
        ignoreExpiration: true
      });

      if (payload.artistId !== query.artistId || payload.provider !== query.provider) {
        return [];
      }

      return payload.correctTrackId;
    });
    const question = buildQuestion(tracks, {
      excludedCorrectTrackIds
    });
    const totalPlayableTrackCount = dedupeTracksByTitle(filterPreviewableTracks(tracks)).length;
    const answerToken = createAnswerToken(
      {
        questionId: question.questionId,
        artistId: query.artistId,
        provider: query.provider,
        correctTrackId: question.correctTrack.id
      },
      getEnv().gameAnswerSecret
    );

    return NextResponse.json<
      ApiSuccessResponse<{
        questionId: string;
        artistId: string;
        provider: typeof query.provider;
        previewUrl: string;
        options: typeof question.options;
        answerToken: string;
        totalPlayableTrackCount: number;
      }>
    >({
      data: {
        questionId: question.questionId,
        artistId: query.artistId,
        provider: query.provider,
        previewUrl: question.previewUrl,
        options: question.options,
        answerToken,
        totalPlayableTrackCount
      }
    });
  } catch (error) {
    return handleRouteError(error, {
      route: "/api/game/question",
      method: "GET"
    });
  }
}
