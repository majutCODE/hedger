"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/profile", label: "Risk profile", short: "Profile" },
  { href: "/markets", label: "Marketplace", short: "Hedges" },
  { href: "/portfolio", label: "Portfolio", short: "Portfolio" },
];

export function Mark() {
  // Simple mark: a hedge row, three stems of rising height
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
      <rect x="2" y="9" width="3" height="7" rx="1" fill="currentColor" />
      <rect x="7.5" y="5" width="3" height="11" rx="1" fill="currentColor" />
      <rect x="13" y="2" width="3" height="14" rx="1" className="fill-accent" />
    </svg>
  );
}

export default function Nav() {
  const path = usePathname();
  return (
    <header className="border-b border-line bg-page">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2 text-[17px] font-medium">
          <Mark /> Hedger
        </Link>
        <div className="flex items-center gap-5 text-sm md:gap-6">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`transition-colors ${path.startsWith(l.href) ? "text-fg" : "text-fg2 hover:text-fg"}`}
            >
              <span className="md:hidden">{l.short}</span>
              <span className="hidden md:inline">{l.label}</span>
            </Link>
          ))}
          <span className="hidden rounded-md border border-line px-2 py-1 font-mono text-xs text-fg3 md:inline">
            Prototype, mock data
          </span>
        </div>
      </nav>
    </header>
  );
}
