import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { createAnswerToken, verifyAnswerToken } from "@/lib/game/answerToken";
import { buildQuestion } from "@/lib/game/buildQuestion";
import { LEADERBOARD_ARTIST_QUERIES, selectPopularLeaderboardTracks } from "@/lib/game/leaderboardPool";
import { shuffleArray } from "@/lib/game/shuffle";
import { getEnv } from "@/lib/config/env";
import { getProvider } from "@/lib/providers";
import type { NormalizedArtist } from "@/lib/providers/types";
import { providerSchema } from "@/lib/validation/artist";
import { createAppError, handleRouteError, isAppError } from "@/lib/utils/errors";
import type { ApiSuccessResponse } from "@/types/api";
import { createClient } from "@/utils/supabase/server";

export const dynamic = "force-dynamic";

const leaderboardQuestionQuerySchema = z.object({
  mode: z.enum(["health", "timer"]),
  provider: providerSchema,
  excludeAnswerTokens: z.array(z.string().trim().min(1)).default([])
});

function selectArtistFromResults(query: string, artists: NormalizedArtist[]) {
  const normalizedQuery = query.toLowerCase();

  return artists.find((artist) => artist.name.toLowerCase() === normalizedQuery) ?? artists[0] ?? null;
}

function shouldTryAnotherArtist(error: unknown) {
  return isAppError(error) && (error.code === "INSUFFICIENT_TRACKS" || error.code === "CATALOG_EXHAUSTED");
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError
    } = await supabase.auth.getUser();

    if (userError || !user) {
      throw createAppError("Log in to play leaderboard runs.", {
        statusCode: 401,
        code: "UNAUTHORIZED"
      });
    }

    const query = leaderboardQuestionQuerySchema.parse({
      mode: request.nextUrl.searchParams.get("mode") ?? undefined,
      provider: request.nextUrl.searchParams.get("provider") ?? undefined,
      excludeAnswerTokens: request.nextUrl.searchParams.getAll("excludeAnswerToken")
    });
    const provider = getProvider(query.provider);
    const answerTokenPayloads = query.excludeAnswerTokens.map((token) =>
      verifyAnswerToken(token, getEnv().gameAnswerSecret, {
        ignoreExpiration: true
      })
    );
    let lastPoolError: unknown = null;

    for (const artistQuery of shuffleArray(LEADERBOARD_ARTIST_QUERIES)) {
      const artists = await provider.searchArtists(artistQuery);
      const artist = selectArtistFromResults(artistQuery, artists);

      if (!artist) {
        continue;
      }

      const excludedCorrectTrackIds = answerTokenPayloads.flatMap((payload) => {
        if (payload.artistId !== artist.id || payload.mode !== query.mode || payload.provider !== query.provider) {
          return [];
        }

        return payload.correctTrackId;
      });

      try {
        const tracks = selectPopularLeaderboardTracks(await provider.getArtistTracks(artist.id));
        const question = buildQuestion(tracks, {
          excludedCorrectTrackIds
        });
        const answerToken = createAnswerToken(
          {
            questionId: question.questionId,
            artistId: artist.id,
            mode: query.mode,
            provider: query.provider,
            correctTrackId: question.correctTrack.id
          },
          getEnv().gameAnswerSecret
        );

        return NextResponse.json<
          ApiSuccessResponse<{
            questionId: string;
            artistId: string;
            artist: NormalizedArtist;
            mode: typeof query.mode;
            provider: typeof query.provider;
            previewUrl: string;
            options: typeof question.options;
            answerToken: string;
            totalPlayableTrackCount: number;
          }>
        >({
          data: {
            questionId: question.questionId,
            artistId: artist.id,
            artist,
            mode: query.mode,
            provider: query.provider,
            previewUrl: question.previewUrl,
            options: question.options,
            answerToken,
            totalPlayableTrackCount: tracks.length
          }
        });
      } catch (error) {
        if (!shouldTryAnotherArtist(error)) {
          throw error;
        }

        lastPoolError = error;
      }
    }

    throw createAppError("Could not build a leaderboard question from the popular song pool.", {
      statusCode: 422,
      code: "INSUFFICIENT_TRACKS",
      details: {
        attemptedArtistCount: LEADERBOARD_ARTIST_QUERIES.length,
        lastError: lastPoolError instanceof Error ? lastPoolError.message : undefined
      }
    });
  } catch (error) {
    return handleRouteError(error, {
      route: "/api/game/leaderboard-question",
      method: "GET"
    });
  }
}
