import { NextRequest, NextResponse } from "next/server";

import { getProvider } from "@/lib/providers";
import { artistRouteParamsSchema, artistTracksQuerySchema } from "@/lib/validation/artist";
import { createAppError, handleRouteError } from "@/lib/utils/errors";
import type { ApiSuccessResponse } from "@/types/api";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    artistId: string;
  }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const params = artistRouteParamsSchema.parse(await context.params);
    const query = artistTracksQuerySchema.parse(Object.fromEntries(request.nextUrl.searchParams));
    const provider = getProvider(query.provider);
    const tracks = await provider.getArtistTracks(params.artistId);

    if (tracks.length === 0) {
      throw createAppError("No tracks were found for the requested artist.", {
        statusCode: 404,
        code: "NOT_FOUND",
        details: {
          artistId: params.artistId,
          provider: query.provider
        }
      });
    }

    return NextResponse.json<
      ApiSuccessResponse<typeof tracks, { artistId: string; provider: typeof query.provider; count: number }>
    >({
      data: tracks,
      meta: {
        artistId: params.artistId,
        provider: query.provider,
        count: tracks.length
      }
    });
  } catch (error) {
    return handleRouteError(error, {
      route: "/api/artists/[artistId]/tracks",
      method: "GET"
    });
  }
}
