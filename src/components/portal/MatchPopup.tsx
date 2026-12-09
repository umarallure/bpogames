"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * A match card that opens a small animated report window. The report itself is drawn on the server
 * (`report`); this part only opens and closes it. `autoKey` makes the window open once per browser
 * session without a click (used for the viewer's own match), and again when a new day is recorded.
 */
export function MatchPopup({ children, report, label, close, autoKey }: { children: ReactNode; report: ReactNode; label: string; close: string; autoKey?: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!autoKey) return;
    try {
      if (sessionStorage.getItem(autoKey)) return;
      sessionStorage.setItem(autoKey, "1");
    } catch {
      /* storage blocked: still show it once */
    }
    const t = setTimeout(() => setOpen(true), 500);
    return () => clearTimeout(t);
  }, [autoKey]);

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
        <div className="fixed inset-0 z-50 grid place-items-center p-4" role="dialog" aria-modal="true" aria-label={label}>
          <div className="popup-fade absolute inset-0 bg-navy/60" onClick={() => setOpen(false)} />
          <div className="popup-pop relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <button type="button" onClick={() => setOpen(false)} aria-label={close} className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/15 text-2xl font-bold leading-none text-white transition hover:bg-white/30">
              ×
            </button>
            {report}
          </div>
        </div>
      )}
    </>
  );
}
