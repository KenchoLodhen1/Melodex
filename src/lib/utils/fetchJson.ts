import { getEnv } from "@/lib/config/env";
import { createAppError } from "@/lib/utils/errors";

type FetchJsonOptions = RequestInit & {
  provider?: string;
  resource?: string;
  timeoutMs?: number;
};

export async function fetchJson<T>(url: string, options: FetchJsonOptions = {}): Promise<T> {
  const { provider, resource, timeoutMs = getEnv().upstreamTimeoutMs, ...init } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
      cache: "no-store",
      headers: {
        Accept: "application/json",
        ...init.headers
      },
      next: { revalidate: 0 }
    });

    if (!response.ok) {
      const body = await response.text().catch(() => "");

      throw createAppError("The upstream music provider request failed.", {
        statusCode: 502,
        code: "UPSTREAM_PROVIDER_ERROR",
        details: {
          provider,
          resource,
          upstreamStatus: response.status,
          body: body.slice(0, 500)
        }
      });
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw createAppError("The upstream music provider timed out.", {
        statusCode: 502,
        code: "UPSTREAM_PROVIDER_ERROR",
        details: {
          provider,
          resource,
          timeoutMs
        },
        cause: error
      });
    }

    throw error;
  } finally {
    clearTimeout(timer);
  }
}
