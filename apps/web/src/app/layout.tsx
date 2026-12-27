import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import { CursorRing } from "@bugloom/ui";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://github.com/abdulwahabXD/Bugloom"),
  title: "Bugloom — Privacy-First Browser Session Replay & Bug Investigation",
  description:
    "Capture interactions, replay sessions, inspect errors and network failures, and resolve bugs with evidence.",
  keywords: [
    "session replay",
    "bug investigation",
    "privacy-first",
    "rrweb",
    "error monitoring",
    "DOM replay",
  ],
  openGraph: {
    title: "Bugloom — Every bug has a story. Replay the evidence.",
    description:
      "Privacy-first browser session replay, error grouping, and sandboxed investigation workspace.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bugloom — Replay the evidence.",
    description:
      "Privacy-first browser session replay and sandboxed bug investigation workspace.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#050c15" },
  ],
  colorScheme: "light dark",
};

const themeBootScript = `(function(){try{var s=localStorage.getItem("bugloom-theme");var d=s?s==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;var t=d?"dark":"light";document.documentElement.setAttribute("data-theme",t);document.documentElement.style.colorScheme=t;}catch(e){document.documentElement.setAttribute("data-theme","light");document.documentElement.style.colorScheme="light";}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrains.variable} ${instrument.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        {/* Default to system preference when JavaScript is disabled. */}
        <noscript>
          <style>{`:root{color-scheme:light dark}[data-theme="dark"]{color-scheme:dark}`}</style>
        </noscript>
      </head>
      <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[var(--accent-signal)] selection:text-[var(--text-on-accent)]">
        <CursorRing />
        {children}
      </body>
    </html>
  );
}
