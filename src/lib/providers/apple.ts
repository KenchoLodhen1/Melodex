import { getEnv } from "@/lib/config/env";
import type { MusicProvider, ProviderStatus } from "@/lib/providers/types";
import { createAppError } from "@/lib/utils/errors";

function createAppleUnavailableError() {
  const env = getEnv();

  if (!env.appleMusic.configured) {
    return createAppError("Apple Music is not configured.", {
      statusCode: 400,
      code: "PROVIDER_NOT_CONFIGURED"
    });
  }

  return createAppError("Apple Music is not implemented in this version.", {
    statusCode: 400,
    code: "PROVIDER_NOT_IMPLEMENTED"
  });
}

export const appleProvider: MusicProvider = {
  name: "apple",
  getStatus(): ProviderStatus {
    const env = getEnv();

    return {
      name: "apple",
      status: env.appleMusic.configured ? "not_implemented" : "not_configured",
      message: env.appleMusic.configured
        ? "Credentials are present but the adapter is not implemented yet."
        : "Missing APPLE_MUSIC_DEVELOPER_TOKEN."
    };
  },
  async searchArtists() {
    throw createAppleUnavailableError();
  },
  async getArtistTracks() {
    throw createAppleUnavailableError();
  }
};
