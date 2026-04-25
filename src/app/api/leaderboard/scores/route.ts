import { NextRequest, NextResponse } from "next/server";

import {
  leaderboardScoreListQuerySchema,
  leaderboardScoreSubmitSchema,
  type LeaderboardMode,
  type LeaderboardScore,
  type LeaderboardScoreSaveResult
} from "@/lib/leaderboard/schemas";
import { createAppError, handleRouteError } from "@/lib/utils/errors";
import type { ApiSuccessResponse } from "@/types/api";
import { createAdminClient } from "@/utils/supabase/admin";
import { createClient } from "@/utils/supabase/server";

export const dynamic = "force-dynamic";

type LeaderboardScoreRow = {
  id: string;
  user_id: string;
  mode: LeaderboardMode;
  score: number;
  rounds_played: number;
  accuracy: number;
  display_name: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

type SubmittedLeaderboardScoreRow = LeaderboardScoreRow & {
  is_new_best: boolean;
};

type ProfileRow = {
  user_id: string;
  display_name: string;
  avatar_url: string | null;
};

function getMetadataString(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function getDisplayName(user: { email?: string; user_metadata: Record<string, unknown> }) {
  return (
    getMetadataString(user.user_metadata.username) ??
    getMetadataString(user.user_metadata.display_name) ??
    getMetadataString(user.email?.split("@")[0]) ??
    "Melodex user"
  );
}

function getAvatarUrl(user: { user_metadata: Record<string, unknown> }) {
  return getMetadataString(user.user_metadata.avatar_url) ?? getMetadataString(user.user_metadata.picture) ?? null;
}

function normalizeScore(row: LeaderboardScoreRow, currentUserId?: string, rank?: number): LeaderboardScore {
  return {
    id: row.id,
    userId: row.user_id,
    mode: row.mode,
    score: row.score,
    roundsPlayed: row.rounds_played,
    accuracy: row.accuracy,
    displayName: row.display_name,
    avatarUrl: row.avatar_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    rank,
    isCurrentUser: currentUserId ? row.user_id === currentUserId : undefined
  };
}

async function upsertPublicProfile(
  supabase: ReturnType<typeof createAdminClient>,
  userId: string,
  displayName: string,
  avatarUrl: string | null
) {
  const { error } = await supabase.from("profiles").upsert(
    {
      user_id: userId,
      display_name: displayName,
      avatar_url: avatarUrl,
      updated_at: new Date().toISOString()
    },
    {
      onConflict: "user_id"
    }
  );

  if (error) {
    throw createAppError(error.message, {
      statusCode: 500,
      code: "INTERNAL_ERROR",
      details: error
    });
  }
}

async function getSignedInUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw createAppError("Log in to use leaderboards.", {
      statusCode: 401,
      code: "UNAUTHORIZED"
    });
  }

  return user;
}

async function getOptionalSignedInUser() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error
    } = await supabase.auth.getUser();

    if (error || !user) {
      return null;
    }

    return user;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getOptionalSignedInUser();
    const query = leaderboardScoreListQuerySchema.parse(Object.fromEntries(request.nextUrl.searchParams));
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("leaderboard_scores")
      .select("id,user_id,mode,score,rounds_played,accuracy,display_name,avatar_url,created_at,updated_at")
      .eq("mode", query.mode)
      .order("score", { ascending: false })
      .order("updated_at", { ascending: true })
      .limit(query.limit);

    if (error) {
      throw createAppError(error.message, {
        statusCode: 500,
        code: "INTERNAL_ERROR",
        details: error
      });
    }

    const scoreRows = data as LeaderboardScoreRow[];
    const userIds = [...new Set(scoreRows.map((row) => row.user_id))];
    let profileByUserId = new Map<string, ProfileRow>();

    if (userIds.length > 0) {
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("user_id,display_name,avatar_url")
        .in("user_id", userIds);

      if (profileError) {
        throw createAppError(profileError.message, {
          statusCode: 500,
          code: "INTERNAL_ERROR",
          details: profileError
        });
      }

      profileByUserId = new Map((profileData as ProfileRow[]).map((profile) => [profile.user_id, profile]));
    }

    return NextResponse.json<ApiSuccessResponse<LeaderboardScore[]>>({
      data: scoreRows.map((row, index) => {
        const profile = profileByUserId.get(row.user_id);

        return normalizeScore(
          {
            ...row,
            display_name: profile?.display_name ?? row.display_name,
            avatar_url: profile?.avatar_url ?? row.avatar_url
          },
          user?.id,
          index + 1
        );
      })
    });
  } catch (error) {
    return handleRouteError(error, {
      route: "/api/leaderboard/scores",
      method: "GET"
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSignedInUser();
    const body = leaderboardScoreSubmitSchema.parse(await request.json());
    const admin = createAdminClient();
    const displayName = getDisplayName(user);
    const avatarUrl = getAvatarUrl(user);

    await upsertPublicProfile(admin, user.id, displayName, avatarUrl);

    const { data, error } = await admin
      .rpc("submit_leaderboard_score", {
        p_user_id: user.id,
        p_mode: body.mode,
        p_score: body.score,
        p_rounds_played: body.roundsPlayed,
        p_accuracy: body.accuracy,
        p_display_name: displayName,
        p_avatar_url: avatarUrl
      })
      .single();

    if (error) {
      throw createAppError(error.message, {
        statusCode: 500,
        code: "INTERNAL_ERROR",
        details: error
      });
    }

    const savedScore = data as SubmittedLeaderboardScoreRow;

    return NextResponse.json<ApiSuccessResponse<LeaderboardScoreSaveResult>>({
      data: {
        score: normalizeScore(savedScore, user.id),
        isNewBest: savedScore.is_new_best
      }
    });
  } catch (error) {
    return handleRouteError(error, {
      route: "/api/leaderboard/scores",
      method: "POST"
    });
  }
}
