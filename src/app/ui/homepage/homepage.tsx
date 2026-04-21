import { GameMode } from "@/app/ui/homepage/gameMode/gameMode";
import { HeroBanner } from "@/app/ui/homepage/heroBanner/heroBanner";
import { HomepageBackground } from "@/app/ui/homepage/homepageBackground";

export function Homepage() {
  return (
    <main className="relative isolate min-h-screen overflow-x-hidden bg-[#0a0a12] text-white">
      <HomepageBackground />
      <div className="relative z-10">
        <HeroBanner />
        <GameMode />
      </div>
    </main>
  );
}
