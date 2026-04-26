export type MusicProviderName = "deezer" | "apple" | "spotify";

export type ProviderReadiness = "ready" | "not_configured" | "not_implemented";

export type ProviderStatus = {
  name: MusicProviderName;
  status: ProviderReadiness;
  message?: string;
};

export type NormalizedArtist = {
  id: string;
  provider: MusicProviderName;
  name: string;
  imageUrl?: string;
  linkUrl?: string;
};

export type NormalizedTrack = {
  id: string;
  provider: MusicProviderName;
  artistId: string;
  artistName: string;
  title: string;
  fullTitle?: string;
  albumTitle?: string;
  artworkUrl?: string;
  previewUrl?: string;
  durationMs?: number;
  linkUrl?: string;
  rank?: number;
};

export interface MusicProvider {
  readonly name: MusicProviderName;
  getStatus(): ProviderStatus;
  searchArtists(query: string): Promise<NormalizedArtist[]>;
  getArtistTracks(artistId: string): Promise<NormalizedTrack[]>;
}
