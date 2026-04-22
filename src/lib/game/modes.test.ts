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
    expect(GAME_MODE_LIST.map((mode) => mode.slug)).toEqual(["standard", "daily", "streak", "arcade"]);
  });

  it("builds canonical play paths", () => {
    expect(getGameModePath(DEFAULT_GAME_MODE)).toBe("/play/standard");
    expect(getGameModePath("arcade")).toBe("/play/arcade");
  });

  it("resolves valid modes and rejects unknown slugs", () => {
    expect(isGameMode("arcade")).toBe(true);
    expect(isGameMode("hardcore")).toBe(false);
    expect(getGameModeConfig("daily")?.isLive).toBe(false);
    expect(getGameModeConfig("hardcore")).toBeNull();
  });

  it("resolves play routes into live and coming-soon states", () => {
    expect(resolvePlayRoute("standard")).toMatchObject({
      status: "live",
      config: {
        slug: "standard"
      }
    });

    expect(resolvePlayRoute("daily")).toMatchObject({
      status: "coming-soon",
      config: {
        slug: "daily"
      }
    });

    expect(resolvePlayRoute("versus")).toBeNull();
    expect(resolvePlayRoute("hardcore")).toBeNull();
  });
});
