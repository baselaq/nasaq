import { ApiError } from "./api-client";

export function isOpsSessionInvalid(error: unknown): boolean {
  if (!(error instanceof ApiError)) {
    return false;
  }

  return (
    error.status === 401 ||
    error.code === "session_stale" ||
    error.code === "insufficient_ops_role"
  );
}
