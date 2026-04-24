import { NextResponse } from "next/server";

import { createAdminClient } from "@/utils/supabase/admin";
import { createClient } from "@/utils/supabase/server";

const AVATAR_BUCKET = "avatars";

export const runtime = "nodejs";

export async function DELETE() {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "Log in again to delete your account." }, { status: 401 });
  }

  let admin: ReturnType<typeof createAdminClient>;

  try {
    admin = createAdminClient();
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Supabase admin access is not configured."
      },
      { status: 501 }
    );
  }

  const { error: signOutError } = await supabase.auth.signOut();

  if (signOutError) {
    return NextResponse.json({ error: signOutError.message }, { status: 500 });
  }

  await admin.storage.from(AVATAR_BUCKET).remove([`${user.id}/profile`]);

  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);

  if (deleteError) {
    return NextResponse.json({ error: deleteError.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
