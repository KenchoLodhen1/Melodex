import Link from "next/link";

export function HeroBanner() {
  return (
    <section className="relative text-white">
      <div className="relative mx-auto min-h-screen w-full max-w-[92rem] px-4 py-8 sm:px-10 lg:px-16 lg:py-14">
        <div className="flex min-h-[88vh] items-start pt-12 sm:items-center sm:pt-0">
          <div className="relative z-20 w-full max-w-[24rem] sm:max-w-[28rem] lg:max-w-[26rem]">
            <h1 className="max-w-[12ch] text-4xl font-semibold tracking-[-0.06em] text-white sm:mt-4 sm:text-5xl lg:text-[3.5rem] lg:leading-[0.92]">
              Hear the clip.
              <br />
              Name the song.
            </h1>
            <p className="mt-6 max-w-[16rem] text-lg font-medium leading-8 text-white/68 sm:max-w-[18rem] sm:text-xl">
              A fast and focused music trivia game built around real preview clips.
            </p>
            <div className="mt-8">
              <Link
                className="inline-flex items-center justify-center rounded-2xl bg-[#7d5cff] px-7 py-3.5 text-base font-semibold text-white shadow-[0_18px_42px_rgba(125,92,255,0.35)] transition hover:-translate-y-0.5 hover:bg-[#8b6bff]"
                href="/play"
              >
                Play now
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
