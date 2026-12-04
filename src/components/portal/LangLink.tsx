"use client";

import { usePathname, useSearchParams } from "next/navigation";

// Switches language while staying on the same portal page.
export function LangLink({ to, className }: { to: "es" | "en"; className?: string }) {
  const path = usePathname();
  const qs = useSearchParams().toString();
  const href = path.replace(/^\/(es|en)(?=\/|$)/, `/${to}`) + (qs ? `?${qs}` : "");
  return (
    <a href={href} lang={to} hrefLang={to} className={className}>
      {to}
    </a>
  );
}
