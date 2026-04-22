import type { PlayModeBackgroundBubble } from "./types";

export const DEFAULT_PLAY_MODE_BACKGROUND_BUBBLES = [
  {
    className: "play-mode-orb",
    positionClassName: "-left-24 top-12 h-64 w-64 rounded-full bg-[#7d5cff]/32"
  },
  {
    className: "play-mode-orb",
    positionClassName: "-right-16 top-104 h-72 w-72 rounded-full bg-[#2dd4a8]/16",
    style: { animationDelay: "2.4s" }
  },
  {
    className: "play-mode-orb-alt",
    positionClassName: "left-28 top-72 h-44 w-44 rounded-full bg-[#8765ff]/18",
    style: { animationDelay: "1.2s", animationDuration: "17s" }
  },
  {
    className: "play-mode-orb",
    positionClassName: "left-[42%] top-18 h-32 w-32 rounded-full bg-[#b8a7ff]/12",
    style: { animationDelay: "3.6s", animationDuration: "14s" }
  },
  {
    className: "play-mode-orb-alt",
    positionClassName: "right-[28%] top-[38%] h-52 w-52 rounded-full bg-[#2dd4a8]/10",
    style: { animationDelay: "4.5s", animationDuration: "19s" }
  },
  {
    className: "play-mode-orb",
    positionClassName: "right-10 bottom-24 h-64 w-64 rounded-full bg-[#35d8cb]/14",
    style: { animationDelay: "5.1s", animationDuration: "16s" }
  },
  {
    className: "play-mode-orb-alt",
    positionClassName: "left-[18%] bottom-16 h-40 w-40 rounded-full bg-[#7d5cff]/16",
    style: { animationDelay: "2.1s", animationDuration: "18s" }
  },
  {
    className: "play-mode-orb",
    positionClassName: "right-[14%] top-28 h-28 w-28 rounded-full bg-[#8fbfff]/12",
    style: { animationDelay: "6.4s", animationDuration: "13s" }
  }
] satisfies readonly PlayModeBackgroundBubble[];
