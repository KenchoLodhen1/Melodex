import Link from "next/link";

export default function HomePage() {
  return (
    <main className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(244,162,97,0.24),transparent_28rem),radial-gradient(circle_at_top_right,rgba(0,109,119,0.18),transparent_22rem),linear-gradient(180deg,#fff9f2_0%,#f6f2ea_52%,#eef5f4_100%)]" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 py-8 sm:px-8 lg:px-10 lg:py-10">
        <header className="mb-12 flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-teal-700">Melodex</p>
          <div className="rounded-full border border-slate-200/70 bg-white/70 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm backdrop-blur">
            Backend ready
          </div>
        </header>

        <section className="grid flex-1 items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="max-w-2xl">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-teal-700">Home Page</p>
            <h1 className="max-w-[10ch] text-5xl font-semibold tracking-tight text-slate-900 sm:text-6xl lg:text-7xl lg:leading-[0.92]">
              Guess the song, one preview at a time.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
              Melodex is a simple music trivia game powered by preview clips. Search for an artist, listen to a song
              sample, lock in your answer, and see how well you really know their catalog.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Link
                className="inline-flex items-center justify-center rounded-2xl bg-teal-700 px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-teal-700/20 transition hover:-translate-y-0.5 hover:bg-teal-800"
                href="/play"
              >
                Play now
              </Link>
              <div className="inline-flex items-center justify-center rounded-2xl border border-slate-200/70 bg-white/70 px-6 py-3.5 text-base font-medium text-slate-600 shadow-sm backdrop-blur">
                Deezer-powered previews
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-200/70 bg-white/75 p-6 shadow-2xl shadow-slate-900/8 backdrop-blur xl:p-8">
            <div className="grid gap-5">
              <div className="rounded-3xl border border-slate-200/80 bg-slate-50/80 p-5">
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-teal-700">How it works</p>
                <div className="mt-4 space-y-4">
                  {[
                    "Search for an artist",
                    "Listen to a short preview clip",
                    "Pick the correct song title",
                    "Play until you hit 10 points or exhaust the catalog"
                  ].map((item, index) => (
                    <div className="flex items-center gap-3" key={item}>
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-700 text-sm font-bold text-white">
                        {index + 1}
                      </div>
                      <p className="text-sm font-medium text-slate-700">{item}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-5">
                  <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-500">Session Goal</p>
                  <p className="mt-2 text-3xl font-semibold text-slate-900">10 points</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    A short session with one unique previewed song per round.
                  </p>
                </div>

                <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-5">
                  <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-500">Current Mode</p>
                  <p className="mt-2 text-3xl font-semibold text-slate-900">Solo play</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    No accounts, no persistence, just a clean MVP game loop.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
