export interface ApiResource<T> {
  data: T;
}

export interface ApiPage<T> extends ApiResource<T[]> {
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
    path: string;
    per_page: number;
    to: number | null;
    total: number;
    links: {
      url: string | null;
      label: string;
      page?: number | null;
      active: boolean;
    }[];
  };
}

export type FieldErrors = Record<string, string[]>;

interface ApiErrorDetails {
  kind: "http" | "network" | "response" | "redirect" | "csrf";
  status: number | null;
  errors?: FieldErrors;
}

export class ApiError extends Error {
  readonly kind: ApiErrorDetails["kind"];
  readonly status: number | null;
  readonly errors?: FieldErrors;

  constructor(message: string, { kind, status, errors }: ApiErrorDetails) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
    this.errors = errors;
  }
}
