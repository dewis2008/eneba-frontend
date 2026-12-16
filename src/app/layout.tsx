import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SessionProvider } from "@/components/auth/session-provider";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main-content"
          className="sr-only z-50 min-h-11 items-center rounded-lg bg-primary px-4 font-semibold text-primary-foreground focus:not-sr-only focus:absolute focus:top-3 focus:left-page-gutter focus:inline-flex"
        >
          Skip to content
        </a>
        <SessionProvider>
          <SiteHeader />
          <main id="main-content" tabIndex={-1} className="flex-1">
            {children}
          </main>
        </SessionProvider>
        <SiteFooter />
      </body>
    </html>
  );
}
