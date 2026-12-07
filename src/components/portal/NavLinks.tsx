"use client";

import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./Icon";

export function NavLinks({ items }: { items: { href: string; label: string; icon: IconName }[] }) {
  const path = usePathname();
  // an item matches its own sub-paths unless a more specific item does
  const active = (href: string) => path === href || (path.startsWith(href + "/") && !items.some((i) => i.href !== href && i.href.startsWith(href + "/") && path.startsWith(i.href)));
  return (
    <ul className="flex gap-1 lg:flex-col">
      {items.map((i) => (
        <li key={i.href}>
          <a
            href={i.href}
            title={i.label}
            aria-current={active(i.href) ? "page" : undefined}
            className={`font-display flex items-center gap-3 whitespace-nowrap rounded-lg px-4 py-2.5 text-lg font-bold uppercase tracking-wide transition lg:group-data-[collapsed=true]/shell:justify-center lg:group-data-[collapsed=true]/shell:px-0 ${active(i.href) ? "bg-gold text-navy" : "text-white/80 hover:bg-white/10 hover:text-white"}`}
          >
            <Icon name={i.icon} />
            <span className="lg:group-data-[collapsed=true]/shell:sr-only">{i.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
