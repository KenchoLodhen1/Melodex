"use client";

import { PlayModeShell } from "../../shared/play-mode-shell";
import { standardModeConfig } from "./config";

export function StandardModePage() {
  return <PlayModeShell config={standardModeConfig} mode="standard" />;
}
