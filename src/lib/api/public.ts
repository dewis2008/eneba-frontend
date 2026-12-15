import "server-only";

import { assertApiSuccess, fetchApi, readApiJson, resolveApiUrl, type ApiPath } from "./contracts";

export async function publicRequest<T>(path: ApiPath): Promise<T> {
  const origin = process.env.API_BASE_URL;
  if (!origin) throw new Error("Set API_BASE_URL to the Laravel API origin.");

  const response = await fetchApi(resolveApiUrl(origin, path), {
    headers: { Accept: "application/json" },
    credentials: "omit",
    cache: "no-store",
    redirect: "manual",
  });
  await assertApiSuccess(response);
  return readApiJson<T>(response);
}
