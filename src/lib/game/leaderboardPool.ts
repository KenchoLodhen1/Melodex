import { dedupeTracksByTitle, filterPreviewableTracks } from "@/lib/game/shuffle";
import type { NormalizedTrack } from "@/lib/providers/types";

export const LEADERBOARD_ARTIST_QUERIES = [
  "Taylor Swift",
  "Drake",
  "The Weeknd",
  "Bad Bunny",
  "Ariana Grande",
  "Bruno Mars",
  "Billie Eilish",
  "Dua Lipa",
  "Olivia Rodrigo",
  "Rihanna",
  "Post Malone",
  "Travis Scott",
  "Kendrick Lamar",
  "SZA",
  "Doja Cat",
  "Ed Sheeran",
  "Adele",
  "Justin Bieber",
  "Lady Gaga",
  "Maroon 5",
  "Coldplay",
  "Imagine Dragons",
  "Miley Cyrus",
  "Harry Styles",
  "Shakira",
  "BTS",
  "Blackpink",
  "Sabrina Carpenter",
  "Morgan Wallen",
  "Arctic Monkeys",
  "Paramore",
  "Khalid"
] as const;

const LEADERBOARD_TRACK_POOL_SIZE = 25;

export function selectPopularLeaderboardTracks(tracks: readonly NormalizedTrack[]) {
  const originalIndexById = new Map(tracks.map((track, index) => [track.id, index]));

  return dedupeTracksByTitle(filterPreviewableTracks(tracks))
    .sort((leftTrack, rightTrack) => {
      const rankDifference = (rightTrack.rank ?? 0) - (leftTrack.rank ?? 0);

      if (rankDifference !== 0) {
        return rankDifference;
      }

      return (originalIndexById.get(leftTrack.id) ?? 0) - (originalIndexById.get(rightTrack.id) ?? 0);
    })
    .slice(0, LEADERBOARD_TRACK_POOL_SIZE);
}
