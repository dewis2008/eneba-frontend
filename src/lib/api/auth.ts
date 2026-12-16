import "client-only";

import { initializeCsrf, requestInBrowser } from "./browser";

export interface Account {
  id: number;
  name: string;
  email: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  name: string;
  password_confirmation: string;
}

export function getAccount(signal?: AbortSignal): Promise<Account> {
  return requestInBrowser("/api/me", { signal });
}

export async function login(body: LoginInput): Promise<void> {
  await initializeCsrf();
  await requestInBrowser("/api/login", { method: "POST", body, response: "empty" });
}

export async function register(body: RegisterInput): Promise<void> {
  await initializeCsrf();
  await requestInBrowser("/api/register", { method: "POST", body, response: "empty" });
}

export function logout(): Promise<void> {
  return requestInBrowser("/api/logout", { method: "POST", response: "empty" });
}
