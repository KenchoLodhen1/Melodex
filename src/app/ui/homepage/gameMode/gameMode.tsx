"use client";

import { CircleMenu, type CircleMenuItem } from "@/components/ui/circle-menu";
import { Clock, Disc3, Heart, Trophy } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { GAME_MODE_LIST, getGameModePath, type GameMode as GameModeSlug } from "@/lib/game/modes";
import { createClient } from "@/utils/supabase/client";

function getModeIcon(mode: GameModeSlug) {
  switch (mode) {
    case "standard":
      return <Disc3 size={18} />;
    case "health":
      return <Heart size={18} />;
    case "leaderboard":
      return <Trophy size={18} />;
    case "timer":
      return <Clock size={18} />;
  }
}

function getLoginPath(nextPath: string) {
  return `/login?next=${encodeURIComponent(nextPath)}`;
}

export function GameMode() {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [hoveredItem, setHoveredItem] = useState<CircleMenuItem | null>(null);
  const [animatedHoverText, setAnimatedHoverText] = useState("");
  const [hasEnteredViewport, setHasEnteredViewport] = useState(false);
  const [hasPlayedDefaultHeadingIntro, setHasPlayedDefaultHeadingIntro] = useState(false);

  const defaultHeadingClassName = hasPlayedDefaultHeadingIntro
    ? "inline-block"
    : hasEnteredViewport
      ? "game-mode-heading-intro"
      : "inline-block origin-center scale-[0.94] opacity-0";

  async function navigateToMode(mode: (typeof GAME_MODE_LIST)[number]) {
    const modePath = getGameModePath(mode.slug);

    if (!mode.requiresAuth) {
      router.push(modePath);
      return;
    }

    try {
      const supabase = createClient();
      const {
        data: { user }
      } = await supabase.auth.getUser();

      router.push(user ? modePath : getLoginPath(modePath));
    } catch {
      router.push(getLoginPath(modePath));
    }
  }

  const items: CircleMenuItem[] = GAME_MODE_LIST.map((mode) => ({
    description: mode.homepageDescription,
    label: mode.label,
    icon: getModeIcon(mode.slug),
    onClick: () => {
      void navigateToMode(mode);
    }
  }));

  useEffect(() => {
    if (hasEnteredViewport) {
      return;
    }

    const section = sectionRef.current;

    if (!section) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) {
          return;
        }

        setHasEnteredViewport(true);

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setHasPlayedDefaultHeadingIntro(true);
        }

        observer.disconnect();
      },
      {
        threshold: 0.35,
        rootMargin: "0px 0px -10% 0px"
      }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, [hasEnteredViewport]);

  useEffect(() => {
    if (!hoveredItem?.description) {
      setAnimatedHoverText("");
      return;
    }

    const target = hoveredItem.description;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAnimatedHoverText(target);
      return;
    }

    const mechanicalChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let frame = 0;
    const totalFrames = Math.max(Math.ceil(target.length * 0.45), 10);

    const interval = window.setInterval(() => {
      frame += 1;

      const revealCount = Math.floor((frame / totalFrames) * target.length);
      const nextText = target
        .split("")
        .map((char, index) => {
          if (char === " ") {
            return " ";
          }

          if (!/[A-Za-z0-9]/.test(char)) {
            return char;
          }

          if (index < revealCount) {
            return char;
          }

          return mechanicalChars[(index * 7 + frame * 11) % mechanicalChars.length];
        })
        .join("");

      setAnimatedHoverText(nextText);

      if (frame >= totalFrames) {
        setAnimatedHoverText(target);
        window.clearInterval(interval);
      }
    }, 16);

    return () => window.clearInterval(interval);
  }, [hoveredItem]);

  return (
    <section className="relative text-white" id="game-mode" ref={sectionRef}>
      <div className="relative mx-auto flex min-h-[72vh] w-full max-w-368 -translate-y-10 flex-col items-center justify-center px-4 pb-20 pt-4 text-center sm:min-h-[74vh] sm:-translate-y-12 sm:px-10 sm:pt-6 lg:min-h-[76vh] lg:-translate-y-14 lg:px-16 lg:pt-8">
        <h2
          className="min-h-24 max-w-104 text-3xl font-semibold tracking-[-0.05em] text-white text-balance sm:min-h-28 sm:max-w-176 sm:text-4xl lg:max-w-3xl"
          style={{
            WebkitTextStroke: "1.8px rgba(10, 10, 28, 0.85)",
            paintOrder: "stroke fill",
            textShadow: "0 8px 28px rgba(10, 10, 28, 0.45)"
          }}
        >
          {hoveredItem ? (
            <span className="game-mode-hover-mechanical" key={hoveredItem.label}>
              {animatedHoverText || hoveredItem.description}
            </span>
          ) : (
            <span
              className={defaultHeadingClassName}
              onAnimationEnd={() => setHasPlayedDefaultHeadingIntro(true)}
            >
              Choose how you want to play.
            </span>
          )}
        </h2>
        <div className="mt-8 flex -translate-y-4 justify-center sm:mt-10 sm:-translate-y-6">
          <CircleMenu items={items} onItemHoverChange={setHoveredItem} />
        </div>
      </div>
    </section>
  );
}
