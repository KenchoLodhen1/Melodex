import { NextResponse } from "next/server";
import { ZodError } from "zod";

import type { ApiErrorCode, ApiErrorResponse } from "@/types/api";
import { logger } from "@/lib/utils/logger";

type AppErrorOptions = {
  statusCode: number;
  code: ApiErrorCode;
  details?: unknown;
  cause?: unknown;
};

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: ApiErrorCode;
  readonly details?: unknown;

  constructor(message: string, options: AppErrorOptions) {
    super(message, { cause: options.cause });
    this.name = "AppError";
    this.statusCode = options.statusCode;
    this.code = options.code;
    this.details = options.details;
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

export function createAppError(message: string, options: AppErrorOptions) {
  return new AppError(message, options);
}

export function createErrorResponse(error: unknown): NextResponse<ApiErrorResponse> {
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "The request payload was invalid.",
          details: error.flatten()
        }
      },
      { status: 400 }
    );
  }

  if (isAppError(error)) {
    return NextResponse.json(
      {
        error: {
          code: error.code,
          message: error.message,
          details: error.details
        }
      },
      { status: error.statusCode }
    );
  }

  return NextResponse.json(
    {
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected internal error occurred."
      }
    },
    { status: 500 }
  );
}

export function handleRouteError(
  error: unknown,
  context: Record<string, unknown> = {}
): NextResponse<ApiErrorResponse> {
  if (error instanceof ZodError) {
    logger.warn("Request validation failed.", {
      ...context,
      issues: error.issues
    });

    return createErrorResponse(error);
  }

  if (isAppError(error)) {
    const logPayload = {
      ...context,
      code: error.code,
      statusCode: error.statusCode,
      details: error.details
    };

    if (error.statusCode >= 500) {
      logger.error(error.message, logPayload);
    } else {
      logger.warn(error.message, logPayload);
    }

    return createErrorResponse(error);
  }

  logger.error("Unhandled route error.", {
    ...context,
    error: error instanceof Error ? error.message : String(error)
  });

  return createErrorResponse(error);
}
