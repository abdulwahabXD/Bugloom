import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { CursorRing } from "@bugloom/ui";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bugloom — Privacy-First Browser Session Replay & Bug Investigation",
  description:
    "Capture interactions, replay sessions, inspect errors and network failures, and resolve bugs with evidence.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[var(--bg-ice)] selection:text-[var(--text-primary)]">
        <CursorRing />
        {children}
      </body>
    </html>
  );
}
