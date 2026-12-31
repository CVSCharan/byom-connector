import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "BYOM Connector — Your models. Your keys. Your rules. | cvsthra",
    template: "%s | BYOM Connector",
  },
  description:
    "A portable, zero-secret Antigravity plugin that connects any OpenAI-compatible /v1 provider (Base URL + API key) to Google Antigravity via agy-byom. Verify models, test tool-calling, and sync them to the model picker.",
  metadataBase: new URL("https://byom-connector.charan-cvs.dev"),
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "BYOM Connector — Your models. Your keys. Your rules. | cvsthra",
    description:
      "Connect any OpenAI-compatible /v1 provider to Google Antigravity. Zero-secret, portable, model-verified.",
    url: "https://byom-connector.charan-cvs.dev",
    siteName: "BYOM Connector",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "BYOM Connector — Your models. Your keys. Your rules. | cvsthra",
    description:
      "Connect any OpenAI-compatible /v1 provider to Google Antigravity. Zero-secret, portable, model-verified.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  alternates: {
    canonical: "https://byom-connector.charan-cvs.dev",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      data-theme="dark"
    >
      <body className="flex min-h-full flex-col bg-[var(--bg)] text-[var(--fg)]">{children}</body>
    </html>
  );
}
