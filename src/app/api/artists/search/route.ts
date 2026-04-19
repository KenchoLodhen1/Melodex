import { NextRequest, NextResponse } from "next/server";

import { getProvider } from "@/lib/providers";
import { artistSearchQuerySchema } from "@/lib/validation/artist";
import { handleRouteError } from "@/lib/utils/errors";
import type { ApiSuccessResponse } from "@/types/api";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const query = artistSearchQuerySchema.parse(Object.fromEntries(request.nextUrl.searchParams));
    const provider = getProvider(query.provider);
    const artists = await provider.searchArtists(query.q);

    return NextResponse.json<
      ApiSuccessResponse<typeof artists, { provider: typeof query.provider; query: string; count: number }>
    >({
      data: artists,
      meta: {
        provider: query.provider,
        query: query.q,
        count: artists.length
      }
    });
  } catch (error) {
    return handleRouteError(error, {
      route: "/api/artists/search",
      method: "GET"
    });
  }
}
