export type ApiErrorCode =
  | "UNAUTHORIZED"
  | "VALIDATION_ERROR"
  | "PROVIDER_NOT_CONFIGURED"
  | "PROVIDER_NOT_IMPLEMENTED"
  | "NOT_FOUND"
  | "INSUFFICIENT_TRACKS"
  | "CATALOG_EXHAUSTED"
  | "UPSTREAM_PROVIDER_ERROR"
  | "INVALID_ANSWER_TOKEN"
  | "INTERNAL_ERROR";

export type ApiSuccessResponse<T, M = undefined> = {
  data: T;
  meta?: M;
};

export type ApiErrorResponse = {
  error: {
    code: ApiErrorCode;
    message: string;
    details?: unknown;
  };
};
