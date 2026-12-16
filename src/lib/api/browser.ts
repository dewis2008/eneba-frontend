import "client-only";

import { request, type EmptyRequest, type JsonRequest } from "./http";
import { ApiError } from "./types";

export const sessionExpiredEvent = "marketplace:session-expired";

let csrfRefresh: Promise<string> | undefined;

export function initializeCsrf(): Promise<string> {
  csrfRefresh ??= request("/sanctum/csrf-cookie", { response: "empty" }, "include")
    .then(() => {
      const token = readCsrfCookie();
      if (!token) {
        throw new ApiError("The browser could not access the CSRF cookie.", { kind: "csrf", status: null });
      }
      return token;
    })
    .finally(() => { csrfRefresh = undefined; });

  return csrfRefresh;
}

function readCsrfCookie(): string | undefined {
  const match = document.cookie.split(";").map((value) => value.trim()).find((value) => value.startsWith("XSRF-TOKEN="));
  if (!match) return;

  try {
    return decodeURIComponent(match.slice("XSRF-TOKEN=".length)) || undefined;
  } catch {
    return;
  }
}

async function csrfHeaders(headers: HeadersInit | undefined): Promise<Headers> {
  const token = readCsrfCookie() ?? await initializeCsrf();
  const result = new Headers(headers);
  result.set("X-XSRF-TOKEN", token);
  return result;
}

export function requestInBrowser(path: string, options: EmptyRequest): Promise<void>;
export function requestInBrowser<T>(path: string, options?: JsonRequest): Promise<T>;
export async function requestInBrowser<T>(path: string, options: JsonRequest | EmptyRequest = {}): Promise<T | void> {
  const write = options.method !== undefined && options.method !== "GET";

  async function send() {
    const headers = write ? await csrfHeaders(options.headers) : options.headers;
    if (options.response === "empty") return request(path, { ...options, headers }, "include");
    return request<T>(path, { ...options, headers }, "include");
  }

  try {
    try {
      return await send();
    } catch (error) {
      if (!write || options.signal?.aborted || !(error instanceof ApiError && error.status === 419)) throw error;
      await initializeCsrf();
      return await send();
    }
  } catch (error) {
    // The session provider handles its own account lookup.
    if (path !== "/api/me" && error instanceof ApiError && error.status === 401) {
      window.dispatchEvent(new Event(sessionExpiredEvent));
    }
    throw error;
  }
}
