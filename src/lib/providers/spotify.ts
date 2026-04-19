import { getEnv } from "@/lib/config/env";
import type { MusicProvider, ProviderStatus } from "@/lib/providers/types";
import { createAppError } from "@/lib/utils/errors";

function createSpotifyUnavailableError() {
  const env = getEnv();

  if (!env.spotify.configured) {
    return createAppError("Spotify is not configured.", {
      statusCode: 400,
      code: "PROVIDER_NOT_CONFIGURED"
    });
  }

  return createAppError("Spotify is not implemented in this version.", {
    statusCode: 400,
    code: "PROVIDER_NOT_IMPLEMENTED"
  });
}

export const spotifyProvider: MusicProvider = {
  name: "spotify",
  getStatus(): ProviderStatus {
    const env = getEnv();

    return {
      name: "spotify",
      status: env.spotify.configured ? "not_implemented" : "not_configured",
      message: env.spotify.configured
        ? "Credentials are present but the adapter is not implemented yet."
        : "Missing SPOTIFY_CLIENT_ID or SPOTIFY_CLIENT_SECRET."
    };
  },
  async searchArtists() {
    throw createSpotifyUnavailableError();
  },
  async getArtistTracks() {
    throw createSpotifyUnavailableError();
  }
};
