export type Resource<T> = { data: T };

export type PaginatedResource<T> = Resource<T[]> & {
  links: {
    first: string;
    last: string;
    prev: string | null;
    next: string | null;
  };
  meta: {
    current_page: number;
    from: number | null;
    last_page: number;
    links: {
      url: string | null;
      label: string;
      page?: number | null;
      active: boolean;
    }[];
    path: string;
    per_page: number;
    to: number | null;
    total: number;
  };
};

// GET /api/me returns this object directly.
export type Account = {
  id: number;
  name: string;
  email: string;
  email_verified_at: string | null;
  is_admin: boolean;
  is_seller: boolean;
};

// GET /api/orders/{order} returns this record directly.
export type OrderRecord = {
  id: number;
  user_id: number;
  status: "pending" | "expired" | "confirmed" | "fulfilled";
  currency: string;
  total_minor: number;
  expires_at: string;
  fulfilled_at: string | null;
  confirmed_payment_id: number | null;
  created_at: string;
  updated_at: string;
};

export function formatMoney(
  amountMinor: number,
  currency: string,
  locale: string | string[],
): string {
  if (!Number.isSafeInteger(amountMinor)) {
    throw new RangeError("Money must be a safe integer in minor units.");
  }

  const formatter = new Intl.NumberFormat(locale, { style: "currency", currency });
  const digits = formatter.resolvedOptions().maximumFractionDigits ?? 2;

  // Pass an exact decimal to Intl so large amounts keep their final minor unit.
  const decimal = `${amountMinor}e-${digits}` as Intl.StringNumericLiteral;
  return formatter.format(decimal);
}

export type FieldErrors = Record<string, string[]>;

export type ApiFailure =
  | { kind: "validation"; status: 422; fieldErrors: FieldErrors }
  | { kind: "conflict"; status: 409 }
  | { kind: "throttled"; status: 429; retryAfterSeconds: number | null }
  | { kind: "session"; status: 401 | 419 }
  | { kind: "csrf" }
  | { kind: "transport" }
  | { kind: "invalid-response"; status: number }
  | { kind: "http"; status: number };

export class ApiError extends Error {
  constructor(
    public readonly failure: ApiFailure,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type ApiPath = `/api/${string}`;

export function resolveApiUrl(origin: string, path: ApiPath): URL {
  const base = new URL(origin);
  const url = new URL(path, base);
  if (url.origin !== base.origin || !url.pathname.startsWith("/api/")) {
    throw new Error("Expected a Laravel API path on the configured origin.");
  }
  return url;
}

function transportError(error: unknown): never {
  if (error instanceof Error && error.name === "AbortError") {
    throw error;
  }
  throw new ApiError(
    { kind: "transport" },
    "Could not reach the API. Check your connection and try again.",
  );
}

export async function fetchApi(url: URL, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (error) {
    if (init.signal?.aborted) throw error;
    return transportError(error);
  }
}

export async function assertApiSuccess(response: Response): Promise<void> {
  if (response.ok) return;

  const { status } = response;
  if (status === 422 || status === 409) {
    const body: { message?: unknown; errors?: unknown } | null =
      await response.json().catch(() => null);
    const message = typeof body?.message === "string" ? body.message : undefined;

    if (status === 409) {
      throw new ApiError(
        { kind: "conflict", status },
        message || "The request conflicts with current data. Refresh and try again.",
      );
    }

    const fieldErrors: FieldErrors = Object.fromEntries(
      Object.entries(body?.errors ?? {}).filter(
        ([, messages]) =>
          Array.isArray(messages) && messages.every((message) => typeof message === "string"),
      ),
    );
    throw new ApiError(
      { kind: "validation", status, fieldErrors },
      message || "Review your input and try again.",
    );
  }

  if (status === 429) {
    const header = response.headers.get("Retry-After");
    const seconds = header && /^\d+$/.test(header) ? Number(header) : NaN;
    const retryAfterSeconds = Number.isSafeInteger(seconds) ? seconds : null;
    throw new ApiError(
      { kind: "throttled", status, retryAfterSeconds },
      "Too many requests. Wait before trying again.",
    );
  }

  if (status === 401 || status === 419) {
    throw new ApiError({ kind: "session", status }, "Sign in and try again.");
  }

  throw new ApiError({ kind: "http", status }, "The API could not complete the request.");
}

export async function readApiJson<T>(response: Response): Promise<T> {
  try {
    return await response.json();
  } catch (error) {
    if (!(error instanceof SyntaxError)) return transportError(error);
    throw new ApiError(
      { kind: "invalid-response", status: response.status },
      "The API returned an unexpected response. Try again.",
    );
  }
}
