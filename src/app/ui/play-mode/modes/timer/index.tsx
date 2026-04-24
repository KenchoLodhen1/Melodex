"use client";

import { PlayModeShell } from "../../shared/play-mode-shell";
import { timerModeConfig } from "./config";

export function TimerModePage() {
  return <PlayModeShell config={timerModeConfig} mode="timer" />;
}
