"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * A match card that opens a small animated report window. The report itself is drawn on the server
 * (`report`); this part only opens and closes it. `autoOpen` opens the window by itself every time the
 * page is opened (used for the viewer's current match).
 */
export function MatchPopup({ children, report, label, close, autoOpen }: { children: ReactNode; report: ReactNode; label: string; close: string; autoOpen?: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!autoOpen) return;
    const t = setTimeout(() => setOpen(true), 500);
    return () => clearTimeout(t);
  }, [autoOpen]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={label} className="block w-full cursor-pointer rounded-xl text-left transition hover:-translate-y-0.5 hover:shadow-lg">
        {children}
      </button>
      {open && (
        <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true" aria-label={label}>
          <div className="popup-fade fixed inset-0 bg-navy/60" onClick={() => setOpen(false)} />
          <div className="relative flex min-h-full items-center justify-center p-4" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="popup-pop relative w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <button type="button" onClick={() => setOpen(false)} aria-label={close} className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/15 text-2xl font-bold leading-none text-white transition hover:bg-white/30">
              ×
            </button>
            {report}
          </div>
          </div>
        </div>
      )}
    </>
  );
}
