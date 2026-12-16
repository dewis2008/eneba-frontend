"use client";

import { Gamepad2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

type ProductCoverProps = {
  source: string | null;
  alt?: string;
  eager?: boolean;
  className?: string;
};

function coverUrl(source: string | null): URL | undefined {
  if (!source || !URL.canParse(source)) return;

  const url = new URL(source);
  if (url.protocol === "https:" || url.protocol === "http:") return url;
}

export function ProductCover({ source, alt = "", eager = false, className }: ProductCoverProps) {
  const url = coverUrl(source)?.href;
  const [failedSource, setFailedSource] = useState<string>();

  return (
    <div
      className={cn(
        "relative isolate grid aspect-[5/7] w-full shrink-0 place-items-center overflow-hidden bg-linear-to-br from-secondary via-card to-background",
        className,
      )}
    >
      {url && failedSource !== url ? (
        <Image
          src={url}
          alt={alt}
          fill
          unoptimized
          loading={eager ? "eager" : "lazy"}
          className="object-cover motion-safe:transition-opacity motion-safe:duration-150 group-hover/product:opacity-80"
          onError={() => setFailedSource(url)}
        />
      ) : (
        <span
          data-cover-placeholder=""
          aria-hidden="true"
          className="grid aspect-square w-1/2 max-w-22 place-items-center rounded-2xl border border-white/25 bg-background/45 text-muted-foreground"
        >
          <Gamepad2 className="aspect-square size-auto w-1/2" strokeWidth={1.5} />
        </span>
      )}
    </div>
  );
}
