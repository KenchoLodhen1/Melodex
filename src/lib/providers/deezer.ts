import type { MusicProvider, NormalizedArtist, NormalizedTrack, ProviderStatus } from "@/lib/providers/types";
import { fetchJson } from "@/lib/utils/fetchJson";
import { createAppError } from "@/lib/utils/errors";

const DEEZER_BASE_URL = "https://api.deezer.com";
const DEFAULT_SEARCH_LIMIT = 10;
const DEFAULT_TRACK_LIMIT = 50;

type DeezerApiError = {
  error?: {
    type?: string;
    message?: string;
    code?: number;
  };
};

type DeezerArtist = {
  id?: number;
  name?: string;
  link?: string;
  picture?: string;
  picture_small?: string;
  picture_medium?: string;
  picture_big?: string;
  picture_xl?: string;
};

type DeezerAlbum = {
  title?: string;
  cover?: string;
  cover_small?: string;
  cover_medium?: string;
  cover_big?: string;
  cover_xl?: string;
};

type DeezerTrack = {
  id?: number;
  title?: string;
  title_short?: string;
  preview?: string;
  duration?: number;
  rank?: number;
  link?: string;
  artist?: DeezerArtist;
  album?: DeezerAlbum;
};

type DeezerListResponse<T> = DeezerApiError & {
  data?: T[];
  total?: number;
  next?: string;
};

function selectArtistImage(artist: DeezerArtist) {
  return artist.picture_xl ?? artist.picture_big ?? artist.picture_medium ?? artist.picture_small ?? artist.picture;
}

function selectAlbumArtwork(album?: DeezerAlbum) {
  return album?.cover_xl ?? album?.cover_big ?? album?.cover_medium ?? album?.cover_small ?? album?.cover;
}

function assertNoDeezerError(response: DeezerApiError, resource: string) {
  if (!response.error) {
    return;
  }

  throw createAppError(response.error.message ?? `Deezer returned an error for ${resource}.`, {
    statusCode: 502,
    code: "UPSTREAM_PROVIDER_ERROR",
    details: {
      provider: "deezer",
      resource,
      deezerError: response.error
    }
  });
}

function normalizeArtist(artist: DeezerArtist): NormalizedArtist | null {
  if (artist.id == null || !artist.name) {
    return null;
  }

  return {
    id: String(artist.id),
    provider: "deezer",
    name: artist.name,
    imageUrl: selectArtistImage(artist),
    linkUrl: artist.link
  };
}

function normalizeTrack(artistId: string, track: DeezerTrack): NormalizedTrack | null {
  const id = track.id;
  const title = track.title_short ?? track.title;
  const artistName = track.artist?.name;

  if (id == null || !title || !artistName) {
    return null;
  }

  return {
    id: String(id),
    provider: "deezer",
    artistId,
    artistName,
    title,
    fullTitle: track.title,
    albumTitle: track.album?.title,
    artworkUrl: selectAlbumArtwork(track.album),
    previewUrl: track.preview ?? undefined,
    durationMs: typeof track.duration === "number" ? track.duration * 1000 : undefined,
    linkUrl: track.link,
    rank: track.rank
  };
}

export const deezerProvider: MusicProvider = {
  name: "deezer",
  getStatus(): ProviderStatus {
    return {
      name: "deezer",
      status: "ready"
    };
  },
  async searchArtists(query: string): Promise<NormalizedArtist[]> {
    const url = `${DEEZER_BASE_URL}/search/artist?q=${encodeURIComponent(query)}&limit=${DEFAULT_SEARCH_LIMIT}`;
    const response = await fetchJson<DeezerListResponse<DeezerArtist>>(url, {
      provider: "deezer",
      resource: "searchArtists"
    });

    assertNoDeezerError(response, "searchArtists");

    return (response.data ?? [])
      .map(normalizeArtist)
      .filter((artist): artist is NormalizedArtist => artist !== null);
  },
  async getArtistTracks(artistId: string): Promise<NormalizedTrack[]> {
    const url = `${DEEZER_BASE_URL}/artist/${encodeURIComponent(artistId)}/top?limit=${DEFAULT_TRACK_LIMIT}`;
    const response = await fetchJson<DeezerListResponse<DeezerTrack>>(url, {
      provider: "deezer",
      resource: "getArtistTracks"
    });

    assertNoDeezerError(response, "getArtistTracks");

    return (response.data ?? [])
      .map((track) => normalizeTrack(artistId, track))
      .filter((track): track is NormalizedTrack => track !== null);
  }
};
