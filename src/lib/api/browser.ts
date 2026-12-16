import "client-only";

import { request, type EmptyRequest, type JsonRequest } from "./http";

export function requestInBrowser(path: string, options: EmptyRequest): Promise<void>;
export function requestInBrowser<T>(path: string, options?: JsonRequest): Promise<T>;
export function requestInBrowser<T>(path: string, options: JsonRequest | EmptyRequest = {}): Promise<T | void> {
  if (options.response === "empty") {
    return request(path, options, "include");
  }

  return request<T>(path, options, "include");
}
