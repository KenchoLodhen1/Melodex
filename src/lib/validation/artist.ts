import { z } from "zod";

export const providerSchema = z.enum(["deezer", "apple", "spotify"]).default("deezer");

export const artistSearchQuerySchema = z.object({
  q: z.string().trim().min(1, "Query is required."),
  provider: providerSchema
});

export const artistTracksQuerySchema = z.object({
  provider: providerSchema
});

export const artistRouteParamsSchema = z.object({
  artistId: z.string().trim().min(1, "Artist ID is required.")
});
