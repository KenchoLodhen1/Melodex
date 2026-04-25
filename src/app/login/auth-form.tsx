"use client";

import { ArrowLeft, LockKeyhole, Mail, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { createClient } from "@/utils/supabase/client";

type AuthFormProps = {
  initialErrorMessage?: string;
  redirectTo: string;
};

type AuthMode = "login" | "signup";

export function AuthForm({ initialErrorMessage, redirectTo }: AuthFormProps) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(initialErrorMessage ?? null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedEmail = email.trim();
    const trimmedUsername = username.trim();

    if (!trimmedEmail || password.length < 6) {
      setErrorMessage("Enter an email and a password with at least 6 characters.");
      setMessage(null);
      return;
    }

    if (mode === "signup" && !trimmedUsername) {
      setErrorMessage("Enter a username for your account.");
      setMessage(null);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setMessage(null);

    const supabase = createClient();

    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password
        });

        if (error) {
          throw error;
        }

        router.push(redirectTo);
        router.refresh();
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            username: trimmedUsername,
            display_name: trimmedUsername
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectTo)}`
        }
      });

      if (error) {
        throw error;
      }

      if (data.session && data.user) {
        const { error: profileError } = await supabase.from("profiles").upsert(
          {
            user_id: data.user.id,
            display_name: trimmedUsername,
            updated_at: new Date().toISOString()
          },
          {
            onConflict: "user_id"
          }
        );

        if (profileError) {
          throw profileError;
        }
      }

      if (data.session) {
        router.push(redirectTo);
        router.refresh();
        return;
      }

      setMessage("Check your email to confirm your account.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Authentication failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#05060d] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(125,92,255,0.22),transparent_28rem),radial-gradient(circle_at_82%_18%,rgba(45,212,168,0.14),transparent_24rem),linear-gradient(180deg,#06070e_0%,#090b16_42%,#05060d_100%)]" />
      <div className="play-mode-grid pointer-events-none absolute inset-0 opacity-35" />

      <div className="relative mx-auto grid min-h-screen w-full max-w-6xl place-items-center px-4 py-10 sm:px-6 lg:px-8">
        <section className="w-full max-w-md rounded-[2rem] border border-white/12 bg-white/[0.07] p-5 shadow-[0_24px_90px_rgba(3,6,20,0.45)] backdrop-blur-2xl sm:p-6">
          <Link
            className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/6 px-4 py-2 text-sm font-medium text-white/74 backdrop-blur transition hover:bg-white/10"
            href="/"
          >
            <ArrowLeft size={16} />
            Home
          </Link>

          <div className="mt-8">
            <p className="text-xs font-bold uppercase tracking-[0.34em] text-[#a79dff]">Melodex Account</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-[-0.06em] text-white">
              {mode === "login" ? "Log in." : "Create account."}
            </h1>
            <p className="mt-3 text-base leading-7 text-white/58">
              Save runs, submit leaderboard scores, and keep your music trivia history tied to you.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-black/20 p-1">
            <button
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                mode === "login" ? "bg-[#7d5cff] text-white" : "text-white/56 hover:bg-white/8 hover:text-white"
              }`}
              onClick={() => {
                setMode("login");
                setErrorMessage(null);
                setMessage(null);
              }}
              type="button"
            >
              Log in
            </button>
            <button
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                mode === "signup" ? "bg-[#7d5cff] text-white" : "text-white/56 hover:bg-white/8 hover:text-white"
              }`}
              onClick={() => {
                setMode("signup");
                setErrorMessage(null);
                setMessage(null);
              }}
              type="button"
            >
              Sign up
            </button>
          </div>

          <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
            {mode === "signup" ? (
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-white/72">Username</span>
                <span className="flex items-center gap-3 rounded-[1.5rem] border border-white/10 bg-black/20 px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                  <User className="shrink-0 text-white/38" size={18} />
                  <input
                    autoComplete="username"
                    className="play-mode-search-input w-full bg-transparent text-base text-white caret-white outline-none placeholder:text-white/28"
                    disabled={isSubmitting}
                    maxLength={32}
                    onChange={(event) => setUsername(event.target.value)}
                    placeholder="Pick any username"
                    type="text"
                    value={username}
                  />
                </span>
              </label>
            ) : null}

            <label className="grid gap-2">
              <span className="text-sm font-semibold text-white/72">Email</span>
              <span className="flex items-center gap-3 rounded-[1.5rem] border border-white/10 bg-black/20 px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                <Mail className="shrink-0 text-white/38" size={18} />
                <input
                  autoComplete="email"
                  className="play-mode-search-input w-full bg-transparent text-base text-white caret-white outline-none placeholder:text-white/28"
                  disabled={isSubmitting}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  type="email"
                  value={email}
                />
              </span>
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-semibold text-white/72">Password</span>
              <span className="flex items-center gap-3 rounded-[1.5rem] border border-white/10 bg-black/20 px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                <LockKeyhole className="shrink-0 text-white/38" size={18} />
                <input
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  className="play-mode-search-input w-full bg-transparent text-base text-white caret-white outline-none placeholder:text-white/28"
                  disabled={isSubmitting}
                  minLength={6}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 6 characters"
                  type="password"
                  value={password}
                />
              </span>
            </label>

            {errorMessage ? (
              <div className="rounded-[1.25rem] border border-rose-400/20 bg-rose-500/12 px-4 py-3 text-sm leading-6 text-rose-50">
                {errorMessage}
              </div>
            ) : null}

            {message ? (
              <div className="rounded-[1.25rem] border border-emerald-400/20 bg-emerald-500/12 px-4 py-3 text-sm leading-6 text-emerald-50">
                {message}
              </div>
            ) : null}

            <button
              className="mt-2 inline-flex items-center justify-center rounded-2xl bg-[#7d5cff] px-5 py-3.5 text-base font-semibold text-white shadow-[0_18px_42px_rgba(125,92,255,0.28)] transition hover:-translate-y-0.5 hover:bg-[#8b6bff] disabled:cursor-not-allowed disabled:opacity-70"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Working..." : mode === "login" ? "Log in" : "Create account"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
