import { NextResponse } from "next/server";

import { getEnv } from "@/lib/config/env";
import { listProviderStatuses } from "@/lib/providers";
import type { ApiSuccessResponse } from "@/types/api";

export const dynamic = "force-dynamic";

type HealthResponse = ApiSuccessResponse<{
  status: "ok";
  timestamp: string;
  fallbackAnswerSecret: boolean;
  providers: ReturnType<typeof listProviderStatuses>;
}>;

export async function GET() {
  const env = getEnv();

  return NextResponse.json<HealthResponse>({
    data: {
      status: "ok",
      timestamp: new Date().toISOString(),
      fallbackAnswerSecret: env.isFallbackAnswerSecret,
      providers: listProviderStatuses()
    }
  });
}
