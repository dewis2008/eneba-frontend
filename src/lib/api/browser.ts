import "client-only";

import {
  ApiError,
  assertApiSuccess,
  fetchApi,
  readApiJson,
  resolveApiUrl,
  type ApiPath,
} from "./contracts";

type RequestOptions = { signal?: AbortSignal } & (
  | { method?: "GET"; json?: never; idempotencyKey?: never }
  | {
      method: "POST" | "PUT" | "PATCH" | "DELETE";
      json?: unknown;
      idempotencyKey?: string;
    }
);

let csrfRefresh: Promise<string> | undefined;

function readCsrfToken(): string | undefined {
  const prefix = "XSRF-TOKEN=";
  const cookie = document.cookie.split(/;\s*/).find((cookie) => cookie.startsWith(prefix));
  if (!cookie) return;

  try {
    return decodeURIComponent(cookie.slice(prefix.length)) || undefined;
  } catch {
    return undefined;
  }
}

function refreshCsrf(origin: string): Promise<string> {
  csrfRefresh ??= (async () => {
    const response = await fetchApi(new URL("/sanctum/csrf-cookie", origin), {
      credentials: "include",
      headers: { Accept: "application/json" },
      cache: "no-store",
      redirect: "manual",
    });
    await assertApiSuccess(response);
    const token = readCsrfToken();
    if (!token) {
      throw new ApiError({ kind: "csrf" }, "Enable cookies and reload the page to continue.");
    }
    return token;
  })().finally(() => {
    csrfRefresh = undefined;
  });

  return csrfRefresh;
}

export function browserRequest(
  path: ApiPath,
  options: RequestOptions & { response: "empty" },
): Promise<void>;
export function browserRequest<T>(
  path: ApiPath,
  options?: RequestOptions & { response?: "json" },
): Promise<T>;
export async function browserRequest<T>(
  path: ApiPath,
  options: RequestOptions & { response?: "json" | "empty" } = {},
): Promise<T | void> {
  const origin = process.env.NEXT_PUBLIC_API_ORIGIN || window.location.origin;
  const url = resolveApiUrl(origin, path);
  const { method = "GET", signal, idempotencyKey, json } = options;
  const headers = new Headers({ Accept: "application/json" });
  const body = json === undefined ? undefined : JSON.stringify(json);

  if (body !== undefined) headers.set("Content-Type", "application/json");
  if (idempotencyKey !== undefined) headers.set("Idempotency-Key", idempotencyKey);

  signal?.throwIfAborted();
  if (method !== "GET") {
    const token = await (csrfRefresh ?? readCsrfToken() ?? refreshCsrf(origin));
    headers.set("X-XSRF-TOKEN", token);
  }

  // Serialize once so a CSRF retry reuses both the quote token and the idempotency key.
  const send = () => fetchApi(url, {
    method,
    credentials: "include",
    cache: "no-store",
    redirect: "manual",
    headers,
    body,
    signal,
  });
  let response = await send();
  if (method !== "GET" && response.status === 419) {
    signal?.throwIfAborted();
    headers.set("X-XSRF-TOKEN", await refreshCsrf(origin));
    response = await send();
  }

  await assertApiSuccess(response);
  if (options.response !== "empty") return readApiJson<T>(response);
}
