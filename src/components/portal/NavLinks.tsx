"use client";

import { usePathname } from "next/navigation";

export function NavLinks({ items }: { items: { href: string; label: string }[] }) {
  const path = usePathname();
  // the root item ("…/portal") only matches exactly; deeper items match their sub-paths
  const active = (href: string) => path === href || (path.startsWith(href + "/") && !items.some((i) => i.href !== href && i.href.startsWith(href + "/") && path.startsWith(i.href)));
  return (
    <ul className="flex gap-1 lg:flex-col">
      {items.map((i) => (
        <li key={i.href}>
          <a
            href={i.href}
            aria-current={active(i.href) ? "page" : undefined}
            className={`font-display block whitespace-nowrap rounded-lg px-4 py-2.5 text-lg font-bold uppercase tracking-wide transition ${active(i.href) ? "bg-gold text-navy" : "text-white/80 hover:bg-white/10 hover:text-white"}`}
          >
            {i.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
