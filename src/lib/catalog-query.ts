import { currencyFractionDigits } from "./money";

export const catalogSorts = {
  name_asc: "Name: A to Z",
  name_desc: "Name: Z to A",
  price_asc: "Price: Low to high",
  price_desc: "Price: High to low",
} as const;

export type CatalogSort = keyof typeof catalogSorts;

export const catalogTextLimits = { q: 255, platform: 50, region: 50, edition: 100 } as const;

export type CatalogQuery = {
  q?: string;
  platform?: string[];
  region?: string[];
  edition?: string[];
  sort?: CatalogSort;
  currency?: string;
  min_price_minor?: number;
  max_price_minor?: number;
  page?: number;
  per_page?: number;
};

type SearchParams = Record<string, string | string[] | undefined>;

export const catalogPageLimit = 1000;

export function catalogCurrency(value: string | null | undefined): string | undefined {
  return value && /^[A-Z]{3}$/.test(value) ? value : undefined;
}

export function isCatalogSort(value: string): value is CatalogSort {
  return Object.hasOwn(catalogSorts, value);
}

function parseInteger(value: string, min: number, max: number): number | undefined {
  const number = Number(value);
  return /^\d+$/.test(value) && Number.isSafeInteger(number) && number >= min && number <= max
    ? number
    : undefined;
}

export function parseCatalogQuery(params: SearchParams): { query: CatalogQuery; errors: string[] } {
  const query: CatalogQuery = {};
  const errors: string[] = [];
  function read(key: keyof CatalogQuery) {
    const value = params[key];
    if (typeof value === "string") return value.trim();
    if (value) errors.push(`Use one value for ${key.replaceAll("_", " ")}.`);
    return "";
  }

  const q = read("q");
  if (Array.from(q).length > catalogTextLimits.q) errors.push(`Search must be at most ${catalogTextLimits.q} characters.`);
  else if (q) query.q = q;

  for (const field of ["platform", "region", "edition"] as const) {
    const raw = params[field];
    const values = (Array.isArray(raw) ? raw : raw ? [raw] : []).map((value) => value.trim()).filter(Boolean);
    if (values.some((value) => Array.from(value).length > catalogTextLimits[field])) {
      errors.push(`${field} must be at most ${catalogTextLimits[field]} characters.`);
    } else if (values.length) query[field] = [...new Set(values)];
  }

  const sort = read("sort");
  if (isCatalogSort(sort)) query.sort = sort;
  else if (sort) errors.push("Choose a supported sort order.");

  const currency = read("currency");
  query.currency = catalogCurrency(currency);
  if (currency && !query.currency) errors.push("Use a three-letter uppercase currency code.");

  const integerFields = {
    page: [1, catalogPageLimit, "Page"],
    per_page: [1, 100, "Page size"],
    min_price_minor: [0, Number.MAX_SAFE_INTEGER, "Minimum price"],
    max_price_minor: [0, Number.MAX_SAFE_INTEGER, "Maximum price"],
  } as const;

  for (const [field, [min, max, label]] of Object.entries(integerFields) as
    [keyof typeof integerFields, (typeof integerFields)[keyof typeof integerFields]][]) {
    const value = read(field);
    if (!value) continue;
    const parsed = parseInteger(value, min, max);
    if (parsed === undefined) errors.push(`${label} must be a whole number from ${min} to ${max}.`);
    else query[field] = parsed;
  }

  if (
    query.min_price_minor !== undefined && query.max_price_minor !== undefined &&
    query.min_price_minor > query.max_price_minor
  ) {
    errors.push("Maximum price must be at least the minimum price.");
  }

  return { query, errors };
}

export function catalogHref(query: CatalogQuery): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (Array.isArray(value)) value.forEach((item) => params.append(key, item));
    else if (value !== undefined && value !== "") params.set(key, String(value));
  }

  const search = params.toString();
  return search ? `/catalog?${search}` : "/catalog";
}

export function catalogPriceFromInput(value: string, currency: string): number | undefined {
  const normalized = value.trim().replace(",", ".");
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized)) return;

  const [whole, fraction = ""] = normalized.split(".");
  const digits = currencyFractionDigits(currency);
  if (fraction.length > digits) return;

  const minor = Number(whole + fraction.padEnd(digits, "0"));
  return Number.isSafeInteger(minor) ? minor : undefined;
}

export function catalogPriceInput(minor: number | undefined, currency: string): string {
  if (minor === undefined) return "";
  const digits = currencyFractionDigits(currency);
  if (digits === 0) return String(minor);

  const amount = String(minor).padStart(digits + 1, "0");
  return `${amount.slice(0, -digits)}.${amount.slice(-digits)}`;
}

export function catalogPriceBounds(minimum: string, maximum: string, currency: string) {
  const min = catalogPriceFromInput(minimum, currency);
  const max = catalogPriceFromInput(maximum, currency);
  const errors: { min?: string; max?: string } = {};
  const digits = currencyFractionDigits(currency);
  const invalidPrice = digits === 0
    ? "Enter a nonnegative whole amount."
    : `Enter a nonnegative amount with up to ${digits} decimal places.`;

  if (minimum.trim() && min === undefined) errors.min = invalidPrice;
  if (maximum.trim() && max === undefined) errors.max = invalidPrice;
  if (min !== undefined && max !== undefined && max < min) {
    errors.max = "Enter a maximum at least as large as the minimum.";
  }

  return { min, max, errors };
}
