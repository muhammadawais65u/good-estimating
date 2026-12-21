import type { Metadata } from "next";
import { business } from "@/content/business";
import { indexable } from "@/lib/seo";
import { archivo, jetbrainsMono } from "./fonts";
import "./globals.css";

// Flags JS availability before hydration so reveal animations can hide their
// targets without a flash. Without JS (or with reduced motion) content stays visible.
const animationFlagScript = `document.documentElement.classList.add("js-anim")`;
export const metadata: Metadata = {
  metadataBase: new URL(business.url),
  robots: { index: indexable, follow: indexable },
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
};

/**
 * Root shell shared by the public site `(site)` and the admin area `(admin)`.
 * Site chrome (header, footer, smooth scroll, cursor) lives in (site)/layout.
 */
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-US"
      className={`${archivo.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: animationFlagScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
