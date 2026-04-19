import type { NormalizedTrack } from "@/lib/providers/types";

const VARIANT_MARKER_PATTERN =
  /\s*[\(\[][^)\]]*\b(remaster(?:ed)?|live|edit|mix|version|acoustic|instrumental|karaoke|mono|stereo|feat(?:uring)?|ft)\b[^)\]]*[\)\]]/gi;
const SUFFIX_VARIANT_PATTERN =
  /\s*[-:]\s*(remaster(?:ed)?(?:\s+\d{4})?|live(?:\s+at.*)?|radio edit|edit|mix|version|acoustic|instrumental|karaoke|mono|stereo|feat(?:uring)?|ft)\b.*$/gi;
const NON_ALPHANUMERIC_PATTERN = /[^a-z0-9]+/gi;

function normalizeTitleKey(title: string): string {
  const stripped = title
    .normalize("NFKD")
    .toLowerCase()
    .replace(VARIANT_MARKER_PATTERN, " ")
    .replace(SUFFIX_VARIANT_PATTERN, " ")
    .replace(NON_ALPHANUMERIC_PATTERN, " ")
    .trim()
    .replace(/\s+/g, " ");

  return stripped || title.toLowerCase().trim();
}

function choosePreferredTrack(current: NormalizedTrack, candidate: NormalizedTrack): NormalizedTrack {
  const currentHasPreview = Boolean(current.previewUrl);
  const candidateHasPreview = Boolean(candidate.previewUrl);

  if (candidateHasPreview && !currentHasPreview) {
    return candidate;
  }

  if (currentHasPreview && !candidateHasPreview) {
    return current;
  }

  const currentRank = current.rank ?? 0;
  const candidateRank = candidate.rank ?? 0;

  if (candidateRank > currentRank) {
    return candidate;
  }

  if (currentRank > candidateRank) {
    return current;
  }

  const currentDuration = current.durationMs ?? 0;
  const candidateDuration = candidate.durationMs ?? 0;

  return candidateDuration > currentDuration ? candidate : current;
}

export function shuffleArray<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }

  return result;
}

export function randomItem<T>(items: readonly T[], random: () => number = Math.random): T {
  if (items.length === 0) {
    throw new RangeError("Cannot select a random item from an empty array.");
  }

  return items[Math.floor(random() * items.length)];
}

export function filterPreviewableTracks(tracks: readonly NormalizedTrack[]): NormalizedTrack[] {
  return tracks.filter((track) => Boolean(track.previewUrl?.trim()));
}

export function dedupeTracksByTitle(tracks: readonly NormalizedTrack[]): NormalizedTrack[] {
  const byTitle = new Map<string, NormalizedTrack>();
  const titleOrder: string[] = [];

  for (const track of tracks) {
    const key = normalizeTitleKey(track.title);
    const existing = byTitle.get(key);

    if (!existing) {
      byTitle.set(key, track);
      titleOrder.push(key);
      continue;
    }

    byTitle.set(key, choosePreferredTrack(existing, track));
  }

  return titleOrder
    .map((key) => byTitle.get(key))
    .filter((track): track is NormalizedTrack => track !== undefined);
}
