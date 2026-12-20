import { ApiError, type FieldErrors } from "./types";

type QueryValue = string | number | boolean | string[] | null | undefined;

export interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  query?: Record<string, QueryValue>;
  body?: unknown;
  headers?: HeadersInit;
  signal?: AbortSignal;
}

export type JsonRequest = RequestOptions & { response?: "json" };
export type EmptyRequest = RequestOptions & { response: "empty" };

function buildUrl(path: string, query: RequestOptions["query"]): URL {
  const configuredOrigin =
      typeof window !== "undefined"
          ? window.location.origin
          : process.env.NEXT_PUBLIC_API_ORIGIN;
  let origin: URL;

  try {
    origin = new URL(configuredOrigin ?? "");
  } catch {
    throw new Error("Set NEXT_PUBLIC_API_ORIGIN to an HTTP(S) origin.");
  }

  if (
    (origin.protocol !== "http:" && origin.protocol !== "https:") ||
    origin.href !== `${origin.origin}/`
  ) {
    throw new Error("Set NEXT_PUBLIC_API_ORIGIN to an HTTP(S) origin.");
  }

  const url = new URL(path, origin);

  if (
    !path.startsWith("/") ||
    path.startsWith("//") ||
    url.origin !== origin.origin ||
    url.hash
  ) {
    throw new Error("Use an API path relative to the configured origin.");
  }

  for (const [name, value] of Object.entries(query ?? {})) {
    if (Array.isArray(value)) {
      value.forEach((item) => url.searchParams.append(`${name}[]`, item));
    } else if (value !== null && value !== undefined) {
      url.searchParams.set(name, String(value));
    }
  }

  return url;
}

function isFieldErrors(value: unknown): value is FieldErrors {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every(
      (messages) => Array.isArray(messages) && messages.every((message) => typeof message === "string"),
    )
  );
}

function httpError(status: number, body: string): ApiError {
  let payload: { message?: unknown; errors?: unknown } | null = null;

  try {
    payload = JSON.parse(body);
  } catch {
    // The status remains useful when the API or proxy sends a non-JSON error.
  }

  const message = typeof payload?.message === "string"
    ? payload.message
    : `API request failed (HTTP ${status}).`;

  return new ApiError(message, {
    kind: "http",
    status,
    errors: isFieldErrors(payload?.errors) ? payload.errors : undefined,
  });
}

export function request<T>(path: string, options: JsonRequest, credentials: RequestCredentials): Promise<T>;
export function request(path: string, options: EmptyRequest, credentials: RequestCredentials): Promise<void>;
export async function request<T>(
  path: string,
  options: JsonRequest | EmptyRequest,
  credentials: RequestCredentials,
): Promise<T | void> {
  const url = buildUrl(path, options.query);
  const headers = new Headers(options.headers);
  const body = JSON.stringify(options.body);
  headers.set("Accept", "application/json");

  if (body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response | undefined;
  let text: string;

  try {
    response = await fetch(url, {
      method: options.method ?? "GET",
      headers,
      body,
      credentials,
      cache: "no-store",
      redirect: "manual",
      signal: options.signal,
    });
    text = await response.text();
  } catch (error) {
    if (options.signal?.aborted || (error instanceof Error && error.name === "AbortError")) {
      throw error;
    }

    throw new ApiError("Unable to reach the API.", {
      kind: "network",
      status: response?.status ?? null,
    });
  }

  if (response.type === "opaqueredirect") {
    throw new ApiError("The API returned an unexpected redirect.", { kind: "redirect", status: null });
  }

  if (!response.ok) {
    throw httpError(response.status, text);
  }

  if (options.response === "empty") {
    if (text.length > 0) {
      throw new ApiError("Expected an empty API response.", { kind: "response", status: response.status });
    }

    return;
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new ApiError("Expected a JSON API response.", { kind: "response", status: response.status });
  }
}
