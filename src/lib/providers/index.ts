import { appleProvider } from "@/lib/providers/apple";
import { deezerProvider } from "@/lib/providers/deezer";
import { spotifyProvider } from "@/lib/providers/spotify";
import type { MusicProvider, MusicProviderName, ProviderStatus } from "@/lib/providers/types";
import { createAppError } from "@/lib/utils/errors";

const providerRegistry: Record<MusicProviderName, MusicProvider> = {
  deezer: deezerProvider,
  apple: appleProvider,
  spotify: spotifyProvider
};

export function getProvider(providerName: MusicProviderName): MusicProvider {
  const provider = providerRegistry[providerName];

  if (!provider) {
    throw createAppError(`Unsupported provider: ${providerName}.`, {
      statusCode: 400,
      code: "VALIDATION_ERROR"
    });
  }

  return provider;
}

export function listProviderStatuses(): ProviderStatus[] {
  return Object.values(providerRegistry).map((provider) => provider.getStatus());
}
