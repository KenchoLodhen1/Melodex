import Link from "next/link";
import { notFound } from "next/navigation";

import { getLivePlayModeComponent } from "@/app/ui/play-mode";
import { DEFAULT_GAME_MODE, GAME_MODE_LIST, getGameModePath, resolvePlayRoute } from "@/lib/game/modes";

type PlayModePageProps = {
  params: Promise<{
    mode: string;
  }>;
};

export function generateStaticParams() {
  return GAME_MODE_LIST.map((mode) => ({
    mode: mode.slug
  }));
}

export default async function PlayModePage({ params }: PlayModePageProps) {
  const { mode } = await params;
  const resolvedRoute = resolvePlayRoute(mode);

  if (!resolvedRoute) {
    notFound();
  }

  if (resolvedRoute.status === "live") {
    const LivePlayModePage = getLivePlayModeComponent(resolvedRoute.config.slug);

    return <LivePlayModePage />;
  }

  const { config: modeConfig } = resolvedRoute;

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#090910] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(125,92,255,0.2),transparent_30rem),radial-gradient(circle_at_bottom_right,rgba(0,196,204,0.12),transparent_26rem)]" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl items-center px-4 py-16 sm:px-6 lg:px-8">
        <section className="w-full rounded-[2.25rem] border border-white/10 bg-white/6 p-8 shadow-[0_24px_80px_rgba(5,5,20,0.45)] backdrop-blur-xl sm:p-10 lg:p-14">
          <p className="text-xs font-bold uppercase tracking-[0.32em] text-[#9f95ff]">Mode Preview</p>
          <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <h1 className="text-4xl font-semibold tracking-[-0.05em] text-white sm:text-5xl">{modeConfig.label}</h1>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-white/72">{modeConfig.homepageDescription}</p>
            </div>
            <span className="inline-flex w-fit items-center rounded-full border border-[#9f95ff]/30 bg-[#7d5cff]/18 px-4 py-2 text-sm font-semibold text-[#e1dcff]">
              Coming soon
            </span>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)]">
            <div className="rounded-[1.8rem] border border-white/10 bg-black/20 p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-white/45">What is planned</p>
              <p className="mt-4 text-base leading-8 text-white/78">{modeConfig.comingSoonCopy}</p>
            </div>

            <div className="rounded-[1.8rem] border border-white/10 bg-white/5 p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-white/45">Play right now</p>
              <div className="mt-5 flex flex-col gap-3">
                <Link
                  className="inline-flex items-center justify-center rounded-2xl bg-[#7d5cff] px-5 py-3.5 text-base font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#8b6bff]"
                  href={getGameModePath(DEFAULT_GAME_MODE)}
                >
                  Start Standard
                </Link>
                <Link
                  className="inline-flex items-center justify-center rounded-2xl border border-white/12 bg-white/6 px-5 py-3.5 text-base font-semibold text-white/84 transition hover:-translate-y-0.5 hover:bg-white/10"
                  href="/"
                >
                  Back Home
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
