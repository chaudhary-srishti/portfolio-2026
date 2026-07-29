import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
import "./globals.css";

// Inter is self-hosted by next/font and exposed as a CSS variable so it can be
// scoped to the fold 5 demo box (see .demo-box in globals.css).
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

// Newsreader — an editorial serif — scoped to the same demo box for the
// assistant's answer text, the composer title, and the nested sub-card.
const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

// metadataBase lets Next resolve the absolute URLs social crawlers require
// (including the generated opengraph-image). genea.dev is the canonical origin;
// set NEXT_PUBLIC_SITE_URL to override it (e.g. a preview deployment).
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://genea.dev";

const title = "full-stack engineer | front-end & agent interfaces";
const description =
  "Full-stack engineer, frontend and AI interfaces. Shipped a production streaming-UI protocol for AI products in 2023, before the industry's own tooling left the experimental stage.";

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title,
  description,
  openGraph: {
    title,
    description,
    type: "website",
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${newsreader.variable}`}>
      <body>{children}</body>
    </html>
  );
}
