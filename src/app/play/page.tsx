import { redirect } from "next/navigation";

import { DEFAULT_GAME_MODE, getGameModePath } from "@/lib/game/modes";

export default function PlayPage() {
  redirect(getGameModePath(DEFAULT_GAME_MODE));
}
