import { AuthLink, AuthMenu, LeaderboardLink } from "@/app/ui/auth/auth-menu";
import { createClient } from "@/utils/supabase/server";

function getMetadataString(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export async function HeroBanner() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  const username =
    getMetadataString(user?.user_metadata.username) ?? getMetadataString(user?.user_metadata.display_name);
  const avatarUrl =
    getMetadataString(user?.user_metadata.avatar_url) ?? getMetadataString(user?.user_metadata.picture);

  return (
    <section className="relative text-white">
      <div className="relative mx-auto min-h-screen w-full max-w-368 px-4 py-8 sm:px-10 lg:px-16 lg:py-14">
        <div className="hero-copy-slide-in absolute right-4 top-6 z-30 flex items-center gap-3 sm:right-10 lg:right-16 lg:top-10">
          <LeaderboardLink />
          {user ? <AuthMenu avatarUrl={avatarUrl} email={user.email} username={username} /> : <AuthLink />}
        </div>
        <div className="flex min-h-[88vh] items-start pt-12 sm:pt-16 lg:pt-8">
          <div className="hero-copy-slide-in relative z-20 w-full max-w-[24rem] sm:max-w-md lg:max-w-104">
            <h1 className="max-w-[12ch] text-4xl font-semibold tracking-[-0.06em] text-white sm:mt-4 sm:text-5xl lg:text-[3.5rem] lg:leading-[0.92]">
              Hear The Clip.
              <br />
              Name The Song.
            </h1>
            <p className="mt-6 max-w-[16rem] text-lg font-medium leading-8 text-white/68 sm:max-w-[18rem] sm:text-xl">
              A fast and focused music trivia game built around real preview clips.
            </p>
            <div className="mt-8">
              <a
                className="inline-flex items-center justify-center rounded-2xl bg-[#7d5cff] px-7 py-3.5 text-base font-semibold text-white shadow-[0_18px_42px_rgba(125,92,255,0.35)] transition hover:-translate-y-0.5 hover:bg-[#8b6bff]"
                href="#game-mode"
              >
                Pick a game mode
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
