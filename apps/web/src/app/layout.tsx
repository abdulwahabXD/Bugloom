import type { Metadata } from "next";
import { CursorRing } from "@bugloom/ui";
import "./globals.css";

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
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[var(--bg-ice)] selection:text-[var(--text-primary)]">
        <CursorRing />
        {children}
      </body>
    </html>
  );
}
