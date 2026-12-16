const storefront = "https://storefront.invalid";

export function safeReturnPath(value: string | null | undefined): string {
  if (!value?.startsWith("/") || value.startsWith("//")) return "/";

  try {
    const url = new URL(value, storefront);
    const path = decodeURIComponent(url.pathname);
    if (
      url.origin !== storefront || path.startsWith("//") || path.includes("\\") ||
      /[\u0000-\u0020\u007F]/.test(path) || /^\/(login|register)\/?$/i.test(path)
    ) return "/";

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/";
  }
}

export function authHref(route: "/login" | "/register", destination?: string): string {
  const next = safeReturnPath(destination);
  if (next === "/") return route;

  return `${route}?${new URLSearchParams({ next })}`;
}
