"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/markets", label: "Risks" },
  { href: "/portfolio", label: "My notes" },
  { href: "/profile", label: "My business" },
];

export default function Nav() {
  const path = usePathname();
  return (
    <header className="wrap flex h-16 items-center justify-between gap-4">
      <Link href="/" className="text-xl font-semibold tracking-[-0.02em]">Hedger</Link>
      <nav className="flex gap-4 text-[15px] md:gap-8">
        {links.map((l) => {
          const on = path.startsWith(l.href) || (l.href === "/markets" && (path.startsWith("/hedge") || path === "/checkout"));
          return (
            <Link key={l.href} href={l.href} aria-current={on ? "page" : undefined} className={`py-2 underline-offset-8 hover:underline ${on ? "underline decoration-2" : ""}`}>
              {l.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
