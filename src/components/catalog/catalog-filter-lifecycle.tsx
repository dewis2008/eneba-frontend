"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

/** Keep filters on reload, but discard them when returning from another page. */
export function CatalogFilterLifecycle() {
  const pathname = usePathname();
  const router = useRouter();
  const previousPath = useRef(pathname);
  const leftCatalog = useRef(false);

  useEffect(() => {
    if (previousPath.current === "/catalog" && pathname !== "/catalog") {
      leftCatalog.current = true;
    } else if (pathname === "/catalog" && previousPath.current !== "/catalog" && leftCatalog.current) {
      leftCatalog.current = false;
      const params = new URLSearchParams(window.location.search);
      let changed = false;
      for (const key of ["platform", "edition", "region", "min_price_minor", "max_price_minor", "sort", "page"]) {
        if (params.has(key)) {
          params.delete(key);
          changed = true;
        }
      }
      if (changed) {
        const search = params.toString();
        router.replace(search ? `/catalog?${search}` : "/catalog");
      }
    }
    previousPath.current = pathname;
  }, [pathname, router]);

  return null;
}
