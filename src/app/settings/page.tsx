import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { createClient } from "@/utils/supabase/server";

import { SettingsForm } from "./settings-form";

export const metadata: Metadata = {
  title: "Settings | Melodex",
  description: "Manage your Melodex account settings."
};

function getMetadataString(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent("/settings")}`);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name,avatar_url")
    .eq("user_id", user.id)
    .maybeSingle();

  const username =
    getMetadataString(profile?.display_name) ??
    getMetadataString(user.user_metadata.username) ??
    getMetadataString(user.user_metadata.display_name) ??
    "";
  const avatarUrl =
    getMetadataString(profile?.avatar_url) ??
    getMetadataString(user.user_metadata.avatar_url) ??
    getMetadataString(user.user_metadata.picture);

  return <SettingsForm email={user.email} initialAvatarUrl={avatarUrl} initialUsername={username} />;
}
