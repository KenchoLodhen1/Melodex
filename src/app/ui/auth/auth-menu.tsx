"use client";

import { LogOut, Settings } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { createClient } from "@/utils/supabase/client";

type AuthMenuProps = {
  avatarUrl?: string;
  email?: string;
  username?: string;
};

function getInitials(value: string) {
  const words = value.trim().split(/\s+/).filter(Boolean);

  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }

  return value.replace(/[^a-zA-Z0-9]/g, "").slice(0, 2).toUpperCase() || "ME";
}

export function AuthMenu({ avatarUrl, email, username }: AuthMenuProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const displayName = username || email || "Melodex user";
  const initials = useMemo(() => getInitials(displayName), [displayName]);

  async function handleSignOut() {
    setIsSigningOut(true);

    const supabase = createClient();
    await supabase.auth.signOut();

    setIsOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <div className="relative">
      <button
        aria-expanded={isOpen}
        aria-label="Open account menu"
        className="grid h-11 w-11 place-items-center overflow-hidden rounded-full border border-white/14 bg-white/8 text-sm font-bold text-white shadow-[0_16px_38px_rgba(125,92,255,0.18)] backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/12"
        onClick={() => setIsOpen((current) => !current)}
        type="button"
      >
        {avatarUrl ? <img className="h-full w-full object-cover" src={avatarUrl} alt={displayName} /> : initials}
      </button>

      {isOpen ? (
        <div className="absolute right-0 top-14 w-64 overflow-hidden rounded-[1.4rem] border border-white/12 bg-[#090d19]/95 p-2 text-left shadow-[0_24px_70px_rgba(3,6,20,0.5)] backdrop-blur-2xl">
          <div className="px-3 py-3">
            <p className="truncate text-sm font-semibold text-white">{displayName}</p>
            {email ? <p className="mt-1 truncate text-xs text-white/48">{email}</p> : null}
          </div>

          <div className="border-t border-white/10 p-1">
            <Link
              className="flex w-full items-center gap-2 rounded-2xl px-3 py-3 text-sm font-semibold text-white/76 transition hover:bg-white/8 hover:text-white"
              href="/settings"
              onClick={() => setIsOpen(false)}
            >
              <Settings size={16} />
              Settings
            </Link>
            <button
              className="flex w-full items-center gap-2 rounded-2xl px-3 py-3 text-sm font-semibold text-white/76 transition hover:bg-white/8 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isSigningOut}
              onClick={handleSignOut}
              type="button"
            >
              <LogOut size={16} />
              {isSigningOut ? "Signing out..." : "Log out"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function AuthLink() {
  return (
    <Link
      className="inline-flex items-center justify-center rounded-full border border-white/12 bg-white/6 px-4 py-2 text-sm font-semibold text-white/76 backdrop-blur transition hover:-translate-y-0.5 hover:border-transparent hover:bg-[#8b6bff] hover:text-white hover:shadow-[0_22px_58px_rgba(125,92,255,0.52)]"
      href="/login"
    >
      Log in
    </Link>
  );
}

export function LeaderboardLink() {
  return (
    <Link
      className="leaderboard-nav-gold relative inline-flex items-center justify-center overflow-hidden rounded-full border border-[#facc15] bg-[#dca80d] px-4 py-2 text-sm font-semibold text-white shadow-[0_16px_38px_rgba(250,204,21,0.2)] backdrop-blur transition hover:-translate-y-0.5 hover:bg-[#f0bd1d] hover:shadow-[0_22px_58px_rgba(250,204,21,0.3)]"
      href="/leaderboard"
    >
      <span className="relative z-10">Leaderboard</span>
    </Link>
  );
}
