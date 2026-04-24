import { describe, expect, it } from "vitest";

import {
  DEFAULT_GAME_MODE,
  GAME_MODE_LIST,
  getGameModeConfig,
  getGameModePath,
  isGameMode,
  resolvePlayRoute
} from "@/lib/game/modes";

describe("game modes", () => {
  it("exposes the canonical mode list in order", () => {
    expect(GAME_MODE_LIST.map((mode) => mode.slug)).toEqual(["standard", "health", "streak", "timer"]);
  });

  it("builds canonical play paths", () => {
    expect(getGameModePath(DEFAULT_GAME_MODE)).toBe("/play/standard");
    expect(getGameModePath("health")).toBe("/play/health");
    expect(getGameModePath("timer")).toBe("/play/timer");
  });

  it("resolves valid modes and rejects unknown slugs", () => {
    expect(isGameMode("health")).toBe(true);
    expect(isGameMode("timer")).toBe(true);
    expect(isGameMode("daily")).toBe(false);
    expect(isGameMode("hardcore")).toBe(false);
    expect(getGameModeConfig("health")?.isLive).toBe(true);
    expect(getGameModeConfig("hardcore")).toBeNull();
  });

  it("resolves play routes into live and coming-soon states", () => {
    expect(resolvePlayRoute("standard")).toMatchObject({
      status: "live",
      config: {
        slug: "standard"
      }
    });

    expect(resolvePlayRoute("timer")).toMatchObject({
      status: "live",
      config: {
        slug: "timer"
      }
    });

    expect(resolvePlayRoute("health")).toMatchObject({
      status: "live",
      config: {
        slug: "health"
      }
    });

    expect(resolvePlayRoute("versus")).toBeNull();
    expect(resolvePlayRoute("hardcore")).toBeNull();
  });
});
