import type { ReactNode } from "react";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`}>{children}</div>;
}

export function SectionHead({
  eyebrow,
  title,
  lead,
  dark = false,
  center = true,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  dark?: boolean;
  center?: boolean;
}) {
  return (
    <div className={`${center ? "mx-auto text-center" : ""} max-w-3xl`}>
      <p className={`font-display text-sm font-bold uppercase tracking-[0.22em] ${dark ? "text-gold" : "text-red"}`}>
        {eyebrow}
      </p>
      <h2 className={`font-display mt-2 text-4xl font-extrabold uppercase leading-[0.95] sm:text-5xl ${dark ? "text-white" : "text-navy"}`}>
        {title}
      </h2>
      {lead && <p className={`mt-4 text-lg ${dark ? "text-white/75" : "text-navy/70"}`}>{lead}</p>}
    </div>
  );
}

export function Button({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost" | "dark";
  className?: string;
}) {
  const styles = {
    primary: "bg-gold text-navy hover:bg-white shadow-[0_6px_0_#b89600] active:translate-y-[3px] active:shadow-[0_3px_0_#b89600]",
    ghost: "border-2 border-white/40 text-white hover:bg-white/10",
    dark: "bg-navy text-white hover:bg-blue shadow-[0_6px_0_#000] active:translate-y-[3px] active:shadow-[0_3px_0_#000]",
  }[variant];
  return (
    <a
      href={href}
      className={`font-display inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-lg font-bold uppercase tracking-wide transition focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold ${styles} ${className}`}
    >
      {children}
    </a>
  );
}

type IconProps = { className?: string };
export function Check({ className = "" }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M3 8.5l3.2 3.2L13 5" />
    </svg>
  );
}
export function Warning({ className = "" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M10 3l8 14H2L10 3z" />
      <path d="M10 8.5v4M10 15h.01" />
    </svg>
  );
}
export function StarIcon({ className = "" }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden className={className}>
      <path d="M10 1.5l2.6 5.6 6 .7-4.5 4.1 1.2 6L10 15l-5.3 2.9 1.2-6L1.4 7.8l6-.7L10 1.5z" />
    </svg>
  );
}
