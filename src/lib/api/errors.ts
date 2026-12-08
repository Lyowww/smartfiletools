/** Every error code the API can return, with its HTTP status. The docs table is built from this. */
export const API_ERRORS = {
  bad_request: 400,
  invalid_file: 400,
  encrypted_pdf: 400,
  unsupported_text: 400,
  missing_key: 401,
  invalid_key: 401,
  unknown_operation: 404,
  payload_too_large: 413,
  result_too_large: 413,
  rate_limited: 429,
  daily_limit: 429,
  key_limit: 429,
  internal_error: 500,
  unavailable: 503,
} as const;

export type ApiErrorCode = keyof typeof API_ERRORS;

export class ApiError extends Error {
  readonly status: number;
  constructor(
    readonly code: ApiErrorCode,
    message: string,
    readonly headers: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = API_ERRORS[code];
  }
}

export const errorBody = (err: ApiError, requestId?: string) => ({ error: { code: err.code, message: err.message, ...(requestId ? { requestId } : {}) } });
