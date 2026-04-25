import type { Metadata } from "next";

import { LeaderboardTable } from "@/app/ui/leaderboard-table/leaderboard-table";

export const metadata: Metadata = {
  title: "Leaderboard | Melodex",
  description: "View Melodex leaderboard scores."
};

export default function LeaderboardPage() {
  return <LeaderboardTable />;
}
