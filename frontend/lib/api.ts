export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type RequestOptions = { method?: "GET" | "POST"; body?: unknown };

/** Turns a FastAPI error body into one readable sentence. */
export function extractMessage(data: unknown, status: number): string {
  if (typeof data === "object" && data !== null && "detail" in data) {
    const detail = (data as { detail: unknown }).detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail) && detail.length > 0) {
      const first = detail[0] as { msg?: unknown };
      if (typeof first.msg === "string") return first.msg;
    }
  }
  return `Request failed (${status})`;
}

/** A 401 from these paths means "wrong credentials/token", not "session expired". */
const NO_REFRESH_PATHS = new Set([
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/verify-email",
]);

function send(path: string, method: string, body: unknown): Promise<Response> {
  return fetch(`/api/v1${path}`, {
    method,
    credentials: "same-origin", // send the session cookies
    headers: {
      "X-Requested-With": "biznepal", // satisfies the backend CSRF guard
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

let refreshInFlight: Promise<boolean> | null = null;

/** Asks the backend for fresh cookies. Simultaneous callers share one request, because
 * each refresh token can only be used once. */
function refreshSession(): Promise<boolean> {
  if (refreshInFlight === null) {
    refreshInFlight = send("/auth/refresh", "POST", undefined)
      .then((response) => response.ok)
      .catch(() => false)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

export async function apiFetch<T>(
  path: string,
  { method = "GET", body }: RequestOptions = {},
): Promise<T> {
  let response = await send(path, method, body);

  // The 15-minute access cookie expired: renew it once, then retry the same request.
  if (response.status === 401 && !NO_REFRESH_PATHS.has(path) && (await refreshSession())) {
    response = await send(path, method, body);
  }

  if (response.status === 204) return undefined as T;

  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, extractMessage(data, response.status));
  return data as T;
}