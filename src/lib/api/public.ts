import { request, type RequestOptions } from "./http";

type PublicReadOptions = Pick<RequestOptions, "query" | "signal">;

export function getPublic<T>(path: string, options: PublicReadOptions = {}): Promise<T> {
  return request<T>(path, { query: options.query, signal: options.signal }, "omit");
}
