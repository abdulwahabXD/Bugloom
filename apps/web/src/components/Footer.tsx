import Link from "next/link";
import { BugloomMark } from "./Navbar";

export function Footer() {
  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <BugloomMark />
            <span>Bugloom</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Every bug has a story. Capture it. Replay it. Resolve it.
          </p>
        </div>

        <nav className="flex flex-wrap gap-6 text-xs text-[var(--text-secondary)]" aria-label="Footer">
          <Link href="/features" className="hover:text-[var(--text-primary)]">
            Features
          </Link>
          <Link href="/docs" className="hover:text-[var(--text-primary)]">
            Documentation
          </Link>
          <Link href="/changelog" className="hover:text-[var(--text-primary)]">
            Changelog
          </Link>
          <Link href="/community" className="hover:text-[var(--text-primary)]">
            Community
          </Link>
          <a
            href="https://github.com/abdulwahabXD/Bugloom"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[var(--text-primary)]"
          >
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}
