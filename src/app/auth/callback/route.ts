import { NextResponse, type NextRequest } from "next/server";

import { createClient } from "@/utils/supabase/server";

function normalizeRedirectPath(value: string | null) {
  return value?.startsWith("/") ? value : "/";
}

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const redirectTo = normalizeRedirectPath(requestUrl.searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(new URL(redirectTo, requestUrl.origin));
    }
  }

  return NextResponse.redirect(new URL("/login?error=auth-callback", requestUrl.origin));
}
