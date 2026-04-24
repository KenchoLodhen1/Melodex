"use client";

import { PlayModeShell } from "../../shared/play-mode-shell";
import { healthModeConfig } from "./config";

export function HealthModePage() {
  return <PlayModeShell config={healthModeConfig} mode="health" />;
}
