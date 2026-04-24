import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { createClient } from "@/utils/supabase/server";

import { AuthForm } from "./auth-form";

export const metadata: Metadata = {
  title: "Log in | Melodex",
  description: "Log in or create a Melodex account."
};

type LoginPageProps = {
  searchParams?: Promise<{
    error?: string;
    next?: string;
  }>;
};

function normalizeRedirectPath(value: string | undefined) {
  return value?.startsWith("/") ? value : "/";
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const resolvedSearchParams = await searchParams;
  const redirectTo = normalizeRedirectPath(resolvedSearchParams?.next);
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (user) {
    redirect(redirectTo);
  }

  return (
    <AuthForm
      initialErrorMessage={resolvedSearchParams?.error === "auth-callback" ? "Could not complete authentication. Try again." : undefined}
      redirectTo={redirectTo}
    />
  );
}
