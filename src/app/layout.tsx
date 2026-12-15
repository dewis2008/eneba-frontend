import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteHeader } from "@/components/storefront/header";
import { SiteFooter } from "@/components/storefront/footer";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Keygrove | Digital game marketplace", template: "%s | Keygrove" },
  description: "Browse digital games by title or platform on Keygrove.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main-content" className="sr-only rounded-lg bg-primary px-4 py-3 text-control text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main-content" tabIndex={-1} className="site-container flex-1 py-6 md:py-8">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
