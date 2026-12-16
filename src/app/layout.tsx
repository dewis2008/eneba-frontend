import type { Metadata } from "next";
import { CatalogFilterLifecycle } from "@/components/catalog/catalog-filter-lifecycle";
import { CartProvider } from "@/components/cart/cart-provider";
import { SessionProvider } from "@/components/auth/session-provider";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Game Key Marketplace",
    template: "%s | Game Key Marketplace",
  },
  description: "A marketplace for digital game keys from independent sellers.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="flex min-h-full flex-col overflow-x-clip">
        <CatalogFilterLifecycle />
        <a
          href="#main-content"
          className="sr-only z-50 min-h-11 items-center rounded-lg bg-primary px-4 font-semibold text-primary-foreground focus:not-sr-only focus:absolute focus:top-3 focus:left-page-gutter focus:inline-flex"
        >
          Skip to content
        </a>
        <SessionProvider>
          <CartProvider>
          <SiteHeader />
          <main id="main-content" tabIndex={-1} className="flex-1">
            {children}
          </main>
        </CartProvider>
        </SessionProvider>
        <SiteFooter />
      </body>
    </html>
  );
}
