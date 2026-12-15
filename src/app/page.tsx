import { ArrowDown, ArrowRight, Gamepad2, GamepadDirectional, Monitor, PanelsTopLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { platforms } from "@/components/storefront/links";

const platformIcons = [Monitor, Gamepad2, GamepadDirectional, PanelsTopLeft];

export default function Home() {
  return (
    <div className="space-y-8 md:space-y-12">
      <section className="relative isolate flex min-h-100 flex-col justify-end overflow-hidden rounded-2xl border bg-card shadow-card md:justify-center lg:min-h-108" aria-labelledby="hero-title">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[url('/storefront/portal.webp')] bg-[position:72%_center] bg-cover md:bg-center" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-t from-footer via-footer/75 to-transparent md:bg-linear-to-r md:from-footer md:via-footer/55 md:to-transparent" />
        <div className="px-4 pt-40 pb-6 sm:max-w-md sm:px-6 sm:pb-8 md:max-w-lg md:p-8 lg:p-12">
          <h1 id="hero-title" className="page-title">Your next game<br />starts <span className="text-primary">here.</span></h1>
          <p className="mt-3 max-w-xs text-body text-muted-foreground">
            Discover digital games for PC and console. Find something new for your library.
          </p>
          <div className="mt-6 flex flex-wrap gap-2 sm:gap-3">
            <Button asChild><Link href="/catalog">Browse games <ArrowRight aria-hidden="true" /></Link></Button>
            <Button asChild variant="ghost"><a href="#platforms">Platforms <ArrowDown aria-hidden="true" /></a></Button>
          </div>
        </div>
      </section>

      <section aria-labelledby="platforms" className="pb-2">
        <h2 id="platforms" tabIndex={-1} className="text-section font-bold tracking-tight">Shop by platform</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {platforms.map(({ name, value }, index) => {
            const Icon = platformIcons[index];
            return (
              <li key={value}>
                <Link href={`/catalog?platform=${encodeURIComponent(value)}`} className="group flex min-h-28 flex-wrap items-center gap-3 rounded-xl border bg-card p-3 shadow-card transition-colors hover:border-primary hover:bg-raised sm:p-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-raised text-primary group-hover:bg-background">
                    <Icon aria-hidden="true" className="size-6" />
                  </span>
                  <span className="text-card-title font-semibold">{name}</span>
                  <ArrowRight aria-hidden="true" className="ml-auto hidden size-4 shrink-0 text-muted-foreground lg:block" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
