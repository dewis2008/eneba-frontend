import Link from "next/link";
import { Brand } from "./brand";
import { accountLinks, shopLinks } from "./links";

export function SiteFooter() {
  return (
    <footer className="border-t bg-footer">
      <div className="site-container grid items-start gap-6 py-6 sm:grid-cols-[2fr_1fr_1fr] sm:gap-8 sm:py-12">
        <Brand />
        {[{ name: "Shop", links: shopLinks }, { name: "Account", links: accountLinks }].map(({ name, links }) => (
          <nav key={name} aria-label={`Footer ${name.toLowerCase()}`}>
            <h2 className="text-card-title font-semibold">{name}</h2>
            <ul className="mt-2 grid">
              {links.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className="inline-flex min-h-11 items-center rounded-lg text-control text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
