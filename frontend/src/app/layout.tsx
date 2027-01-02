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
    "Use your preferred AI models in Google Antigravity. Connect any OpenAI-compatible /v1 endpoint via agy-byom, verify streaming and tool-calling, and sync models locally.",
  metadataBase: new URL("https://byom-connector.charan-cvs.dev"),
  openGraph: {
    title: "BYOM Connector — Your models. Your keys. Your rules. | cvsthra",
    description:
      "Connect your OpenAI-compatible /v1 endpoint to Google Antigravity. Local credentials, capability filtering, and agy-byom verification.",
    url: "https://byom-connector.charan-cvs.dev",
    siteName: "BYOM Connector",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "BYOM Connector — Your models. Your keys. Your rules. | cvsthra",
    description:
      "Connect your OpenAI-compatible /v1 endpoint to Google Antigravity. Local credentials, capability filtering, and agy-byom verification.",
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
      <body className="flex min-h-full flex-col bg-[var(--color-canvas)] text-[var(--color-ink)]">
        {children}
      </body>
    </html>
  );
}